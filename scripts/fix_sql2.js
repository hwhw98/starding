const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

function fix(id, newQ) {
  const ch = data.chapters.find(c => c.id === id);
  if (ch) { ch.questions[0].question = newQ; console.log('✓ id:' + id, ch.title); }
}

fix(123, '다음 SQL 결과에 알맞는 쿼리를 작성하시오.\n[성적 테이블]\nSELECT 번호, 이름, 점수 FROM 성적 ( 1 ) BY ( 2 ) ( 3 )');
fix(127, 'H회사의 전체 제품 단가의 합 보다 단가가 큰 제품 출력을 하고자 한다. 괄호안에 들어갈 알맞는 용어를 작성하시오.\n[제품테이블]\nSELECT 제조사, 제품명, 단가\nFROM 제품\nWHERE (      )');
fix(128, '다음 SQL 결과에 알맞는 답을 작성하시오.\n[TABLE]\nSELECT count(col2)\nFROM TABLE\nWHERE col1 in(2,3) or col2 in(3,5);');

fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
console.log('Done');
