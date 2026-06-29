const fs = require('fs');
const cheerio = require('cheerio');

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

// Quiz IDs that have tables (from our search)
const TARGET_IDS = [17,21,27,36,41,49,84,85,123,127,128,143,147,161,162,180,210,214,217,244,251];

async function main() {
  const quizData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // First, we need to find the newbt.kr question IDs for these quiz entries
  // We'll search by exam + question number on the exam pages

  // Build exam -> question URLs mapping
  const EXAMS = [
    ['2020년+1회', '2020_1'], ['2020년+2회', '2020_2'], ['2020년+3회', '2020_3'], ['2020년+4회', '2020_4'],
    ['2021년+1회', '2021_1'], ['2021년+2회', '2021_2'], ['2021년+3회', '2021_3'],
    ['2022년+1회', '2022_1'],
    ['2022년+2회/흙기사', '2022_2'], ['2022년+3회/흙기사', '2022_3'],
    ['2023년+1회/오소프트0506', '2023_1'], ['2023년+2회/오소프트0506', '2023_2'], ['2023년+3회/오소프트0506', '2023_3'],
    ['2024년+1회/참다행이야123', '2024_1'], ['2024년+2회/둥둥', '2024_2'], ['2024년+3회/상두', '2024_3'],
    ['2025년+1회/푸른진격', '2025_1'], ['2025년+2회/푸른진격', '2025_2'],
  ];

  // Collect needed exam+qNum combos
  const needed = new Map();
  for (const id of TARGET_IDS) {
    const ch = quizData.chapters.find(c => c.id === id);
    if (!ch) continue;
    const m = ch.title.match(/(\d{4})년 (\d)회 Q(\d+)/);
    if (!m) continue;
    const examKey = m[1] + '_' + m[2];
    const qNum = parseInt(m[3]);
    needed.set(id, { examKey, qNum, title: ch.title });
  }

  // Fetch exam pages to get question URLs
  const examQuestionIds = {};
  for (const [url, key] of EXAMS) {
    const neededForExam = [...needed.values()].filter(n => n.examKey === key);
    if (neededForExam.length === 0) continue;

    console.log(`[${key}] Fetching exam page...`);
    try {
      const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${url}`));
      const $ = cheerio.load(html);
      const ids = [];
      const seen = new Set();
      $('a[href*="/문제/"]').each((_, el) => {
        const href = $(el).attr('href');
        const m = href.match(/\/문제\/(\d+)/);
        if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
      });
      examQuestionIds[key] = ids;
      console.log(`  ${ids.length} questions found`);
    } catch (e) {
      console.error(`  Error: ${e.message}`);
    }
    await sleep(500);
  }

  // Now fetch individual question pages and extract tables
  let updated = 0;
  for (const [quizId, info] of needed) {
    const ids = examQuestionIds[info.examKey];
    if (!ids || !ids[info.qNum - 1]) {
      console.log(`  ${info.title}: no URL found`);
      continue;
    }

    const newbtId = ids[info.qNum - 1];
    console.log(`Fetching ${info.title} (newbt:${newbtId})...`);

    try {
      const html = await fetchPage(`https://newbt.kr/문제/${newbtId}`);
      const $ = cheerio.load(html);

      // Find tables in the question
      const tables = [];
      $('table').each((_, tbl) => {
        const headers = [];
        const rows = [];

        // Try thead > tr > th first
        $(tbl).find('thead tr th, thead tr td').each((_, th) => {
          headers.push($(th).text().trim());
        });

        // If no thead, try first tr
        if (headers.length === 0) {
          const firstRow = $(tbl).find('tr').first();
          firstRow.find('th, td').each((_, cell) => {
            headers.push($(cell).text().trim());
          });
        }

        // Get data rows
        $(tbl).find('tr').each((i, tr) => {
          // Skip if this is the header row
          if (i === 0 && headers.length > 0) {
            // Check if first row IS the header
            const cells = [];
            $(tr).find('th, td').each((_, td) => cells.push($(td).text().trim()));
            if (cells.join('') === headers.join('')) return;
          }

          const row = [];
          $(tr).find('td, th').each((_, td) => {
            row.push($(td).text().trim());
          });
          if (row.length > 0 && row.join('') !== headers.join('')) {
            rows.push(row);
          }
        });

        // Skip navigation/UI tables
        if (headers.length === 0 && rows.length === 0) return;
        if (headers.some(h => h.includes('채점') || h.includes('정답'))) return;
        if (rows.length > 0 && rows[0].some(c => c.includes('채점'))) return;

        tables.push({ headers, rows });
      });

      if (tables.length > 0) {
        // Filter out non-question tables (checkOX tables etc)
        const questionTables = tables.filter(t => {
          if (t.headers.length === 0 && t.rows.length <= 1) return false;
          if (t.rows.some(r => r.some(c => c.includes('맞췄어요') || c.includes('틀렸어요')))) return false;
          return true;
        });

        if (questionTables.length > 0) {
          const ch = quizData.chapters.find(c => c.id === quizId);
          ch.questions[0].tables = questionTables;
          updated++;
          console.log(`  ✓ ${questionTables.length} table(s) extracted`);
          questionTables.forEach((t, i) => {
            console.log(`    table${i}: ${t.headers.join('|')} (${t.rows.length} rows)`);
          });
        } else {
          console.log(`  - no question tables found (only UI tables)`);
        }
      } else {
        console.log(`  - no tables found`);
      }
    } catch (e) {
      console.error(`  Error: ${e.message}`);
    }
    await sleep(300);
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(quizData, null, 2), 'utf8');
  console.log(`\n=== Done! ${updated} questions updated with table data ===`);
}

main().catch(console.error);
