// Quick test: scrape just 2020년 1회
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

function detectLanguage(text) {
  if (/\bpython\b|Python|\bdef\s+\w+\s*\(|print\s*\(/i.test(text)) return 'python';
  if (/\bjava\b|Java|public\s+(class|static)|System\.out|String\s*\[/i.test(text)) return 'java';
  return 'c';
}

async function main() {
  console.log('Fetching 2020년 1회...\n');
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2020년+1회'));
  const $e = cheerio.load(examHtml);

  const ids = [];
  const seen = new Set();
  $e('a[href*="/문제/"]').each((_, el) => {
    const href = $e(el).attr('href');
    const m = href.match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });
  console.log(`Found ${ids.length} questions\n`);

  for (let i = 0; i < ids.length; i++) {
    const qId = ids[i];
    const qNum = i + 1;
    await sleep(300);

    const html = await fetchPage(`https://newbt.kr/문제/${qId}`);
    const $ = cheerio.load(html);

    let title = '';
    $('h5').each((_, el) => {
      const t = $(el).text().trim();
      if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
    });

    let code = $('pre').first().text().trim();
    const hasCode = code.length > 20;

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

    const isCoding = hasCode || /출력|코드.*작성|빈\s*칸|괄호/.test(title);
    const tag = isCoding ? `✓ ${detectLanguage(code || title)}` : '- skip';
    console.log(`Q${qNum.toString().padStart(2)}: ${tag.padEnd(10)} ans="${answer.substring(0,30).padEnd(30)}" ${title.substring(0, 50)}`);
  }
}

main().catch(console.error);
