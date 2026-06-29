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

const LAKE_URLS = {
  '2020_1': 18, '2020_2': 19, '2020_3': 20, '2020_4': 22,
  '2021_1': 24, '2021_2': 25, '2021_3': 26,
  '2022_1': 27, '2022_2': 28, '2022_3': 29,
  '2023_1': 30, '2023_2': 31, '2023_3': 32,
  '2024_1': 85, '2024_2': 86, '2024_3': 87,
  '2025_1': 95, '2025_2': 131, '2025_3': 158,
};

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  // 1. Remove images from questions that already have code text
  let imgRemoved = 0;
  data.chapters.forEach(ch => {
    const q = ch.questions[0];
    if (!q.image) return;
    const codeLines = (q.question || '').split('\n').filter(l => /[;{}()\[\]]/.test(l));
    if (codeLines.length > 2) {
      delete q.image;
      imgRemoved++;
    }
  });
  console.log(`이미지 제거: ${imgRemoved}개 (코드 텍스트 있는 것)\n`);

  // 2. Find ALL coding questions and try to improve from lakedata
  const byExam = {};
  data.chapters.forEach(ch => {
    if (!byExam[ch.exam]) byExam[ch.exam] = [];
    byExam[ch.exam].push(ch);
  });

  let improved = 0;
  for (const [examKey, chapters] of Object.entries(byExam)) {
    const lakeId = LAKE_URLS[examKey];
    if (!lakeId) continue;

    console.log(`[${examKey}] Fetching lakedata/${lakeId}...`);
    try {
      const html = await fetchPage(`https://lakedata.tistory.com/${lakeId}`);
      const $ = cheerio.load(html);
      const article = $('[class*="contents_style"], article, .entry-content').first();
      const articleText = article.text();
      const articleHtml = article.html() || '';

      for (const ch of chapters) {
        const m = ch.title.match(/Q(\d+)/);
        if (!m) continue;
        const qNum = parseInt(m[1]);
        const q = ch.questions[0];

        // Find question in blog text
        const qPattern = new RegExp(`(?:^|\\n)\\s*${qNum}\\s*[.．]\\s*`, 'm');
        const nextPattern = new RegExp(`(?:^|\\n)\\s*${qNum + 1}\\s*[.．]\\s*`, 'm');
        const qMatch = qPattern.exec(articleText);
        if (!qMatch) continue;

        const startIdx = qMatch.index + qMatch[0].length;
        const nextMatch = nextPattern.exec(articleText.substring(startIdx));
        const endIdx = nextMatch ? startIdx + nextMatch.index : Math.min(startIdx + 3000, articleText.length);
        let qContent = articleText.substring(startIdx, endIdx).trim();

        // Remove answer section
        const ansIdx = qContent.search(/정답\s*[:：]|답\s*[:：]|▶|►|더보기|접기/);
        if (ansIdx > 20) qContent = qContent.substring(0, ansIdx).trim();

        // Find code blocks in HTML for this question range
        const allPres = [];
        article.find('pre, .colorscripter-code, [class*="code"]').each((_, el) => {
          const codeText = $(el).text().trim();
          if (codeText.length > 20) {
            const pos = articleText.indexOf(codeText.substring(0, 40));
            allPres.push({ text: codeText, pos });
          }
        });

        let bestCode = '';
        for (const pre of allPres) {
          if (pre.pos >= qMatch.index && pre.pos < endIdx && pre.text.length > bestCode.length) {
            bestCode = pre.text;
          }
        }

        // Check if current question code is truncated or short
        const currentCode = q.question.split('\n').slice(1).join('\n');
        const currentCodeLen = currentCode.length;

        if (bestCode.length > currentCodeLen + 30) {
          // Blog has better/longer code
          const instrLine = q.question.split('\n')[0];
          q.question = instrLine + '\n' + bestCode;
          improved++;
          console.log(`  Q${qNum} ✓ code improved (${currentCodeLen} → ${bestCode.length}ch)`);
        }
      }
    } catch (e) { console.error(`  Error: ${e.message}`); }
    await sleep(1000);
  }

  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log(`\n=== 완료! 이미지제거: ${imgRemoved}, 코드개선: ${improved} ===`);
}

main().catch(console.error);
