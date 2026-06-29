const fs = require('fs');
const cheerio = require('cheerio');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  return await res.text();
}

const EXAMS = {
  '2022_1': '2022년+1회',
  '2022_2': '2022년+2회/흙기사',
};

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const fixes = [
    { id: 123, exam: '2022_1', qNum: 13 },
    { id: 127, exam: '2022_2', qNum: 3 },
    { id: 128, exam: '2022_2', qNum: 4 },
  ];

  for (const examKey of Object.keys(EXAMS)) {
    const html = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${EXAMS[examKey]}`));
    const $ = cheerio.load(html);
    const ids = []; const seen = new Set();
    $('a[href*="/문제/"]').each((_, el) => {
      const m = $(el).attr('href').match(/\/문제\/(\d+)/);
      if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
    });

    for (const fix of fixes.filter(f => f.exam === examKey)) {
      const newbtId = ids[fix.qNum - 1];
      if (!newbtId) continue;

      const qHtml = await fetchPage(`https://newbt.kr/문제/${newbtId}`);
      const $q = cheerio.load(qHtml);

      let title = '';
      $q('h5').each((_, el) => {
        const t = $q(el).text().trim();
        if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
      });

      const code = $q('pre').first().text().trim();

      const ch = data.chapters.find(c => c.id === fix.id);
      if (!ch) continue;

      // Keep tables, but restore the full question text with SQL
      let newQuestion = title;
      if (code && code.length > 10) {
        newQuestion = title + '\n' + code;
      }

      // Remove table data from question text but keep SQL
      const tables = ch.questions[0].tables;
      if (tables) {
        const allHeaders = tables.flatMap(t => t.headers);
        // Find where table starts and cut, keeping SQL before it
        for (const h of allHeaders) {
          const idx = newQuestion.indexOf(h);
          if (idx >= 0) {
            newQuestion = newQuestion.substring(0, idx).trim();
            break;
          }
        }
      }

      console.log('id:' + fix.id, ch.title);
      console.log('  ' + newQuestion.substring(0, 150));
      ch.questions[0].question = newQuestion;
      await sleep(300);
    }
    await sleep(500);
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log('\nDone!');
}

main().catch(console.error);
