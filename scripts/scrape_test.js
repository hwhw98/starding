const cheerio = require('cheerio');

async function fetchPage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

async function main() {
  // Test: fetch 2022년 1회 Q17 (문제 25243) - the Java question from the screenshot
  console.log('Fetching question 25243 (2022_1 Q17)...\n');
  const html = await fetchPage('https://newbt.kr/문제/25243');
  const $ = cheerio.load(html);

  // Debug: show page structure
  console.log('=== <pre> blocks ===');
  $('pre').each((i, el) => {
    console.log(`[pre ${i}]:`);
    console.log($(el).text());
    console.log('---');
  });

  console.log('\n=== <h5> tags ===');
  $('h5').each((i, el) => {
    console.log(`[h5 ${i}]: ${$(el).text().trim().substring(0, 100)}`);
  });

  console.log('\n=== Page title ===');
  console.log($('title').text());

  // Show all text content structure
  console.log('\n=== Main content text (first 2000 chars) ===');
  const mainText = $('body').text().replace(/\s+/g, ' ').trim();
  console.log(mainText.substring(0, 2000));
}

main().catch(console.error);
