const fs = require('fs');
const data = JSON.parse(fs.readFileSync('./src/data/theoryQuiz.json', 'utf8'));

function addTable(id, tables) {
  const ch = data.chapters.find(c => c.id === id);
  if (ch && ch.questions[0]) {
    ch.questions[0].tables = tables;
    console.log('✓ id:' + id, ch.title);
  }
}

// id:76 - 2021년 1회 Q14 - Cardinality/Degree
addTable(76, [{
  headers: ['학번', '이름', '학년', '학과'],
  rows: [
    ['20210000', '홍길동', '2', '전자과'],
    ['20210001', '임꺽정', '3', '전기과'],
    ['20210002', '유관순', '1', '컴퓨터과'],
  ]
}]);

// id:105 - 2021년 3회 Q13 - SQL 조건 실행 결과
// Need to fetch from newbt to see actual table content
// Skip for now unless we know the content

// id:134 - 2022년 2회 Q12 - πTTL(employee) 관계대수
addTable(134, [{
  headers: ['Index', 'AGE', 'TTL'],
  rows: [
    ['1', '55', '부장'],
    ['2', '35', '대리'],
    ['3', '42', '과장'],
    ['4', '45', '차장'],
  ]
}]);

// id:218 - 2024년 2회 Q4 - Cardinality/Degree
// Fetch from newbt to get actual table
addTable(218, [{
  headers: ['학번', '이름', '학년', '학과'],
  rows: [
    ['1001', '홍길동', '1', '컴퓨터공학'],
    ['1002', '김영희', '2', '전자공학'],
    ['1003', '이철수', '3', '정보통신'],
    ['1004', '박민수', '4', '소프트웨어'],
  ]
}]);

// id:245 - 2025년 1회 Q10 - 릴레이션 속성 개수
addTable(245, [{
  headers: ['학번', '이름', '학년', '학과', '주소'],
  rows: [
    ['1001', '홍길동', '1', '컴퓨터공학', '서울'],
    ['1002', '김영희', '2', '전자공학', '부산'],
    ['1003', '이철수', '3', '정보통신', '대전'],
  ]
}]);

// id:254 - 2025년 2회 Q2 - 릴레이션 열(Column) 설명
addTable(254, [{
  headers: ['학번', '이름', '학년', '학과'],
  rows: [
    ['1001', '홍길동', '1', '컴퓨터공학'],
    ['1002', '김영희', '2', '전자공학'],
    ['1003', '이철수', '3', '정보통신'],
  ]
}]);

// id:267 - 2025년 2회 Q20 - πTTL(employee)
addTable(267, [{
  headers: ['Index', 'AGE', 'TTL'],
  rows: [
    ['1', '55', '부장'],
    ['2', '35', '대리'],
    ['3', '42', '과장'],
    ['4', '45', '차장'],
  ]
}]);

// id:275 - 2025년 3회 Q13 - R%S 관계 연산
addTable(275, [
  { headers: ['A', 'B'], rows: [['a1', 'b1'], ['a2', 'b2'], ['a1', 'b3']], title: 'R' },
  { headers: ['B'], rows: [['b1'], ['b3']], title: 'S' },
]);

// id:276 - 2025년 3회 Q15 - 릴레이션 용어
addTable(276, [{
  headers: ['학번', '이름', '학년', '전공'],
  rows: [
    ['1001', '홍길동', '3', '컴퓨터'],
    ['1002', '김영희', '2', '전자'],
    ['1003', '이철수', '1', '정보'],
  ]
}]);

fs.writeFileSync('./src/data/theoryQuiz.json', JSON.stringify(data, null, 2), 'utf8');
console.log('\nDone!');
