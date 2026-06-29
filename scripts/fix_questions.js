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

// IDs to re-fetch (broken text)
const REFIX_IDS = [14, 34, 43, 79, 90, 96, 99, 112, 124, 154, 157, 171];
// IDs to move to coding
const CODING_IDS = [165, 166, 167, 168, 170, 172, 181, 182];

async function getExamIds(examKey) {
  const exam = EXAMS.find(e => e[1] === examKey);
  if (!exam) return [];
  const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${exam[0]}`));
  const $ = cheerio.load(html);
  const ids = []; const seen = new Set();
  $('a[href*="/문제/"]').each((_, el) => {
    const m = $(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });
  return ids;
}

function extractFullQuestion(html) {
  const $ = cheerio.load(html);

  let title = '';
  $('h5').each((_, el) => {
    const t = $(el).text().trim();
    if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
  });

  let code = $('pre').first().text().trim();

  let answer = '';
  $('div.answer').each((_, el) => {
    const t = $(el).text().trim()
      .replace(/클릭하면 정답이 보입니다\.?\s*/g, '')
      .replace(/정답 확인\s*/g, '')
      .replace(/맞췄어요\s*O\s*/g, '')
      .replace(/틀렸어요\s*X\s*/g, '')
      .replace(/채점하기\s*/g, '')
      .trim();
    if (t && !answer) answer = t;
  });

  // Get tables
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
        !headers.some(h => h.includes('채점') || h.includes('맞췄어요')) &&
        headers.join('|') !== '문제|정답|시간') {
      tables.push({ headers, rows });
    }
  });

  let fullQuestion = title;
  if (code && code.length > 10) fullQuestion += '\n' + code;

  return { question: fullQuestion, answer, code, tables: tables.length > 0 ? tables : undefined };
}

async function main() {
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  // Collect needed exams
  const neededExams = new Set();
  [...REFIX_IDS, ...CODING_IDS].forEach(id => {
    const ch = theoryData.chapters.find(c => c.id === id);
    if (ch) {
      const m = ch.title.match(/(\d{4})년 (\d)회/);
      if (m) neededExams.add(m[1] + '_' + m[2]);
    }
  });

  // Fetch exam question IDs
  const examIdMap = {};
  for (const ek of neededExams) {
    console.log(`[${ek}] Fetching exam page...`);
    examIdMap[ek] = await getExamIds(ek);
    console.log(`  ${examIdMap[ek].length} questions`);
    await sleep(500);
  }

  // 1. Re-fetch broken theory questions
  console.log('\n=== Fixing theory questions ===');
  for (const id of REFIX_IDS) {
    const ch = theoryData.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2];
    const qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];
    if (!ids || !ids[qNum - 1]) { console.log(`  id:${id} ${ch.title} - no URL`); continue; }

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum - 1]}`);
      const extracted = extractFullQuestion(html);
      ch.questions[0].question = extracted.question;
      if (extracted.answer) ch.questions[0].answer = extracted.answer;
      if (extracted.tables) ch.questions[0].tables = extracted.tables;
      console.log(`  ✓ id:${id} ${ch.title} - fixed (${extracted.question.length} chars)`);
      await sleep(300);
    } catch (e) { console.error(`  ✗ id:${id} ${ch.title} - ${e.message}`); }
  }

  // 2. Move coding questions
  console.log('\n=== Moving coding questions ===');
  let maxCodingId = Math.max(...codingData.chapters.map(c => c.id));

  for (const id of CODING_IDS) {
    const ch = theoryData.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2];
    const qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];

    // Re-fetch to get proper code
    let question = ch.questions[0].question;
    let answer = ch.questions[0].answer;
    let code = '';

    if (ids && ids[qNum - 1]) {
      try {
        const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum - 1]}`);
        const extracted = extractFullQuestion(html);
        question = extracted.question;
        answer = extracted.answer || answer;
        code = extracted.code;
        await sleep(300);
      } catch (e) { /* use existing */ }
    }

    // Detect language
    let lang = 'c';
    if (/파이썬|Python|def\s+\w+\s*\(/i.test(question)) lang = 'python';
    else if (/자바|Java|public\s+(class|static)|System\.out/i.test(question)) lang = 'java';

    codingData.chapters.push({
      id: ++maxCodingId,
      title: ch.title,
      exam: examKey,
      language: lang,
      questions: [{ id: 1, question, answer, hint: '' }]
    });
    console.log(`  ✓ id:${id} ${ch.title} → coding (${lang})`);
  }

  // Remove coding questions from theory
  theoryData.chapters = theoryData.chapters.filter(ch => !CODING_IDS.includes(ch.id));
  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

  // Save
  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\n=== Done! theory: ${theoryData.chapters.length}, coding: ${codingData.chapters.length} ===`);
}

main().catch(console.error);
