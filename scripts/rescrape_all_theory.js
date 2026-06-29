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
  try {
    if (src.startsWith('data:')) {
      fs.writeFileSync(filepath, Buffer.from(src.replace(/data:image\/\w+;base64,/, ''), 'base64'));
      return true;
    }
    const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
    const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return false;
    fs.writeFileSync(filepath, Buffer.from(await res.arrayBuffer()));
    return true;
  } catch { return false; }
}

const EXAMS = [
  ['2020년+1회','2020_1'],['2020년+2회','2020_2'],['2020년+3회','2020_3'],['2020년+4회','2020_4'],
  ['2021년+1회','2021_1'],['2021년+2회','2021_2'],['2021년+3회','2021_3'],
  ['2022년+1회','2022_1'],['2022년+2회/흙기사','2022_2'],['2022년+3회/흙기사','2022_3'],
  ['2023년+1회/오소프트0506','2023_1'],['2023년+2회/오소프트0506','2023_2'],['2023년+3회/오소프트0506','2023_3'],
  ['2024년+1회/참다행이야123','2024_1'],['2024년+2회/둥둥','2024_2'],['2024년+3회/상두','2024_3'],
  ['2025년+1회/푸른진격','2025_1'],['2025년+2회/푸른진격','2025_2'],['3+2025년/전시험','2025_3'],
];

const imgDir = './public/images/theoryQuiz';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Build exam -> newbt IDs for ALL exams
  const examIdMap = {};
  for (const [url, key] of EXAMS) {
    if (!data.chapters.some(c => c.exam === key)) continue;
    console.log(`[${key}]...`);
    try {
      const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${url}`));
      const $ = cheerio.load(html);
      const ids = []; const seen = new Set();
      $('a[href*="/문제/"]').each((_, el) => {
        const m = $(el).attr('href').match(/\/문제\/(\d+)/);
        if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
      });
      examIdMap[key] = ids;
    } catch (e) { console.error(`  ${e.message}`); }
    await sleep(400);
  }

  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));
  let maxCodingId = Math.max(...codingData.chapters.map(c => c.id));
  const toCodingIds = [];

  let updated = 0, imgCount = 0, tblCount = 0;

  for (const ch of data.chapters) {
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2], qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];
    if (!ids || !ids[qNum - 1]) continue;

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum - 1]}`);
      const $ = cheerio.load(html);

      // Title
      let title = '';
      $('h5').each((_, el) => {
        const t = $(el).text().trim();
        if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
      });

      // Code/pre
      const code = $('pre').first().text().trim();

      // Answer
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

      // Tables
      const tables = [];
      $('table').each((_, tbl) => {
        const cls = $(tbl).attr('class') || '';
        if (cls.includes('checkOX') || cls.includes('nav')) return;
        const headers = [], rows = [];
        $(tbl).find('tr').first().find('th, td').each((_, c) => headers.push($(c).text().trim()));
        $(tbl).find('tr').slice(1).each((_, tr) => {
          const row = [];
          $(tr).find('td, th').each((_, td) => row.push($(td).text().trim()));
          if (row.length > 0) rows.push(row);
        });
        if ((headers.length > 0 || rows.length > 0) &&
            !headers.some(h => h.includes('맞췄어요')) &&
            headers.join('|') !== '문제|정답|시간') {
          tables.push({ headers, rows });
        }
      });

      // Images
      const images = [];
      $('img').each((_, el) => {
        const src = $(el).attr('src') || '';
        if (src.length > 50 && !src.includes('logo') && !src.includes('icon') && !src.includes('favicon')) {
          images.push(src);
        }
      });

      // Build question text
      let fullQ = title;
      if (code && code.length > 10) fullQ += '\n' + code;

      // Remove table content from text
      if (tables.length > 0) {
        const allH = tables.flatMap(t => t.headers);
        for (const h of allH) {
          if (h && h.length > 1 && fullQ.includes(h)) {
            const idx = fullQ.indexOf(h);
            let start = idx;
            while (start > 0 && fullQ[start - 1] !== '\n') start--;
            const candidate = fullQ.substring(0, start).trim();
            if (candidate.length > 15) { fullQ = candidate; break; }
          }
        }
      }

      // Update
      ch.questions[0].question = fullQ;
      if (answer) ch.questions[0].answer = answer;
      if (tables.length > 0) { ch.questions[0].tables = tables; tblCount++; }
      else delete ch.questions[0].tables;

      // Download image
      if (images.length > 0) {
        const ext = images[0].includes('png') || images[0].startsWith('data:image/png') ? 'png' : 'jpg';
        const filename = `${examKey}_q${qNum}.${ext}`;
        const filepath = path.join(imgDir, filename);
        if (await downloadImage(images[0], filepath)) {
          ch.questions[0].image = `/images/theoryQuiz/${filename}`;
          imgCount++;
        }
      }

      // Detect coding question
      const hasRealCode = code.length > 20 && /\b(int|void|char|class|def|public|printf|print|return|for|while|if)\b/.test(code);
      const isCoding = hasRealCode && (/출력|결과/.test(title) || code.length > 50);
      const isCodingImg = !hasRealCode && images.length > 0 && /출력값|출력 결과|코드.*출력|프로그램.*출력/.test(title);

      if (isCoding || isCodingImg) {
        let lang = 'c';
        if (/파이썬|Python|def\s+\w/i.test(title + code)) lang = 'python';
        else if (/자바|Java|public\s+(class|static)|System\.out/i.test(title + code)) lang = 'java';

        const existing = codingData.chapters.some(c => c.title === ch.title);
        if (!existing) {
          const entry = {
            id: ++maxCodingId, title: ch.title, exam: ch.exam, language: lang,
            questions: [{
              id: 1,
              question: hasRealCode ? title + '\n' + code : title,
              answer: answer || ch.questions[0].answer, hint: '',
              ...(ch.questions[0].image ? { image: ch.questions[0].image } : {})
            }]
          };
          codingData.chapters.push(entry);
          toCodingIds.push(ch.id);
          console.log(`  ⚡ id:${ch.id} ${ch.title} → CODING (${lang})`);
        }
      }

      updated++;
      if (updated % 20 === 0) console.log(`  ${updated}/${data.chapters.length}...`);
      await sleep(250);
    } catch (e) { /* skip */ }
  }

  // Remove coding questions from theory
  data.chapters = data.chapters.filter(c => !toCodingIds.includes(c.id));
  data.chapters.forEach((ch, i) => { ch.id = i + 1; });

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\n=== 완료! ${updated}개 업데이트, ${imgCount}개 이미지, ${tblCount}개 테이블, ${toCodingIds.length}개 코딩이동 ===`);
  console.log(`theory: ${data.chapters.length}, coding: ${codingData.chapters.length}`);
}

main().catch(console.error);
