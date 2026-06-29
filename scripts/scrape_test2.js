const cheerio = require('cheerio');

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  return await res.text();
}

async function main() {
  const html = await fetchPage('https://newbt.kr/문제/25243');
  const $ = cheerio.load(html);

  // Find answer - look for input, hidden fields, or specific patterns
  console.log('=== Looking for answer ===');
  $('input[type="hidden"], input[name*="answer"], [class*="answer"], [id*="answer"]').each((i, el) => {
    console.log(`  ${el.tagName} name=${$(el).attr('name')} id=${$(el).attr('id')} value=${$(el).attr('value')?.substring(0,50)} class=${$(el).attr('class')}`);
  });

  // Check for data attributes
  $('[data-answer], [data-correct]').each((i, el) => {
    console.log(`  data-answer: ${$(el).attr('data-answer')}`);
    console.log(`  data-correct: ${$(el).attr('data-correct')}`);
  });

  // Look for "채점" or "정답" related elements
  $('button, a').each((i, el) => {
    const text = $(el).text().trim();
    if (text.includes('채점') || text.includes('정답') || text.includes('답')) {
      console.log(`  button/a: "${text}" onclick=${$(el).attr('onclick')?.substring(0,100)}`);
    }
  });

  // Check script tags for answer data
  $('script').each((i, el) => {
    const text = $(el).html() || '';
    if (text.includes('answer') || text.includes('정답') || text.includes('2000')) {
      const match = text.match(/answer['":\s]*['"]?([^'"}\n,]+)/i);
      if (match) console.log(`  script answer: ${match[0].substring(0, 100)}`);
      const match2 = text.match(/var\s+\w*answer\w*\s*=\s*['"]([^'"]+)/i);
      if (match2) console.log(`  script var: ${match2[0].substring(0, 100)}`);
    }
  });

  // Also test the exam overview page to find answers there
  console.log('\n=== Exam overview page ===');
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2022년+1회'));
  const $e = cheerio.load(examHtml);

  // Find Q17 area and look for answer
  const bodyText = $e('body').html();
  // Find area around "25243"
  const idx = bodyText.indexOf('25243');
  if (idx > 0) {
    const chunk = bodyText.substring(Math.max(0, idx - 500), idx + 2000);
    // Find answer-related HTML
    const answerPatterns = chunk.match(/answer[^"]*"[^"]*"/gi);
    if (answerPatterns) console.log('  answer patterns:', answerPatterns.slice(0, 5));

    // Look for hidden inputs near this question
    const hiddenMatch = chunk.match(/<input[^>]*hidden[^>]*>/gi);
    if (hiddenMatch) console.log('  hidden inputs:', hiddenMatch.slice(0, 3));
  }

  // Check if answers are in a script block
  $e('script').each((i, el) => {
    const text = $e(el).html() || '';
    if (text.includes('25243') || text.includes('questionList') || text.includes('answerList')) {
      console.log(`  script[${i}] has question data (${text.length} chars)`);
      // Extract relevant portion
      const m = text.match(/(questionList|answerList|questions)\s*[=:]\s*\[[\s\S]{0,500}/);
      if (m) console.log(`  ${m[0].substring(0, 300)}`);
    }
  });
}

main().catch(console.error);
