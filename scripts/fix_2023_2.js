const fs = require('fs');
const cheerio = require('cheerio');
const path = require('path');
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

async function downloadImage(src, filepath) {
  if (src.startsWith('data:')) {
    fs.writeFileSync(filepath, Buffer.from(src.replace(/data:image\/\w+;base64,/, ''), 'base64'));
    return true;
  }
  try {
    const fullUrl = src.startsWith('http') ? src : 'https://newbt.kr' + src;
    const res = await fetch(fullUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return false;
    fs.writeFileSync(filepath, Buffer.from(await res.arrayBuffer()));
    return true;
  } catch { return false; }
}

const imgDir = './public/images/theoryQuiz';

async function main() {
  const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));
  const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));

  // Get 2023_2 question IDs
  console.log('Fetching 2023_2 exam page...');
  const examHtml = await fetchPage(encodeURI('https://newbt.kr/시험/정보처리기사 실기/2023년+2회/오소프트0506'));
  const $e = cheerio.load(examHtml);
  const newbtIds = []; const seen = new Set();
  $e('a[href*="/문제/"]').each((_, el) => {
    const m = $e(el).attr('href').match(/\/문제\/(\d+)/);
    if (m && !seen.has(m[1])) { seen.add(m[1]); newbtIds.push(m[1]); }
  });
  console.log(`  ${newbtIds.length} questions\n`);
  await sleep(500);

  // Process each 2023_2 theory question
  const toMove = []; // coding questions to move
  const theoryChapters = theoryData.chapters.filter(c => c.exam === '2023_2');

  for (const ch of theoryChapters) {
    const m = ch.title.match(/Q(\d+)/);
    if (!m) continue;
    const qNum = parseInt(m[1]);
    const newbtId = newbtIds[qNum - 1];
    if (!newbtId) { console.log(`  id:${ch.id} Q${qNum} - no URL`); continue; }

    const html = await fetchPage(`https://newbt.kr/문제/${newbtId}`);
    const $ = cheerio.load(html);

    let title = '';
    $('h5').each((_, el) => {
      const t = $(el).text().trim();
      if (/^\d+\./.test(t) && !title) title = t.replace(/^\d+\.\s*/, '');
    });
    const code = $('pre').first().text().trim();
    let answer = '';
    $('div.answer').each((_, el) => {
      const t = $(el).text().trim()
        .replace(/클릭하면 정답이 보입니다\.?\s*/g,'')
        .replace(/정답 확인\s*/g,'')
        .replace(/맞췄어요\s*O\s*/g,'')
        .replace(/틀렸어요\s*X\s*/g,'')
        .replace(/채점하기\s*/g,'').trim();
      if (t && !answer) answer = t;
    });

    // Check if coding
    const hasCode = code.length > 20 && /\b(int|void|char|class|def|public|printf|print|return|for|while|if)\b/.test(code);
    const isCoding = hasCode && (/출력|결과|작성/.test(title) || code.length > 50);

    // Images
    const images = [];
    $('img').each((_, el) => {
      const src = $(el).attr('src') || '';
      if (src.includes('logo') || src.includes('icon') || src.length < 50) return;
      images.push(src);
    });

    // Tables
    const tables = [];
    $('table').each((_, tbl) => {
      const cls = $(tbl).attr('class') || '';
      if (cls.includes('checkOX') || cls.includes('nav')) return;
      const headers = [], rows = [];
      $(tbl).find('tr').first().find('th, td').each((_, c) => headers.push($(c).text().trim()));
      $(tbl).find('tr').slice(1).each((_, tr) => {
        const row = [];
        $(tr).find('td, th').each((_, td) => row.push($(td).text().trim()));
        if (row.length > 0) rows.push(row);
      });
      if ((headers.length > 0 || rows.length > 0) &&
          !headers.some(h => h.includes('맞췄어요')) &&
          headers.join('|') !== '문제|정답|시간') {
        tables.push({ headers, rows });
      }
    });

    if (isCoding) {
      toMove.push({ ch, title, code, answer, images, qNum });
      let lang = 'c';
      if (/파이썬|Python|def\s+\w/i.test(title + code)) lang = 'python';
      else if (/자바|Java|public\s+(class|static)|System\.out/i.test(title + code)) lang = 'java';
      console.log(`  id:${ch.id} Q${qNum} → CODING (${lang})`);
    } else {
      let fullQ = title;
      if (code && code.length > 10) fullQ += '\n' + code;
      // Remove table data from text
      if (tables.length > 0) {
        const allH = tables.flatMap(t => t.headers);
        for (const h of allH) {
          if (h && h.length > 1 && fullQ.includes(h)) {
            const idx = fullQ.indexOf(h);
            let start = idx;
            while (start > 0 && fullQ[start-1] !== '\n') start--;
            const candidate = fullQ.substring(0, start).trim();
            if (candidate.length > 15) { fullQ = candidate; break; }
          }
        }
      }

      ch.questions[0].question = fullQ;
      if (answer) ch.questions[0].answer = answer;
      if (tables.length > 0) ch.questions[0].tables = tables;

      if (images.length > 0) {
        const ext = images[0].includes('png') || images[0].startsWith('data:image/png') ? 'png' : 'jpg';
        const filename = `2023_2_q${qNum}.${ext}`;
        if (await downloadImage(images[0], path.join(imgDir, filename))) {
          ch.questions[0].image = `/images/theoryQuiz/${filename}`;
        }
      }

      console.log(`  ✓ id:${ch.id} Q${qNum} theory (${fullQ.length}ch)`);
    }
    await sleep(300);
  }

  // Move coding questions
  let maxId = Math.max(...codingData.chapters.map(c => c.id));
  const moveIds = toMove.map(t => t.ch.id);

  for (const t of toMove) {
    let lang = 'c';
    if (/파이썬|Python|def\s+\w/i.test(t.title + t.code)) lang = 'python';
    else if (/자바|Java|public\s+(class|static)|System\.out/i.test(t.title + t.code)) lang = 'java';

    const entry = {
      id: ++maxId, title: t.ch.title, exam: '2023_2', language: lang,
      questions: [{ id: 1, question: t.title + '\n' + t.code, answer: t.answer, hint: '' }]
    };

    if (t.images.length > 0 && !t.code) {
      const ext = t.images[0].includes('png') ? 'png' : 'jpg';
      const filename = `2023_2_q${t.qNum}.${ext}`;
      if (await downloadImage(t.images[0], path.join('./public/images/hist', filename))) {
        entry.questions[0].image = `/images/hist/${filename}`;
      }
    }

    codingData.chapters.push(entry);
  }

  theoryData.chapters = theoryData.chapters.filter(c => !moveIds.includes(c.id));
  theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

  fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
  fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
  console.log(`\nDone! moved ${toMove.length} to coding. theory: ${theoryData.chapters.length}, coding: ${codingData.chapters.length}`);
}

main().catch(console.error);
