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

function extractQuestionsFromLake(html) {
  const $ = cheerio.load(html);
  const questions = {};

  // The blog uses <h3> or <h4> or <p><b> for question numbers
  // And <pre> or code blocks for code
  const content = $('article, .entry-content, .tt_article_useless_p_margin, [class*="contents"]').first();
  if (!content.length) return questions;

  const fullText = content.html() || '';

  // Split by question numbers like "1.", "2.", etc. or "Q1.", "1번"
  // Find all question blocks
  const blocks = fullText.split(/<(?:h[2-4]|p|div)[^>]*>(?:\s*<[^>]+>)*\s*(\d{1,2})\s*[.．]\s*/i);

  // Alternative: parse by scanning elements
  let currentQ = null;
  let currentContent = [];

  const flush = () => {
    if (currentQ && currentContent.length > 0) {
      const block = currentContent.join('\n');
      const $b = cheerio.load(block);

      // Extract text
      let text = '';
      $b('*').each((_, el) => {
        const tag = el.tagName?.toLowerCase();
        if (tag === 'pre' || tag === 'code') {
          text += '\n```\n' + $b(el).text().trim() + '\n```\n';
        }
      });
      if (!text) text = $b.text().trim();

      // Extract tables
      const tables = [];
      $b('table').each((_, tbl) => {
        const headers = [], rows = [];
        $b(tbl).find('tr').first().find('th, td').each((_, c) => headers.push($b(c).text().trim()));
        $b(tbl).find('tr').slice(1).each((_, tr) => {
          const row = [];
          $b(tr).find('td, th').each((_, td) => row.push($b(td).text().trim()));
          if (row.length > 0) rows.push(row);
        });
        if (headers.length > 0 || rows.length > 0) tables.push({ headers, rows });
      });

      questions[currentQ] = { text: $b.text().trim(), tables, html: block };
    }
    currentContent = [];
  };

  // Simpler approach: get all text and split by question numbers
  const plainText = content.text();
  const qRegex = /(?:^|\n)\s*(\d{1,2})\s*[.．]\s*/g;
  let match;
  const qPositions = [];
  while ((match = qRegex.exec(plainText)) !== null) {
    qPositions.push({ num: parseInt(match[1]), pos: match.index });
  }

  for (let i = 0; i < qPositions.length; i++) {
    const start = qPositions[i].pos + plainText.substring(qPositions[i].pos).indexOf('.') + 1;
    const end = i + 1 < qPositions.length ? qPositions[i + 1].pos : plainText.length;
    const qText = plainText.substring(start, end).trim();
    questions[qPositions[i].num] = qText;
  }

  // Also try to get code blocks from HTML
  const codeBlocks = {};
  content.find('pre, code, .colorscripter-code').each((_, el) => {
    const code = $(el).text().trim();
    if (code.length > 20) {
      // Find which question this belongs to by position
      const prevText = $(el).prevAll().text();
      for (let q = 20; q >= 1; q--) {
        if (prevText.includes(q + '.') || prevText.includes(q + '．')) {
          if (!codeBlocks[q]) codeBlocks[q] = code;
          break;
        }
      }
    }
  });

  return { questions, codeBlocks };
}

