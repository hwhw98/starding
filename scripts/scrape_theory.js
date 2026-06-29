const fs = require('fs');
const cheerio = require('cheerio');

const EXAMS = [
  '2020년+1회', '2020년+2회', '2020년+3회', '2020년+4회',
  '2021년+1회', '2021년+2회', '2021년+3회',
  '2022년+1회',
  '2022년+2회/흙기사', '2022년+3회/흙기사',
  '2023년+1회/오소프트0506', '2023년+2회/오소프트0506', '2023년+3회/오소프트0506',
  '2024년+1회/참다행이야123', '2024년+2회/둥둥', '2024년+3회/상두',
  '2025년+1회/푸른진격', '2025년+2회/푸른진격',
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

function isActualCode(code) {
  if (!code || code.length < 20) return false;
  return /\b(int|void|char|float|double|class|def|public|private|import|#include|printf|print|return|for|while|if)\b/.test(code);
}

function extractQuestion(html) {
  const $ = cheerio.load(html);

  let questionTitle = '';
  $('h5').each((_, el) => {
    const text = $(el).text().trim();
    if (/^\d+\./.test(text) && !questionTitle) {
      questionTitle = text.replace(/^\d+\.\s*/, '').trim();
    }
  });

  let code = '';
  $('pre').first().each((_, el) => {
    code = $(el).text().trim();
  });

  let answer = '';
  $('div.answer').each((_, el) => {
    const fullText = $(el).text().trim();
    const cleaned = fullText
      .replace(/클릭하면 정답이 보입니다\.?\s*/g, '')
      .replace(/정답 확인\s*/g, '')
      .replace(/맞췄어요\s*O\s*/g, '')
      .replace(/틀렸어요\s*X\s*/g, '')
      .replace(/채점하기\s*/g, '')
      .trim();
    if (cleaned && !answer) answer = cleaned;
  });

  const hasRealCode = isActualCode(code);
  const isCoding = hasRealCode &&
    (/출력|결과|작성|빈\s*칸|괄호|실행/.test(questionTitle) || code.length > 50);

  // For theory: include the full question text (title + any pre content if not code)
  let fullQuestion = questionTitle;
  if (code && !hasRealCode) {
    fullQuestion = questionTitle + '\n' + code;
  }

  return { questionTitle, fullQuestion, code, answer, isCoding };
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
  console.log('=== 정보처리기사 실기 이론문제 스크래퍼 ===\n');

  const results = [];
  let globalId = 1;

  for (const exam of EXAMS) {
    const base = exam.split('/')[0];
    const examKey = exam.startsWith('3+') ? '2025_3' : base.replace(/년\+/, '_').replace('회', '');
    console.log(`\n[${examKey}] 문제 ID 수집 중...`);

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

        if (!data.isCoding) {
          results.push({
            id: globalId++,
            title: `${examKey.replace('_', '년 ')}회 Q${qNum}`,
            exam: examKey,
            questions: [{
              id: 1,
              question: data.fullQuestion,
              answer: data.answer,
              hint: ''
            }]
          });
          console.log(`  Q${qNum} ✓ "${data.questionTitle.substring(0, 45)}..." → ${data.answer.substring(0, 25)}`);
        } else {
          console.log(`  Q${qNum} - 코딩문제 skip`);
        }

        await sleep(300);
      } catch (e) {
        console.error(`  Q${qNum} 에러: ${e.message}`);
      }
    }
  }

  // Remove duplicates (2025_1 has 40 entries, half are duplicates)
  const seen = new Map();
  const deduped = results.filter(ch => {
    const key = ch.exam + ':' + ch.questions[0]?.question?.substring(0, 80);
    if (seen.has(key)) return false;
    seen.set(key, true);
    return true;
  });
  deduped.forEach((ch, i) => { ch.id = i + 1; });

  const output = { chapters: deduped };
  const outPath = './src/data/theoryQuiz_new.json';
  fs.writeFileSync(outPath, JSON.stringify(output, null, 2), 'utf8');
  console.log(`\n=== 완료! ${deduped.length}개 이론문제 → ${outPath} ===`);
}

main().catch(console.error);
