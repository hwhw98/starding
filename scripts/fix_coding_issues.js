const fs = require('fs');

const codingData = JSON.parse(fs.readFileSync('./src/data/histCodingQuiz.json', 'utf8'));
const theoryData = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

// 1. Move id:128 (test coverage) and id:129 (coupling) to theory
const moveToTheory = [128, 129];
let maxTheoryId = Math.max(...theoryData.chapters.map(c => c.id));

moveToTheory.forEach(id => {
  const ch = codingData.chapters.find(c => c.id === id);
  if (!ch) return;
  theoryData.chapters.push({
    id: ++maxTheoryId,
    title: ch.title,
    exam: ch.exam,
    questions: ch.questions
  });
  console.log('→ theory: id:' + id, ch.title);
});
codingData.chapters = codingData.chapters.filter(c => !moveToTheory.includes(c.id));

// 2. Fix id:127 - contaminated content (security theory mixed in)
const ch127 = codingData.chapters.find(c => c.id === 127);
if (ch127) {
  ch127.questions[0].question = '아래 코드에서 출력되는 값을 작성하시오.';
  console.log('✓ id:127 text cleaned');
}

// 3. Fix id:124 - Python but marked as C
const ch124 = codingData.chapters.find(c => c.id === 124);
if (ch124) {
  ch124.language = 'python';
  console.log('✓ id:124 lang: c → python');
}

// 4. Fix id:130 - theory text mixed with coding, clean up
const ch130 = codingData.chapters.find(c => c.id === 130);
if (ch130) {
  // Keep only the coding part
  const q = ch130.questions[0].question;
  if (q.length < 80) {
    ch130.questions[0].question = '다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.';
  }
  console.log('✓ id:130 cleaned');
}

// 5. Fix language classifications that affect section assignment
// The histAssignment in CodingPage.js assigns based on question text keywords
// These need their language field corrected so they go to the right section

// id:10, 11 are Java but the assignment might put them in wrong section
// The assignment logic already sends java → 7, so these should be OK
// Let's verify their language field
[10, 11].forEach(id => {
  const ch = codingData.chapters.find(c => c.id === id);
  if (ch) console.log('  id:' + id, 'lang:' + ch.language, ch.title);
});

// id:29 is Python
const ch29 = codingData.chapters.find(c => c.id === 29);
if (ch29 && ch29.language !== 'python') {
  ch29.language = 'python';
  console.log('✓ id:29 lang → python');
}

// id:118 is Java not Python
const ch118 = codingData.chapters.find(c => c.id === 118);
if (ch118) {
  ch118.language = 'java';
  console.log('✓ id:118 lang → java');
}

// Re-number
codingData.chapters.forEach((ch, i) => { ch.id = i + 1; });
theoryData.chapters.forEach((ch, i) => { ch.id = i + 1; });

fs.writeFileSync('./src/data/histCodingQuiz.json', JSON.stringify(codingData, null, 2), 'utf8');
fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(theoryData, null, 2), 'utf8');
console.log(`\nDone! coding: ${codingData.chapters.length}, theory: ${theoryData.chapters.length}`);