async function main() {
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  // Find all image-only questions
  const needsFix = [];

  theoryData.chapters.forEach(ch => {
    const q = ch.questions[0];
    if (q.image && q.question.length < 80) {
      needsFix.push({ type: 'theory', ch, source: 'theory' });
    }
  });

  codingData.chapters.forEach(ch => {
    const q = ch.questions[0];
    if (q.image && q.question.length < 80) {
      needsFix.push({ type: 'coding', ch, source: 'coding' });
    }
  });

  console.log(`이미지만 있는 문제: ${needsFix.length}개\n`);

  // Group by exam
  const byExam = {};
  needsFix.forEach(item => {
    if (!byExam[item.ch.exam]) byExam[item.ch.exam] = [];
    byExam[item.ch.exam].push(item);
  });

  let fixed = 0;
  for (const [examKey, items] of Object.entries(byExam)) {
    const lakeId = LAKE_URLS[examKey];
    if (!lakeId) { console.log(`[${examKey}] no lakedata URL`); continue; }

    console.log(`[${examKey}] Fetching lakedata.tistory.com/${lakeId}...`);
    try {
      const html = await fetchPage(`https://lakedata.tistory.com/${lakeId}`);
      const $ = cheerio.load(html);

      // Get the article content
      const article = $('article, .entry-content, [class*="contents_style"]').first();
      const articleText = article.text();

      for (const item of items) {
        const m = item.ch.title.match(/Q(\d+)/);
        if (!m) continue;
        const qNum = parseInt(m[1]);

        // Find this question's content in the blog
        // Look for "Q번." pattern and extract until next question
        const qPattern = new RegExp(`(?:^|\\n)\\s*${qNum}\\s*[.．]\\s*`, 'm');
        const nextPattern = new RegExp(`(?:^|\\n)\\s*${qNum + 1}\\s*[.．]\\s*`, 'm');

        const qMatch = qPattern.exec(articleText);
        if (!qMatch) { console.log(`  Q${qNum}: not found in blog`); continue; }

        const startIdx = qMatch.index + qMatch[0].length;
        const nextMatch = nextPattern.exec(articleText.substring(startIdx));
        const endIdx = nextMatch ? startIdx + nextMatch.index : Math.min(startIdx + 2000, articleText.length);

        let qContent = articleText.substring(startIdx, endIdx).trim();

        // Remove answer section (after "더보기" or "정답" or "답:")
        const ansIdx = qContent.search(/정답\s*[:：]|답\s*[:：]|▶|►|더보기/);
        if (ansIdx > 20) qContent = qContent.substring(0, ansIdx).trim();

        if (qContent.length < 30) { console.log(`  Q${qNum}: content too short`); continue; }

        // Also try to find code blocks in HTML for this question
        let codeBlock = '';
        const allPres = [];
        article.find('pre, .colorscripter-code, [class*="code"]').each((_, el) => {
          allPres.push({ text: $(el).text().trim(), pos: articleText.indexOf($(el).text().trim().substring(0, 30)) });
        });

        // Find pre block that falls within this question's range
        for (const pre of allPres) {
          if (pre.pos >= qMatch.index && pre.pos < endIdx && pre.text.length > 20) {
            codeBlock = pre.text;
            break;
          }
        }

        // Also look for tables in HTML
        const tables = [];
        article.find('table').each((_, tbl) => {
          const tblText = $(tbl).text().trim().substring(0, 30);
          const tblPos = articleText.indexOf(tblText);
          if (tblPos >= qMatch.index && tblPos < endIdx) {
            const headers = [], rows = [];
            $(tbl).find('tr').first().find('th, td').each((_, c) => headers.push($(c).text().trim()));
            $(tbl).find('tr').slice(1).each((_, tr) => {
              const row = [];
              $(tr).find('td, th').each((_, td) => row.push($(td).text().trim()));
              if (row.length > 0) rows.push(row);
            });
            if (headers.length > 0 || rows.length > 0) tables.push({ headers, rows });
          }
        });

        // Update the question
        const q = item.ch.questions[0];
        const oldQ = q.question;

        if (codeBlock && item.type === 'coding') {
          q.question = oldQ + '\n' + codeBlock;
          console.log(`  Q${qNum} ✓ code added (${codeBlock.length}ch)`);
          fixed++;
        } else if (qContent.length > q.question.length) {
          // Replace short question with full content from blog
          // But keep the original title/instruction
          q.question = qContent;
          if (tables.length > 0) q.tables = tables;
          console.log(`  Q${qNum} ✓ text expanded (${oldQ.length} → ${qContent.length}ch${tables.length ? ' +' + tables.length + 'tbl' : ''})`);
          fixed++;
        } else {
          console.log(`  Q${qNum} - no improvement`);
        }
      }
    } catch (e) { console.error(`  Error: ${e.message}`); }
    await sleep(1000);
  }

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\n=== ${fixed}개 개선 완료 ===`);
}

main().catch(console.error);
