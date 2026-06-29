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

function detectLang(title, code) {
  if (/파이썬|Python/i.test(title)) return 'python';
  if (/자바|Java/i.test(title)) return 'java';
  if (/\bdef\s+\w+\s*\(/.test(code)) return 'python';
  if (/public\s+(class|static)|System\.out/.test(code)) return 'java';
  return 'c';
}

function isActualCode(code) {
  if (!code || code.length < 20) return false;
  return /\b(int|void|char|class|def|public|printf|print|return|for|while|if)\b/.test(code);
}

const MISSING = [
  ['2023년+3회/오소프트0506', '2023_3'],
  ['2025년+2회/푸른진격', '2025_2'],
];

async function main() {
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  let maxId = Math.max(...codingData.chapters.map(c => c.id));

  for (const [url, examKey] of MISSING) {
    // Get existing coding IDs for this exam to avoid duplicates
    const existingTitles = new Set(codingData.chapters.filter(c => c.exam === examKey).map(c => c.title));

    console.log(`\n[${examKey}] Fetching exam page...`);
    const examHtml = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${url}`));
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
      const title = `${examKey.replace('_', '년 ')}회 Q${qNum}`;

      if (existingTitles.has(title)) { continue; }

      const html = await fetchPage(`https://newbt.kr/문제/${ids[i]}`);
      const $ = cheerio.load(html);

      let qTitle = '';
      $('h5').each((_, el) => {
        const t = $(el).text().trim();
        if (/^\d+\./.test(t) && !qTitle) qTitle = t.replace(/^\d+\.\s*/, '');
      });
      const code = $('pre').first().text().trim();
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

      const hasCode = isActualCode(code);
      const isCoding = hasCode && (/출력|결과|작성|빈\s*칸|괄호|실행/.test(qTitle) || code.length > 50);

      if (isCoding) {
        const lang = detectLang(qTitle, code);
        const fullQ = qTitle + '\n' + code;

        // Also remove from theory if it exists there
        const theoryIdx = theoryData.chapters.findIndex(c => c.title === title);
        if (theoryIdx >= 0) {
          theoryData.chapters.splice(theoryIdx, 1);
          console.log(`  Q${qNum} ✓ ${lang} (moved from theory) → ${answer.substring(0, 25)}`);
        } else {
          console.log(`  Q${qNum} ✓ ${lang} (new) → ${answer.substring(0, 25)}`);
        }

        codingData.chapters.push({
          id: ++maxId, title, exam: examKey, language: lang,
          questions: [{ id: 1, question: fullQ, answer, hint: '' }]
        });
      }
      await sleep(300);
    }
  }

  // Re-number theory
  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');

  // Summary
  const byExam = {};
  codingData.chapters.forEach(ch => { byExam[ch.exam] = (byExam[ch.exam]||0)+1; });
  console.log('\n=== Coding per exam ===');
  Object.entries(byExam).sort().forEach(([k,v]) => console.log(`  ${k}: ${v}`));
  console.log(`\ntotal coding: ${codingData.chapters.length}, theory: ${theoryData.chapters.length}`);
}

main().catch(console.error);
