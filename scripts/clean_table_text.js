const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

function fix(id, newQ) {
  const ch = data.chapters.find(c => c.id === id);
  if (ch) { ch.questions[0].question = newQ; console.log('✓ id:' + id, ch.title); }
}

fix(9, '아래는 데이터베이스 트랜잭션의 4가지 속성이다. (가) , (나)에 들어가 단어를 적으시오.');
fix(21, '다음과 같은 "학생"테이블을 대상으로, 3학년과 4학년의 학번과 이름을 출력하는 SQL문을 작성하시오. (단, in 구문을 반드시 사용할 것)');
fix(27, '다음 주어진 student 테이블의 name 속성에 idx_name를 인덱스 명으로 하는 인덱스를 생성하는 SQL문을 작성하시오.');
fix(40, '다음 조건을 만족하면서, 과목별 점수의 평균이 90이상인 과목이름, 최소점수, 최대점수를 구하는 SQL문을 작성하시오.\n- 대소문자를 구분하지 않는다.\n- WHERE 구분을 사용하지 않는다.\n- GROUP BY, HAVING구문을 반드시 사용한다.\n- 세미콜론(;)은 사용하지 않는다.');
fix(41, '학생 테이블에서 이름이 민수인 튜플을 삭제하는 SQL문을 작성하시오');
fix(61, '점수에 따른 성적 부여가 잘 되었는지 테스트하고자 한다. 아래에 알맞는 테스트 기법은 무엇인가?');
fix(62, '다음 조건을 만족하면서 학과별로 튜플 수가 얼마인지 구하는 SQL문을 작성하시오.\n- WHERE 구문을 사용하지 않는다.\n- GROUP BY 를 사용한다.\n- 별칭(AS)을 사용한다.\n- 집계 함수를 사용한다.');
fix(127, 'H회사의 전체 제품 단가의 합 보다 단가가 큰 제품 출력을 하고자 한다. 괄호안에 들어갈 알맞는 용어를 작성하시오.');
fix(139, '다음 관계 대수 항목에 대해 괄호안에 들어갈 기호를 쓰시오.');

fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
console.log('\nDone! 9개 정리');
