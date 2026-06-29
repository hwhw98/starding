const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  return await res.text();
}

async function downloadImage(src, filepath) {
  if (src.startsWith('data:')) {
    fs.writeFileSync(filepath, Buffer.from(src.replace(/data:image\/\w+;base64,/, ''), 'base64'));
    return true;
  }
  const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
  const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return false;
  fs.writeFileSync(filepath, Buffer.from(await res.arrayBuffer()));
  return true;
}

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Get 2024_1 newbt IDs
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2024년+1회/참다행이야123'));
  const $e = cheerio.load(examHtml);
  const ids = []; const seen = new Set();
  $e('a[href*="/문제/"]').each((_, el) => {
    const m = $e(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });

  // id:186 (2024_1 Q5) - 네트워크 라우터 이미지
  const q5Html = await fetchPage('https://newbt.kr/문제/' + ids[4]);
  const $5 = cheerio.load(q5Html);
  let q5Img = null;
  $5('img').each((_, el) => {
    const src = $5(el).attr('src') || '';
    if (!q5Img && src.length > 50 && !src.includes('logo') && !src.includes('icon')) q5Img = src;
  });
  if (q5Img) {
    const fp = './public/images/theoryQuiz/2024_1_q5.png';
    await downloadImage(q5Img, fp);
    const ch = data.chapters.find(c => c.id === 186);
    ch.questions[0].image = '/images/theoryQuiz/2024_1_q5.png';
    console.log('✓ id:186 image downloaded');
  }

  // id:187 (2024_1 Q6) - 정규형 테이블 변환
  const ch187 = data.chapters.find(c => c.id === 187);
  ch187.questions[0].question = '아래 표에서 나타나고 있는 정규형을 작성하시오.';
  ch187.questions[0].tables = [{
    headers: ['고객아이디', '강좌명', '강사번호'],
    rows: [
      ['apple', '영어회화', 'P001'],
      ['banana', '기초토익', 'P002'],
      ['carrot', '영어회화', 'P001'],
      ['carrot', '기초토익', 'P004'],
      ['orange', '영어회화', 'P003'],
      ['orange', '기초토익', 'P004'],
    ]
  }];
  console.log('✓ id:187 table added');

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log('Done');
}

main().catch(console.error);
