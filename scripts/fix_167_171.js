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
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  // Get 2023_2 newbt IDs
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2023년+2회/오소프트0506'));
  const $e = cheerio.load(examHtml);
  const ids = []; const seen = new Set();
  $e('a[href*="/문제/"]').each((_, el) => {
    const m = $e(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); ids.push(m[1]); }
  });

  // Fix Q167 (2023_2 Q10) - missing brackets
  const q10Html = await fetchPage('https://newbt.kr/문제/' + ids[9]);
  const $10 = cheerio.load(q10Html);
  let q10Title = '';
  $10('h5').each((_, el) => { const t = $10(el).text().trim(); if (/^\d+\./.test(t) && !q10Title) q10Title = t.replace(/^\d+\.\s*/, ''); });
  const q10Code = $10('pre').first().text().trim();

  const ch167 = theoryData.chapters.find(c => c.id === 167);
  let q10Full = q10Title;
  if (q10Code.length > 10) q10Full += '\n' + q10Code;

  // Check for image
  let q10Img = null;
  $10('img').each((_, el) => {
    const src = $10(el).attr('src') || '';
    if (!q10Img && src.length > 50 && !src.includes('logo') && !src.includes('icon')) q10Img = src;
  });
  if (q10Img) {
    const fp = './public/images/theoryQuiz/2023_2_q10.png';
    if (await downloadImage(q10Img, fp)) {
      ch167.questions[0].image = '/images/theoryQuiz/2023_2_q10.png';
      console.log('  Q10: image downloaded');
    }
  }
  ch167.questions[0].question = q10Full;
  console.log('✓ Q167 fixed:', q10Full.substring(0, 80));

  // Fix Q171 (2023_2 Q14) - coding question, move to coding + get image
  const q14Html = await fetchPage('https://newbt.kr/문제/' + ids[13]);
  const $14 = cheerio.load(q14Html);
  let q14Title = '';
  $14('h5').each((_, el) => { const t = $14(el).text().trim(); if (/^\d+\./.test(t) && !q14Title) q14Title = t.replace(/^\d+\.\s*/, ''); });
  const q14Code = $14('pre').first().text().trim();
  let q14Answer = '';
  $14('div.answer').each((_, el) => {
    const t = $14(el).text().trim()
      .replace(/클릭하면 정답이 보입니다\.?\s*/g,'')
      .replace(/정답 확인\s*/g,'')
      .replace(/맞췄어요\s*O\s*/g,'')
      .replace(/틀렸어요\s*X\s*/g,'')
      .replace(/채점하기\s*/g,'').trim();
    if (t && !q14Answer) q14Answer = t;
  });

  let q14Img = null;
  $14('img').each((_, el) => {
    const src = $14(el).attr('src') || '';
    if (!q14Img && src.length > 50 && !src.includes('logo') && !src.includes('icon')) q14Img = src;
  });

  const ch171 = theoryData.chapters.find(c => c.id === 171);

  // Move to coding
  let maxId = Math.max(...codingData.chapters.map(c => c.id));
  const codingEntry = {
    id: ++maxId,
    title: ch171.title,
    exam: '2023_2',
    language: 'java',
    questions: [{
      id: 1,
      question: q14Code.length > 20 ? q14Title + '\n' + q14Code : q14Title,
      answer: q14Answer || ch171.questions[0].answer,
      hint: ''
    }]
  };

  if (q14Img) {
    const fp = './public/images/hist/2023_2_q14.png';
    if (await downloadImage(q14Img, fp)) {
      codingEntry.questions[0].image = '/images/hist/2023_2_q14.png';
      console.log('  Q14: image downloaded');
    }
  }

  codingData.chapters.push(codingEntry);
  theoryData.chapters = theoryData.chapters.filter(c => c.id !== 171);
  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

  console.log('✓ Q171 moved to coding');

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\nDone! theory: ${theoryData.chapters.length}, coding: ${codingData.chapters.length}`);
}

main().catch(console.error);
