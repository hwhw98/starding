const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');
const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  return await res.text();
}

async function downloadImage(src, filepath) {
  if (src.startsWith('data:')) {
    const raw = src.replace(/data:image\/\w+;base64,/, '');
    fs.writeFileSync(filepath, Buffer.from(raw, 'base64'));
    return true;
  }
  const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
  const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) return false;
  fs.writeFileSync(filepath, Buffer.from(await res.arrayBuffer()));
  return true;
}

const imgDir = './public/images/theoryQuiz';

async function getImage(newbtId, filename) {
  const html = await fetchPage(`https://newbt.kr/문제/${newbtId}`);
  const $ = cheerio.load(html);
  let found = false;
  $('img').each((_, el) => {
    const src = $(el).attr('src') || '';
    if (found || src.includes('logo') || src.includes('icon') || src.length < 50) return;
    const filepath = path.join(imgDir, filename);
    if (downloadImage(src, filepath)) {
      console.log('  ✓ image:', filename);
      found = true;
    }
  });
  return found;
}

async function main() {
  const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

  // Q152: E-R diagram - needs image, fix question text
  const ch152 = data.chapters.find(c => c.id === 152);
  ch152.questions[0].question = '다음은 E-R다이어그램의 표기 방법이다. 각 칸에 들어갈 알맞은 답을 골라 쓰시오.\n[보기] 다중값 속성, 약한 개체 타입, 키 속성, 개체 타입, 속성, 관계 타입, 약한 관계 타입';
  await getImage('27217', '2022_3_q18.png');
  ch152.questions[0].image = '/images/theoryQuiz/2022_3_q18.png';
  console.log('✓ id:152 fixed');

  // Q157: missing beginning + needs image
  const ch157 = data.chapters.find(c => c.id === 157);
  ch157.questions[0].question = '다음 보기를 참고하여 아래 설명에 대한 (1) ~ (3)의 알맞는 답을 작성하시오.\n[보기] 트로이 목마, 웜, 바이러스';
  await getImage('48401', '2023_1_q8.png');
  ch157.questions[0].image = '/images/theoryQuiz/2023_1_q8.png';
  console.log('✓ id:157 fixed');

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
  console.log('Done');
}

main().catch(console.error);
