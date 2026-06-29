const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) { if (i < 2) await sleep(2000); else throw e; }
  }
}

async function downloadImage(src, filepath) {
  if (src.startsWith('data:')) {
    const raw = src.replace(/data:image\/\w+;base64,/, '');
    fs.writeFileSync(filepath, Buffer.from(raw, 'base64'));
    return true;
  }
  const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
  const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return false;
  fs.writeFileSync(filepath, Buffer.from(await res.arrayBuffer()));
  return true;
}

const imgDir = './public/images/hist';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

const EXAMS_TO_CHECK = [
  ['2023년+3회/오소프트0506', '2023_3'],
  ['2025년+2회/푸른진격', '2025_2'],
];

function detectLang(title) {
  if (/파이썬|Python/i.test(title)) return 'python';
  if (/자바|Java/i.test(title)) return 'java';
  return 'c';
}

async function main() {
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  let maxId = Math.max(...codingData.chapters.map(c => c.id));
  let added = 0;

  for (const [examUrl, examKey] of EXAMS_TO_CHECK) {
    console.log(`\n[${examKey}] Fetching exam page...`);
    const examHtml = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${examUrl}`));
    const $e = cheerio.load(examHtml);
    const ids = []; const seen = new Set();
    $e('a[href*="/문제/"]').each((_, el) => {
      const m = $e(el).attr('href').match(/\/문제\/(\d+)/);
      if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
    });
    console.log(`  ${ids.length} questions`);
    await sleep(500);

    for (let i = 0; i < ids.length; i++) {
      const qNum = i + 1;
      const qId = ids[i];
      const html = await fetchPage(`https://newbt.kr/문제/${qId}`);
      const $ = cheerio.load(html);

      let title = '';
      $('h5').each((_, el) => {
        const t = $(el).text().trim();
        if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
      });

      // Check if this looks like a coding question
      const isCodingTitle = /코드|프로그램|출력.*결과|출력값|빈\s*칸|괄호|실행|포인터|구조체|멤버|접근/.test(title);
      if (!isCodingTitle) continue;

      // Check if already in coding data
      const chTitle = `${examKey.replace('_', '년 ')}회 Q${qNum}`;
      if (codingData.chapters.some(c => c.title === chTitle)) continue;

      // Check for code in pre
      const code = $('pre').first().text().trim();
      const hasPreCode = code.length > 20 && /\b(int|void|char|class|def|public|printf|print|return|for|while|if)\b/.test(code);

      // Check for images (code as image)
      const images = [];
      $('img').each((_, el) => {
        const src = $(el).attr('src') || '';
        if (src.includes('logo') || src.includes('icon') || src.includes('favicon') || src.length < 10) return;
        images.push(src);
      });

      if (!hasPreCode && images.length === 0) continue;

      // Get answer
      let answer = '';
      $('div.answer').each((_, el) => {
        const t = $(el).text().trim()
          .replace(/클릭하면 정답이 보입니다\.?\s*/g, '')
          .replace(/정답 확인\s*/g, '')
          .replace(/맞췄어요\s*O\s*/g, '')
          .replace(/틀렸어요\s*X\s*/g, '')
          .replace(/채점하기\s*/g, '').trim();
        if (t && !answer) answer = t;
      });

      const lang = detectLang(title);
      let imagePath = null;

      // Download image if code is image-based
      if (!hasPreCode && images.length > 0) {
        const imgSrc = images[0];
        const ext = imgSrc.includes('png') || imgSrc.startsWith('data:image/png') ? 'png' : 'jpg';
        const filename = `${examKey}_q${qNum}.${ext}`;
        const filepath = path.join(imgDir, filename);
        const ok = await downloadImage(imgSrc, filepath);
        if (ok) {
          imagePath = `/images/hist/${filename}`;
          console.log(`  Q${qNum} ✓ ${lang} [image] → ${answer.substring(0, 25)}`);
        }
      } else {
        console.log(`  Q${qNum} ✓ ${lang} [code] → ${answer.substring(0, 25)}`);
      }

      const question = hasPreCode ? title + '\n' + code : title;
      const entry = {
        id: ++maxId, title: chTitle, exam: examKey, language: lang,
        questions: [{
          id: 1, question, answer, hint: '',
          ...(imagePath ? { image: imagePath } : {})
        }]
      };
      codingData.chapters.push(entry);

      // Remove from theory if exists
      const tIdx = theoryData.chapters.findIndex(c => c.title === chTitle);
      if (tIdx >= 0) {
        theoryData.chapters.splice(tIdx, 1);
        console.log(`    (removed from theory)`);
      }

      added++;
      await sleep(300);
    }
  }

  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');

  console.log(`\n=== ${added}개 추가. coding: ${codingData.chapters.length}, theory: ${theoryData.chapters.length} ===`);
}

main().catch(console.error);
