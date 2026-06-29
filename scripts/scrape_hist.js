const fs = require('fs');
const cheerio = require('cheerio');

const EXAMS = [
  '2020년+1회', '2020년+2회', '2020년+3회', '2020년+4회',
  '2021년+1회', '2021년+2회', '2021년+3회',
  '2022년+1회',
  '2022년+2회/흙기사', '2022년+3회/흙기사',
  '2023년+1회/오소프트0506', '2023년+2회/오소프트0506', '2023년+3회/오소프트0506',
  '2024년+1회/참다행이야123', '2024년+2회/상두', '2024년+3회/상두',
  '2025년+1회/푸른진격', '2025년+2회/둥둥',
  '3+2025년/전시험',
];

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function fetchPage(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (e) {
      if (attempt < 2) { await sleep(2000); continue; }
      throw e;
    }
  }
}

function detectLanguage(title, code) {
  if (/파이썬|Python/i.test(title)) return 'python';
  if (/자바|Java/i.test(title)) return 'java';
  const all = title + '\n' + code;
  if (/\bdef\s+\w+\s*\(|print\s*\((?!f)/.test(all)) return 'python';
  if (/public\s+(class|static)|System\.out|String\s*\[/.test(all)) return 'java';
  return 'c';
}

function isActualCode(code) {
  if (!code || code.length < 20) return false;
  return /\b(int|void|char|float|double|class|def|public|private|import|#include|printf|print|return|for|while|if)\b/.test(code);
}

function extractQuestion(html) {
  const $ = cheerio.load(html);

  // Question text from <h5> starting with number
  let questionTitle = '';
  $('h5').each((_, el) => {
    const text = $(el).text().trim();
    if (/^\d+\./.test(text) && !questionTitle) {
      questionTitle = text.replace(/^\d+\.\s*/, '').trim();
    }
  });

  // Code from first <pre>
  let code = '';
  $('pre').first().each((_, el) => {
    code = $(el).text().trim();
  });

  // Answer from div.answer
  let answer = '';
  $('div.answer').each((_, el) => {
    const fullText = $(el).text().trim();
    // Remove UI strings
    const cleaned = fullText
      .replace(/클릭하면 정답이 보입니다\.?\s*/g, '')
      .replace(/정답 확인\s*/g, '')
      .replace(/맞췄어요\s*O\s*/g, '')
      .replace(/틀렸어요\s*X\s*/g, '')
      .replace(/채점하기\s*/g, '')
      .trim();
    if (cleaned && !answer) answer = cleaned;
  });

  // Images
  const images = [];
  $('h5').each((_, h5) => {
    const text = $(h5).text().trim();
    if (/^\d+\./.test(text)) {
      // Check siblings for images
      $(h5).nextAll('img, p img, div img').each((_, img) => {
        const src = $(img).attr('src');
        if (src && !src.includes('logo')) images.push(src);
      });
    }
  });
  // Also check pre siblings
  $('pre').first().nextAll('img').each((_, img) => {
    const src = $(img).attr('src');
    if (src && !src.includes('logo') && !images.includes(src)) images.push(src);
  });

  const hasRealCode = isActualCode(code);
  const isCoding = hasRealCode &&
    (/출력|결과|작성|빈\s*칸|괄호|실행/.test(questionTitle) || code.length > 50);

  return { questionTitle, code, answer, images, isCoding };
}

async function getExamQuestionIds(examName) {
  const url = encodeURI(`https://newbt.kr/시험/정보처리기사 실기/${examName}`);
  const html = await fetchPage(url);
  const $ = cheerio.load(html);

  const ids = [];
  const seen = new Set();
  $('a[href*="/문제/"]').each((_, el) => {
    const href = $(el).attr('href');
    const match = href.match(/\/문제\/(\d+)/);
    if (match && !seen.has(match[1])) {
      seen.add(match[1]);
      ids.push(match[1]);
    }
  });
  return ids;
}

async function main() {
  console.log('=== 정보처리기사 실기 코딩문제 스크래퍼 ===\n');

  const results = [];
  let globalId = 1;

  for (const exam of EXAMS) {
    const base = exam.split('/')[0];
    const examKey = base.replace(/년\+/, '_').replace('회', '');
    const isSpecial = exam.startsWith('3+');
    const finalExamKey = isSpecial ? '2025_3' : examKey;
    console.log(`\n[${finalExamKey}] 문제 ID 수집 중...`);

    let questionIds;
    try {
      questionIds = await getExamQuestionIds(exam);
      console.log(`  ${questionIds.length}개 문제 발견`);
    } catch (e) {
      console.error(`  실패: ${e.message}`);
      continue;
    }
    await sleep(500);

    for (let i = 0; i < questionIds.length; i++) {
      const qId = questionIds[i];
      const qNum = i + 1;

      try {
        const html = await fetchPage(`https://newbt.kr/문제/${qId}`);
        const data = extractQuestion(html);

        if (data.isCoding) {
          const lang = detectLanguage(data.questionTitle, data.code);
          const fullQuestion = data.code
            ? data.questionTitle + '\n' + data.code
            : data.questionTitle;

          results.push({
            id: globalId++,
            title: `${finalExamKey.replace('_', '년 ')}회 Q${qNum}`,
            exam: finalExamKey,
            language: lang,
            questions: [{
              id: 1,
              question: fullQuestion,
              answer: data.answer,
              hint: '',
              ...(data.images.length > 0 ? { image: data.images[0] } : {})
            }]
          });
          console.log(`  Q${qNum} ✓ ${lang} "${data.questionTitle.substring(0, 40)}..." → ${data.answer.substring(0, 20)}`);
        } else {
          console.log(`  Q${qNum} - 이론문제 skip`);
        }

        await sleep(300);
      } catch (e) {
        console.error(`  Q${qNum} 에러: ${e.message}`);
      }
    }
  }

  const output = { chapters: results };
  const outPath = './src/data/histCodingQuiz_new.json';
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`\n=== 완료! ${results.length}개 코딩문제 → ${outPath} ===`);
}

main().catch(console.error);
