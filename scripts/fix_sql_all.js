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
    fs.writeFileSync(filepath, Buffer.from(src.replace(/data:image\/\w+;base64,/, ''), 'base64'));
    return true;
  }
  const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
  try {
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

// ALL problem IDs to re-fetch
const FIX_IDS = [9,17,36,49,66,69,85,105,123,134,143,147,152,157,160,161,162,163,173,174,185,192,196,199,200,215,217,226,233,244,252,253];

const imgDir = './public/images/theoryQuiz';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

function extractAll(html, examKey, qNum) {
  const $ = cheerio.load(html);
  let title = '';
  $('h5').each((_, el) => {
    const t = $(el).text().trim();
    if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
  });
  const code = $('pre').first().text().trim();
  let answer = '';
  $('div.answer').each((_, el) => {
    const t = $(el).text().trim()
      .replace(/클릭하면 정답이 보입니다\.?\s*/g,'')
      .replace(/정답 확인\s*/g,'')
      .replace(/맞췄어요\s*O\s*/g,'')
      .replace(/틀렸어요\s*X\s*/g,'')
      .replace(/채점하기\s*/g,'').trim();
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
    if (src.includes('logo') || src.includes('icon') || src.includes('favicon') || src.length < 50) return;
    images.push(src);
  });

  // Build question: title + code, but remove table data from text
  let fullQ = title;
  if (code && code.length > 10) fullQ += '\n' + code;

  // Cut table data from question text
  if (tables.length > 0) {
    const allH = tables.flatMap(t => t.headers);
    for (const h of allH) {
      if (h && h.length > 1 && fullQ.includes(h)) {
        const idx = fullQ.indexOf(h);
        let start = idx;
        while (start > 0 && fullQ[start-1] !== '\n') start--;
        const candidate = fullQ.substring(0, start).trim();
        if (candidate.length > 15) { fullQ = candidate; break; }
      }
    }
  }

  return { question: fullQ, answer, tables: tables.length > 0 ? tables : null, images };
}

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Build exam ID maps
  const neededExams = new Set();
  FIX_IDS.forEach(id => {
    const ch = data.chapters.find(c => c.id === id);
    if (ch) { const m = ch.title.match(/(\d{4})년 (\d)회/); if (m) neededExams.add(m[1]+'_'+m[2]); }
  });

  const examIdMap = {};
  for (const ek of neededExams) {
    const exam = EXAMS.find(e => e[1] === ek);
    if (!exam) continue;
    console.log(`[${ek}]...`);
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
  for (const id of FIX_IDS) {
    const ch = data.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1]+'_'+m[2], qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];
    if (!ids || !ids[qNum-1]) { console.log(`  id:${id} no URL`); continue; }

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum-1]}`);
      const ext = extractAll(html, examKey, qNum);

      ch.questions[0].question = ext.question;
      if (ext.answer) ch.questions[0].answer = ext.answer;

      if (ext.tables) ch.questions[0].tables = ext.tables;

      // Download image if available and no tables
      if (ext.images.length > 0) {
        const ext2 = ext.images[0].includes('png') || ext.images[0].startsWith('data:image/png') ? 'png' : 'jpg';
        const filename = `${examKey}_q${qNum}.${ext2}`;
        const filepath = path.join(imgDir, filename);
        if (await downloadImage(ext.images[0], filepath)) {
          ch.questions[0].image = `/images/theoryQuiz/${filename}`;
        }
      }

      const extras = [];
      if (ext.tables) extras.push(ext.tables.length + 'tbl');
      if (ch.questions[0].image) extras.push('img');
      console.log(`  ✓ id:${id} ${ch.title} (${ext.question.length}ch ${extras.join('+')})`);
      fixed++;
      await sleep(250);
    } catch (e) { console.error(`  ✗ id:${id} ${e.message}`); }
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log(`\n=== ${fixed}/${FIX_IDS.length} 수정 완료 ===`);
}

main().catch(console.error);
