const fs = require('fs');
const theoryData = require('../src/data/theory.json');
const quizData = require('../src/data/theoryQuiz.json');

// Category keywords for auto-classification
const categoryRules = [
  { id: 'sw-eng', keywords: ['소프트웨어', '생명 주기', '방법론', 'SDLC', '형상', '모듈', '결합도', '응집도', '팬인', '팬아웃', '패키징', '릴리즈', 'DRM', '개발 환경', '재사용', '공통 모듈', 'CASE', '프레임워크', '비용 산정', 'LoC', 'COCOMO'] },
  { id: 'design', keywords: ['디자인 패턴', '패턴', 'UML', '다이어그램', '유스케이스', '시퀀스', '클래스 다이어그램', 'UI', '사용자 인터페이스', '와이어프레임', '럼바우', '모델링', '요구사항', '아키텍처', 'E-R', 'MVC'] },
  { id: 'db', keywords: ['데이터베이스', 'SQL', 'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'ALTER', 'DROP', '정규화', '트랜잭션', '인덱스', '뷰', '관계 대수', '릴레이션', '스키마', '이상', '함수 종속', '무결성', '데이터 모델', '빅데이터', '데이터 마이닝', 'JOIN', 'GROUP BY', 'HAVING', 'DCL', 'DDL', 'DML', '커서', '트리거', '절차형', '병행 제어'] },
  { id: 'network', keywords: ['네트워크', 'OSI', 'TCP', 'UDP', 'IP', 'HTTP', '프로토콜', '라우터', '라우팅', '서브넷', 'DNS', 'DHCP', 'ARP', 'ICMP', 'NAT', 'VPN', '클라우드', 'IoT', '인터페이스', 'SOAP', 'WSDL', 'UDDI', 'XML', 'JSON', 'REST', 'AJAX', 'EAI', 'ESB', '연계', '미들웨어'] },
  { id: 'security', keywords: ['보안', '암호', '해시', 'DES', 'AES', 'RSA', 'MD5', 'SHA', '공격', 'DoS', 'DDoS', 'XSS', 'SQL 삽입', '인젝션', '방화벽', 'IDS', 'IPS', 'SSL', 'TLS', 'IPSec', '인증', '접근 통제', 'Secure', '취약점', '침해', '악성코드', '랜섬웨어', '스니핑', '스푸핑', '피싱', '키 관리'] },
  { id: 'test', keywords: ['테스트', '테스팅', '커버리지', '블랙박스', '화이트박스', '단위 테스트', '통합 테스트', '인수 테스트', '회귀 테스트', '살충제', '결함', '테스트 케이스', '테스트 오라클', '성능 테스트', '알파', '베타', '경계값', '동치', '스텁', '드라이버'] },
  { id: 'os', keywords: ['운영체제', '프로세스', '스레드', '스케줄링', 'FIFO', 'SJF', 'RR', 'HRN', '교착', '세마포어', '페이징', '세그먼테이션', '가상 기억장치', '리눅스', '유닉스', '안드로이드', 'iOS', '셸', '커널'] },
  { id: 'lang', keywords: ['프로그래밍 언어', '객체지향', '클래스', '상속', '캡슐화', '다형성', '오버라이딩', '오버로딩', '추상', '인터페이스', '라이브러리', '컴파일러', '인터프리터', '스크립트', '절차형', '함수형'] },
  { id: 'ui', keywords: ['UI', 'UX', '사용성', '접근성', '인터랙션', '피드백', 'GUI'] },
];

function classifyQuestion(q) {
  const text = (q.question + ' ' + q.answer).toLowerCase();
  let bestCat = 'sw-eng';
  let bestScore = 0;
  for (const rule of categoryRules) {
    let score = 0;
    for (const kw of rule.keywords) {
      if (text.includes(kw.toLowerCase())) score += kw.length;
    }
    if (score > bestScore) { bestScore = score; bestCat = rule.id; }
  }
  return bestCat;
}

// Build new quizCategoryMap
const newMap = {};
quizData.chapters.forEach(ch => {
  const q = ch.questions[0];
  if (q) newMap[ch.id] = classifyQuestion(q);
});

// Format as JS object
const lines = [];
const entries = Object.entries(newMap);
for (let i = 0; i < entries.length; i += 10) {
  const chunk = entries.slice(i, i + 10).map(([k, v]) => `${k}:"${v}"`).join(', ');
  lines.push('  ' + chunk + ',');
}
const mapStr = '{\n' + lines.join('\n') + '\n}';

console.log('=== quizCategoryMap ===');
console.log(mapStr);

// Count per category
const catCounts = {};
Object.values(newMap).forEach(c => { catCounts[c] = (catCounts[c] || 0) + 1; });
console.log('\n=== Category distribution ===');
Object.entries(catCounts).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => {
  console.log(`  ${k}: ${v}문제`);
});
console.log('  total:', Object.values(catCounts).reduce((a, b) => a + b, 0));

// Write the map to a temp file for copy-paste
fs.writeFileSync('./scripts/quizCategoryMap_new.txt', mapStr, 'utf8');
console.log('\nSaved to scripts/quizCategoryMap_new.txt');
