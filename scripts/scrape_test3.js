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

  console.log('=== div#answer ===');
  console.log($('#answer').html()?.substring(0, 500));

  console.log('\n=== div.answer ===');
  $('.answer').each((i, el) => {
    console.log(`[${i}]: ${$(el).text().trim().substring(0, 200)}`);
    console.log(`  html: ${$(el).html()?.substring(0, 300)}`);
  });

  console.log('\n=== .answer-cover ===');
  console.log($('.answer-cover').text().trim().substring(0, 200));

  // Check for question text in h5
  console.log('\n=== Question h5 ===');
  $('h5').each((i, el) => {
    const text = $(el).text().trim();
    if (/^\d+\./.test(text)) {
      console.log(`  "${text.substring(0, 150)}"`);
      // Get siblings after this h5
      const next = $(el).nextAll().slice(0, 5);
      next.each((j, sib) => {
        console.log(`    next[${j}] ${sib.tagName}.${$(sib).attr('class')?.substring(0,30)||''}: ${$(sib).text().trim().substring(0, 80)}`);
      });
    }
  });

  // Now test exam overview for answer extraction
  console.log('\n=== Exam overview Q17 answer ===');
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2022년+1회'));
  const $e = cheerio.load(examHtml);

  $e('.answer').each((i, el) => {
    const text = $e(el).text().trim();
    if (text.includes('2000') || i >= 15 && i <= 18) {
      console.log(`  .answer[${i}]: "${text.substring(0, 100)}"`);
    }
  });

  // Find all answers in exam page
  console.log('\n=== All answers on exam page ===');
  $e('.answer').each((i, el) => {
    console.log(`  Q${i+1}: "${$e(el).text().trim().substring(0, 80)}"`);
  });
}

main().catch(console.error);
