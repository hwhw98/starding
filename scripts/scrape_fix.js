const fs = require('fs');
const cheerio = require('cheerio');
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

function detectLang(title, code) {
  if (/파이썬|Python/i.test(title)) return 'python';
  if (/자바|Java/i.test(title)) return 'java';
  if (/\bdef\s+\w+\s*\(/.test(code)) return 'python';
  if (/public\s+(class|static)|System\.out/.test(code)) return 'java';
  return 'c';
}

function extractQ(html) {
  const $ = cheerio.load(html);
  let title = '';
  $('h5').each((_, el) => { const t = $(el).text().trim(); if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, ''); });
  const code = $('pre').first().text().trim();
  let answer = '';
  $('div.answer').each((_, el) => {
    const t = $(el).text().trim().replace(/클릭하면 정답이 보입니다\.?\s*/g,'').replace(/정답 확인\s*/g,'').replace(/맞췄어요\s*O\s*/g,'').replace(/틀렸어요\s*X\s*/g,'').replace(/채점하기\s*/g,'').trim();
    if (t && !answer) answer = t;
  });
  const hasCode = code.length > 20 && /\b(int|void|char|class|def|public|printf|print|return|for|while|if)\b/.test(code);
  const isCoding = hasCode && (/출력|결과|작성|빈\s*칸|괄호|실행/.test(title) || code.length > 50);
  return { title, code, answer, isCoding };
}

async function scrapeExam(examUrl, examKey) {
  const url = encodeURI('https://newbt.kr/시험/정보처리기사 실기/' + examUrl);
  console.log(`[${examKey}] Fetching...`);
  const html = await fetchPage(url);
  const $ = cheerio.load(html);
  const ids = []; const seen = new Set();
  $('a[href*="/문제/"]').each((_, el) => {
    const m = $(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });
  console.log(`  ${ids.length} questions`);

  const results = [];
  for (let i = 0; i < ids.length; i++) {
    await sleep(300);
    const qHtml = await fetchPage('https://newbt.kr/문제/' + ids[i]);
    const d = extractQ(qHtml);
    if (d.isCoding) {
      const lang = detectLang(d.title, d.code);
      results.push({
        qNum: i + 1, title: d.title, code: d.code, answer: d.answer, lang
      });
      console.log(`  Q${i+1} ✓ ${lang} → ${d.answer.substring(0,25)}`);
    }
  }
  return results;
}

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz_new.json', 'utf8'));

  // Fix missing exams
  const missing = [
    ['2024년+2회/둥둥', '2024_2'],
    ['2025년+2회/푸른진격', '2025_2'],
    ['2023년+2회/오소프트0506', '2023_2'],
    ['2023년+3회/오소프트0506', '2023_3'],
  ];

  let maxId = Math.max(...data.chapters.map(c => c.id));

  for (const [url, key] of missing) {
    // Remove existing entries for this exam (if any)
    data.chapters = data.chapters.filter(c => c.exam !== key);
    try {
      const results = await scrapeExam(url, key);
      for (const r of results) {
        data.chapters.push({
          id: ++maxId,
          title: `${key.replace('_', '년 ')}회 Q${r.qNum}`,
          exam: key,
          language: r.lang,
          questions: [{ id: 1, question: r.title + '\n' + r.code, answer: r.answer, hint: '' }]
        });
      }
      await sleep(500);
    } catch (e) { console.error(`  Error: ${e.message}`); }
  }

  // Remove 2025_1 duplicates (Q21-Q40 are duplicates of Q7-Q20)
  const before = data.chapters.length;
  const seen2025 = new Map();
  data.chapters = data.chapters.filter(ch => {
    if (ch.exam !== '2025_1') return true;
    const q = ch.questions[0]?.question?.substring(0, 100);
    if (seen2025.has(q)) return false;
    seen2025.set(q, true);
    return true;
  });
  console.log(`\n2025_1 중복 제거: ${before} → ${data.chapters.length}`);

  // Re-number IDs
  data.chapters.forEach((ch, i) => { ch.id = i + 1; });

  fs.writeFileSync('./src/data/histCodingQuiz_new.json', JSON.stringify(data, null, 2), 'utf8');
  console.log(`\n=== 최종: ${data.chapters.length}개 코딩문제 ===`);
}

main().catch(console.error);
