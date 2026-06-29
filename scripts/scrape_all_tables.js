const fs = require('fs');
const cheerio = require('cheerio');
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

function extractTables($) {
  const tables = [];
  $('table').each((_, tbl) => {
    const cls = $(tbl).attr('class') || '';
    if (cls.includes('checkOX') || cls.includes('nav')) return;

    const headers = [];
    const rows = [];
    const firstRow = $(tbl).find('tr').first();
    firstRow.find('th, td').each((_, cell) => headers.push($(cell).text().trim()));

    $(tbl).find('tr').slice(1).each((_, tr) => {
      const row = [];
      $(tr).find('td, th').each((_, td) => row.push($(td).text().trim()));
      if (row.length > 0) rows.push(row);
    });

    if ((headers.length > 0 || rows.length > 0) &&
        !headers.some(h => h.includes('채점') || h.includes('정답 확인') || h.includes('맞췄어요'))) {
      tables.push({ headers, rows });
    }
  });
  return tables;
}

async function main() {
  const quizData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Build exam -> newbt question IDs
  const examIds = {};
  for (const [url, key] of EXAMS) {
    const neededExams = quizData.chapters.filter(ch => ch.exam === key);
    if (neededExams.length === 0) continue;

    console.log(`[${key}] Fetching exam page...`);
    try {
      const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${url}`));
      const $ = cheerio.load(html);
      const ids = []; const seen = new Set();
      $('a[href*="/문제/"]').each((_, el) => {
        const m = $(el).attr('href').match(/\/문제\/(\d+)/);
        if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
      });
      examIds[key] = ids;
    } catch (e) { console.error(`  Error: ${e.message}`); }
    await sleep(400);
  }

  // For each quiz question, check if its page has tables
  let updated = 0;
  for (const ch of quizData.chapters) {
    if (ch.questions[0]?.tables) continue; // already has tables

    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2];
    const qNum = parseInt(m[3]);
    const ids = examIds[examKey];
    if (!ids || !ids[qNum - 1]) continue;

    const newbtId = ids[qNum - 1];
    try {
      const html = await fetchPage(`https://newbt.kr/문제/${newbtId}`);
      const $ = cheerio.load(html);
      const tables = extractTables($);

      if (tables.length > 0) {
        ch.questions[0].tables = tables;
        updated++;
        console.log(`✓ id:${ch.id} ${ch.title} - ${tables.length} table(s): ${tables.map(t => t.headers.join('|')).join(' / ')}`);
      }
      await sleep(250);
    } catch (e) { /* skip */ }
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(quizData, null, 2), 'utf8');
  console.log(`\n=== ${updated} questions updated (total with tables: ${quizData.chapters.filter(c => c.questions[0]?.tables).length}) ===`);
}

main().catch(console.error);
