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

const ISSUE_IDS = [5,6,8,16,35,42,45,46,48,58,76,83,97,105,113,138,143,154,157,179,183,185,186,190,198,202,206,221,228,231,232,236,243,264,267];

function isActualCode(code) {
  if (!code || code.length < 20) return false;
  return /\b(int|void|char|float|double|class|def|public|private|import|#include|printf|print|return|for|while|if)\b/.test(code);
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

  const hasRealCode = isActualCode(code);
  const isCoding = hasRealCode &&
    (/출력|결과|작성|빈\s*칸|괄호|실행/.test(title) || code.length > 50);

  let fullQuestion = title;
  if (code && code.length > 10 && !isCoding) fullQuestion += '\n' + code;
  if (isCoding) fullQuestion = title + '\n' + code;

  return { question: fullQuestion, answer, code, tables: tables.length > 0 ? tables : undefined, isCoding, hasRealCode };
}

async function main() {
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  const neededExams = new Set();
  ISSUE_IDS.forEach(id => {
    const ch = theoryData.chapters.find(c => c.id === id);
    if (ch) { const m = ch.title.match(/(\d{4})년 (\d)회/); if (m) neededExams.add(m[1] + '_' + m[2]); }
  });

  const examIdMap = {};
  for (const ek of neededExams) {
    const exam = EXAMS.find(e => e[1] === ek);
    if (!exam) continue;
    console.log(`[${ek}] Fetching...`);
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

  const toCoding = [];
  let fixed = 0;

  console.log('\n=== Processing ===');
  for (const id of ISSUE_IDS) {
    const ch = theoryData.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2], qNum = parseInt(m[3]);
    const ids = examIdMap[examKey];
    if (!ids || !ids[qNum - 1]) { console.log(`  id:${id} ${ch.title} - no URL`); continue; }

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${ids[qNum - 1]}`);
      const ext = extractFullQuestion(html);

      if (ext.isCoding) {
        toCoding.push({ id, ch, ext, examKey });
        let lang = 'c';
        if (/파이썬|Python|def\s+\w/i.test(ext.question)) lang = 'python';
        else if (/자바|Java|public\s+(class|static)|System\.out/i.test(ext.question)) lang = 'java';
        console.log(`  id:${id} ${ch.title} → CODING (${lang})`);
      } else {
        ch.questions[0].question = ext.question;
        if (ext.answer) ch.questions[0].answer = ext.answer;
        if (ext.tables) ch.questions[0].tables = ext.tables;
        else delete ch.questions[0].tables;
        fixed++;
        console.log(`  id:${id} ${ch.title} ✓ fixed (${ext.question.length} chars)`);
      }
      await sleep(300);
    } catch (e) { console.error(`  id:${id} error: ${e.message}`); }
  }

  // Move coding questions
  let maxCodingId = Math.max(...codingData.chapters.map(c => c.id));
  const codingIds = toCoding.map(t => t.id);
  for (const t of toCoding) {
    let lang = 'c';
    if (/파이썬|Python|def\s+\w/i.test(t.ext.question)) lang = 'python';
    else if (/자바|Java|public\s+(class|static)|System\.out/i.test(t.ext.question)) lang = 'java';
    codingData.chapters.push({
      id: ++maxCodingId,
      title: t.ch.title, exam: t.examKey, language: lang,
      questions: [{ id: 1, question: t.ext.question, answer: t.ext.answer || t.ch.questions[0].answer, hint: '' }]
    });
  }

  theoryData.chapters = theoryData.chapters.filter(ch => !codingIds.includes(ch.id));
  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\n=== Done! fixed:${fixed}, moved to coding:${toCoding.length} ===`);
  console.log(`theory: ${theoryData.chapters.length}, coding: ${codingData.chapters.length}`);
}

main().catch(console.error);
