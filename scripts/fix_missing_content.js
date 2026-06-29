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

const EXAMS = [
  ['2020년+1회', '2020_1'], ['2020년+2회', '2020_2'], ['2020년+3회', '2020_3'], ['2020년+4회', '2020_4'],
  ['2021년+1회', '2021_1'], ['2021년+2회', '2021_2'], ['2021년+3회', '2021_3'],
  ['2022년+1회', '2022_1'],
  ['2022년+2회/흙기사', '2022_2'], ['2022년+3회/흙기사', '2022_3'],
  ['2023년+1회/오소프트0506', '2023_1'], ['2023년+2회/오소프트0506', '2023_2'], ['2023년+3회/오소프트0506', '2023_3'],
  ['2024년+1회/참다행이야123', '2024_1'], ['2024년+2회/둥둥', '2024_2'], ['2024년+3회/상두', '2024_3'],
  ['2025년+1회/푸른진격', '2025_1'], ['2025년+2회/푸른진격', '2025_2'],
  ['3+2025년/전시험', '2025_3'],
];

const ISSUE_IDS = [16,39,43,52,59,105,122,138,154,163,164,181,200,207,211,218,221,222,229,232,241,244];
const imgDir = './public/images/theoryQuiz';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Build exam -> newbt IDs
  const neededExams = new Set();
  ISSUE_IDS.forEach(id => {
    const ch = data.chapters.find(c => c.id === id);
    if (ch) { const m = ch.title.match(/(\d{4})년 (\d)회/); if (m) neededExams.add(m[1]+'_'+m[2]); }
  });

  const examIdMap = {};
  for (const ek of neededExams) {
    const exam = EXAMS.find(e => e[1] === ek);
    if (!exam) continue;
    console.log(`[${ek}] Fetching exam page...`);
    const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${exam[0]}`));
    const $ = cheerio.load(html);
    const ids = []; const seen = new Set();
    $('a[href*="/문제/"]').each((_, el) => {
      const m = $(el).attr('href').match(/\/문제\/(\d+)/);
      if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
    });
    examIdMap[ek] = ids;
    await sleep(400);
  }

  let fixed = 0;
  for (const id of ISSUE_IDS) {
    const ch = data.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1]+'_'+m[2], qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];
    if (!ids || !ids[qNum-1]) { console.log(`  id:${id} no URL`); continue; }

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum-1]}`);
      const $ = cheerio.load(html);

      // Get title
      let title = '';
      $('h5').each((_, el) => {
        const t = $(el).text().trim();
        if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
      });

      // Get code/pre content
      const code = $('pre').first().text().trim();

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

      // Get tables
      const tables = [];
      $('table').each((_, tbl) => {
        const cls = $(tbl).attr('class') || '';
        if (cls.includes('checkOX') || cls.includes('nav')) return;
        const headers = [], rows = [];
        $(tbl).find('tr').first().find('th, td').each((_, cell) => headers.push($(cell).text().trim()));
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

      // Get images
      const images = [];
      $('img').each((_, el) => {
        const src = $(el).attr('src') || '';
        if (src.includes('logo') || src.includes('icon') || src.includes('favicon') || src.length < 10) return;
        images.push(src);
      });

      // Build question
      let fullQ = title;
      if (code && code.length > 10) fullQ += '\n' + code;

      // Remove table data from text if tables exist
      if (tables.length > 0) {
        const allH = tables.flatMap(t => t.headers);
        for (const h of allH) {
          if (h && fullQ.includes(h)) {
            const idx = fullQ.indexOf(h);
            let start = idx;
            while (start > 0 && fullQ[start-1] !== '\n') start--;
            fullQ = fullQ.substring(0, start).trim();
            break;
          }
        }
      }

      // Download image if present
      let imagePath = null;
      if (images.length > 0) {
        const ext = images[0].includes('png') || images[0].startsWith('data:image/png') ? 'png' : 'jpg';
        const filename = `${examKey}_q${qNum}.${ext}`;
        const filepath = path.join(imgDir, filename);
        if (await downloadImage(images[0], filepath)) {
          imagePath = `/images/theoryQuiz/${filename}`;
        }
      }

      // Update
      ch.questions[0].question = fullQ;
      if (answer) ch.questions[0].answer = answer;
      if (tables.length > 0) ch.questions[0].tables = tables;
      if (imagePath) ch.questions[0].image = imagePath;

      const extras = [];
      if (tables.length > 0) extras.push(`${tables.length}tables`);
      if (imagePath) extras.push('img');
      console.log(`  ✓ id:${id} ${ch.title} (${fullQ.length}chars${extras.length ? ' +' + extras.join('+') : ''})`);
      fixed++;
      await sleep(300);
    } catch (e) { console.error(`  ✗ id:${id} ${e.message}`); }
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log(`\n=== ${fixed}/${ISSUE_IDS.length} 수정 완료 ===`);
}

main().catch(console.error);
