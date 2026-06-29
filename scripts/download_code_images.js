const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.text();
}

async function downloadImage(url, filepath) {
  if (url.startsWith('data:')) {
    const raw = url.replace(/data:image\/\w+;base64,/, '');
    fs.writeFileSync(filepath, Buffer.from(raw, 'base64'));
  } else {
    const fullUrl = url.startsWith('http') ? url : 'https://newbt.kr' + url;
    const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(filepath, buf);
  }
}

const imgDir = './public/images/temp_ocr';
if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });

async function main() {
  // 2023_3 coding questions with images
  const examUrl = '2023년+3회/오소프트0506';
  console.log('Fetching exam page...');
  const examHtml = await fetchPage(encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${examUrl}`));
  const $e = cheerio.load(examHtml);
  const ids = []; const seen = new Set();
  $e('a[href*="/문제/"]').each((_, el) => {
    const m = $e(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });

  // Check each question for code images
  const codingQs = [1,4,5,8,10,11,13]; // suspected coding questions

  for (const qNum of codingQs) {
    const qId = ids[qNum - 1];
    if (!qId) continue;

    console.log(`\nQ${qNum} (newbt:${qId})...`);
    const html = await fetchPage(`https://newbt.kr/문제/${qId}`);
    const $ = cheerio.load(html);

    let title = '';
    $('h5').each((_, el) => {
      const t = $(el).text().trim();
      if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
    });
    console.log('  title:', title.substring(0, 60));

    let imgIdx = 0;
    $('img').each((_, el) => {
      const src = $(el).attr('src') || '';
      if (src.includes('logo') || src.includes('icon') || src.includes('favicon')) return;
      if (src.length < 10) return;

      const ext = src.includes('png') ? 'png' : src.includes('gif') ? 'gif' : 'jpg';
      const filename = `2023_3_q${qNum}_${imgIdx}.${ext}`;
      const filepath = path.join(imgDir, filename);

      try {
        // For base64, save directly. For URLs, download.
        if (src.startsWith('data:')) {
          const raw = src.replace(/data:image\/\w+;base64,/, '');
          fs.writeFileSync(filepath, Buffer.from(raw, 'base64'));
          console.log(`  ✓ ${filename} (base64, ${Math.round(raw.length/1024)}KB)`);
        } else {
          console.log(`  image URL: ${src.substring(0, 80)}`);
          // Will download separately
        }
        imgIdx++;
      } catch (e) {
        console.log(`  ✗ ${e.message}`);
      }
    });

    if (imgIdx === 0) console.log('  no images found');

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
    console.log('  answer:', answer.substring(0, 40));

    await sleep(300);
  }
}

main().catch(console.error);
