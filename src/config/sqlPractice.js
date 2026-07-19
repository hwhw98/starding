// SQL 개념정리 - 코딩 문제처럼 하나씩 따라 풀어보는 연습문제 (객관식, DB 무관 정적 콘텐츠)
// 실행 환경이 없어서 답은 전부 객관식으로 검증 가능하게 구성.
export const SQL_PRACTICE = [
  {
    id: 'select-where',
    title: 'SELECT · WHERE 기본',
    concept: 'SELECT 컬럼 FROM 테이블 WHERE 조건 — 조건을 만족하는 행만 걸러서 원하는 컬럼만 가져온다.',
    problems: [
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년', '학과'], rows: [
          [1, '김민수', 3, '컴퓨터공학'], [2, '이지은', 2, '전자공학'], [3, '박서준', 4, '컴퓨터공학'], [4, '최유리', 1, '산업공학'],
        ] }],
        query: "SELECT 이름 FROM 학생 WHERE 학년 = 3;",
        question: '실행 결과로 나오는 이름은?',
        options: ['김민수', '이지은', '박서준', '최유리'],
        answerIndex: 0,
        explanation: '학년이 3인 학생은 김민수(학번1)뿐.',
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년', '학과'], rows: [
          [1, '김민수', 3, '컴퓨터공학'], [2, '이지은', 2, '전자공학'], [3, '박서준', 4, '컴퓨터공학'], [4, '최유리', 1, '산업공학'],
        ] }],
        query: "SELECT COUNT(*) FROM 학생 WHERE 학과 = '컴퓨터공학';",
        question: '실행 결과(COUNT 값)는?',
        options: ['1', '2', '3', '4'],
        answerIndex: 1,
        explanation: "학과='컴퓨터공학'인 학생은 김민수, 박서준 2명.",
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년', '학과'], rows: [
          [1, '김민수', 3, '컴퓨터공학'], [2, '이지은', 2, '전자공학'], [3, '박서준', 4, '컴퓨터공학'], [4, '최유리', 1, '산업공학'],
        ] }],
        query: "SELECT 이름 FROM 학생 WHERE 학년 >= 3;",
        question: '실행 결과로 나오는 이름을 모두 고르면?',
        options: ['김민수, 박서준', '이지은, 최유리', '김민수만', '학생 4명 전체'],
        answerIndex: 0,
        explanation: '학년이 3 이상인 학생은 김민수(3), 박서준(4).',
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년', '학과'], rows: [
          [1, '김민수', 3, '컴퓨터공학'], [2, '이지은', 2, '전자공학'], [3, '박서준', 4, '컴퓨터공학'], [4, '최유리', 1, '산업공학'],
        ] }],
        query: "SELECT 이름 FROM 학생 WHERE 학과 <> '컴퓨터공학' AND 학년 < 3;",
        question: '실행 결과로 나오는 이름을 모두 고르면?',
        options: ['이지은', '최유리', '이지은, 최유리', '없음(결과 0행)'],
        answerIndex: 2,
        explanation: "학과가 컴퓨터공학이 아니면서 학년<3인 학생: 이지은(전자,2), 최유리(산업,1) 둘 다 해당.",
      },
    ],
  },
  {
    id: 'order-by',
    title: 'ORDER BY',
    concept: '기본은 ASC(오름차순), 내림차순은 DESC. 여러 컬럼을 나열하면 앞 컬럼이 먼저, 같은 값일 때만 뒤 컬럼으로 정렬. 숫자로 "ORDER BY 2"처럼 쓰면 SELECT 절의 몇 번째 컬럼인지를 뜻함.',
    problems: [
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년'], rows: [
          [1, '김민수', 3], [2, '이지은', 2], [3, '박서준', 4], [4, '최유리', 1],
        ] }],
        query: "SELECT 이름 FROM 학생 ORDER BY 학년 ASC;",
        question: '가장 먼저 출력되는 이름은?',
        options: ['김민수', '이지은', '박서준', '최유리'],
        answerIndex: 3,
        explanation: '학년 오름차순이면 학년이 가장 낮은 최유리(1)가 먼저 나온다.',
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '학년'], rows: [
          [1, '김민수', 3], [2, '이지은', 2], [3, '박서준', 4], [4, '최유리', 1],
        ] }],
        query: "SELECT 이름 FROM 학생 ORDER BY 학년 DESC;",
        question: '가장 먼저 출력되는 이름은?',
        options: ['김민수', '이지은', '박서준', '최유리'],
        answerIndex: 2,
        explanation: '내림차순이면 학년이 가장 높은 박서준(4)이 먼저 나온다.',
      },
      {
        tables: [{ name: '성적', columns: ['이름', '학년', '점수'], rows: [
          ['철수', 2, 80], ['영희', 2, 90], ['민수', 3, 80], ['지은', 1, 95],
        ] }],
        query: "SELECT 이름 FROM 성적 ORDER BY 학년 ASC, 점수 DESC;",
        question: '두 번째로 출력되는 이름은?',
        options: ['철수', '영희', '민수', '지은'],
        answerIndex: 1,
        explanation: '학년 오름차순으로 먼저 묶이고(1→2→3), 같은 학년 안에서는 점수 내림차순. 순서: 지은(학년1) → 영희(학년2, 90점) → 철수(학년2, 80점) → 민수(학년3). 두 번째는 영희.',
      },
      {
        tables: [{ name: '성적', columns: ['이름', '학년', '점수'], rows: [
          ['철수', 2, 80], ['영희', 2, 90], ['민수', 3, 80], ['지은', 1, 95],
        ] }],
        query: "SELECT 이름, 점수 FROM 성적 ORDER BY 2 DESC;",
        question: '가장 먼저 출력되는 이름은? (ORDER BY 2는 SELECT의 2번째 컬럼 기준)',
        options: ['철수', '영희', '민수', '지은'],
        answerIndex: 3,
        explanation: 'ORDER BY 2는 SELECT 절의 2번째 컬럼인 "점수" 기준 내림차순. 점수가 가장 높은 지은(95)이 먼저.',
      },
    ],
  },
  {
    id: 'like',
    title: 'LIKE와 와일드카드',
    concept: '%는 0개 이상의 아무 문자, _는 정확히 한 글자.',
    problems: [
      {
        tables: [{ name: '사원', columns: ['이름'], rows: [['smith'], ['allen'], ['scott'], ['jones'], ['martin']] }],
        query: "SELECT * FROM 사원 WHERE 이름 LIKE 's%';",
        question: '결과로 나오는 행은 몇 개?',
        options: ['1개', '2개', '3개', '4개'],
        answerIndex: 1,
        explanation: "s로 시작하는 이름: smith, scott → 2개.",
      },
      {
        tables: [{ name: '사원', columns: ['이름'], rows: [['smith'], ['allen'], ['scott'], ['jones'], ['martin']] }],
        query: "SELECT * FROM 사원 WHERE 이름 LIKE '%o%';",
        question: '결과로 나오는 행은 몇 개?',
        options: ['1개', '2개', '3개', '4개'],
        answerIndex: 1,
        explanation: "'o'가 들어간 이름: scott, jones → 2개.",
      },
      {
        tables: [{ name: '사원', columns: ['이름'], rows: [['smith'], ['allen'], ['scott'], ['jones'], ['martin']] }],
        query: "SELECT * FROM 사원 WHERE 이름 LIKE '_mith';",
        question: '결과로 나오는 행은 몇 개? (_는 정확히 한 글자)',
        options: ['0개', '1개', '2개', '3개'],
        answerIndex: 1,
        explanation: "'_mith'는 정확히 5글자이면서 뒤 4글자가 'mith'여야 함. smith(s+mith)만 해당 → 1개.",
      },
      {
        tables: [{ name: '사원', columns: ['이름'], rows: [['smith'], ['allen'], ['scott'], ['jones'], ['martin']] }],
        query: "SELECT * FROM 사원 WHERE 이름 NOT LIKE '%n%';",
        question: '결과로 나오는 행은 몇 개?',
        options: ['1개', '2개', '3개', '4개'],
        answerIndex: 1,
        explanation: "'n'이 들어간 이름(allen, jones, martin)을 제외 → smith, scott만 남아 2개.",
      },
    ],
  },
  {
    id: 'group-having',
    title: 'GROUP BY / HAVING',
    concept: 'GROUP BY로 그룹을 묶고, HAVING은 그룹화된 결과에 조건을 건다(그룹화 전 행 조건은 WHERE).',
    problems: [
      {
        tables: [{ name: '주문', columns: ['고객', '금액'], rows: [
          ['A', 100], ['A', 200], ['A', 50], ['B', 150], ['B', 150], ['C', 250],
        ] }],
        query: "SELECT 고객, COUNT(*) FROM 주문 GROUP BY 고객;",
        question: 'COUNT(*)가 가장 큰 고객은?',
        options: ['A', 'B', 'C', '모두 같음'],
        answerIndex: 0,
        explanation: 'A=3건, B=2건, C=1건 → A가 가장 많음.',
      },
      {
        tables: [{ name: '주문', columns: ['고객', '금액'], rows: [
          ['A', 100], ['A', 200], ['A', 50], ['B', 150], ['B', 150], ['C', 250],
        ] }],
        query: "SELECT 고객, SUM(금액) FROM 주문 GROUP BY 고객 HAVING SUM(금액) >= 300;",
        question: '결과에 포함되는 고객을 모두 고르면?',
        options: ['A만', 'A, B', 'A, B, C', 'B, C'],
        answerIndex: 1,
        explanation: '고객별 합계 — A=350, B=300, C=250. 300 이상인 A, B만 결과에 포함(경계값 300도 포함).',
      },
      {
        tables: [{ name: '주문', columns: ['고객', '금액'], rows: [
          ['A', 100], ['A', 200], ['A', 50], ['B', 150], ['B', 150], ['C', 250],
        ] }],
        query: "SELECT 고객, COUNT(*) FROM 주문 GROUP BY 고객 HAVING COUNT(*) > 2;",
        question: '결과에 포함되는 고객을 모두 고르면?',
        options: ['A', 'B', 'A, B', '없음'],
        answerIndex: 0,
        explanation: 'A=3건(>2 만족), B=2건(2는 2보다 크지 않아 제외), C=1건 → A만 포함.',
      },
      {
        tables: [{ name: '주문', columns: ['고객', '금액'], rows: [
          ['A', 100], ['A', 200], ['A', 50], ['B', 150], ['B', 150], ['C', 250],
        ] }],
        query: "SELECT COUNT(DISTINCT 고객) FROM 주문;",
        question: '실행 결과는?',
        options: ['1', '2', '3', '6'],
        answerIndex: 2,
        explanation: '서로 다른 고객은 A, B, C 3명 (전체 행 수는 6이지만 DISTINCT로 중복 제거).',
      },
    ],
  },
  {
    id: 'check',
    title: 'CHECK 제약조건',
    concept: '컬럼에 들어갈 수 있는 값의 조건을 지정. 조건을 만족하지 않으면 삽입·수정 자체가 거부된다.',
    problems: [
      {
        tables: [{ name: '학생 (CHECK: 나이 >= 0 AND 나이 <= 130)', columns: ['학번', '나이'], rows: [] }],
        query: '위 CHECK 제약조건이 걸린 학생 테이블에 아래 중 하나를 INSERT한다.',
        question: '다음 중 CHECK 위반으로 삽입이 거부되는 것은?',
        options: ['(1, 20)', '(2, 0)', '(3, -5)', '(4, 130)'],
        answerIndex: 2,
        explanation: '나이 -5는 "나이 >= 0" 조건을 위반해서 거부된다. 0과 130은 경계값이지만 조건을 만족한다.',
      },
      {
        tables: [{ name: '시험 (CHECK: 점수 BETWEEN 0 AND 100)', columns: ['학번', '점수'], rows: [] }],
        query: '위 CHECK 제약조건이 걸린 시험 테이블에 아래 중 하나를 INSERT한다.',
        question: '다음 중 CHECK 위반으로 삽입이 거부되는 것은?',
        options: ['점수 = 100', '점수 = 0', '점수 = 101', '점수 = 50'],
        answerIndex: 2,
        explanation: 'BETWEEN 0 AND 100은 0~100(포함)까지만 허용. 101은 범위를 벗어나 거부된다.',
      },
      {
        tables: [{ name: '창고 (CHECK: 재고 >= 0 AND 재고 <= 1000)', columns: ['상품코드', '재고'], rows: [] }],
        query: '위 CHECK 제약조건이 걸린 창고 테이블에 아래 중 하나를 INSERT한다.',
        question: '다음 중 CHECK 위반으로 삽입이 거부되는 것은?',
        options: ['재고 = 0', '재고 = 1000', '재고 = 1001', '재고 = 500'],
        answerIndex: 2,
        explanation: '재고는 0~1000까지만 허용되는데 1001은 상한을 초과해서 거부된다.',
      },
      {
        tables: [],
        query: 'CHECK 제약조건을 위반하는 값을 INSERT/UPDATE 하려고 하면?',
        question: '가장 알맞은 설명은?',
        options: ['경고만 뜨고 그대로 저장된다', '삽입·수정 자체가 거부된다', 'NULL로 자동 변환되어 저장된다', '아무 일도 일어나지 않는다(무시)'],
        answerIndex: 1,
        explanation: 'CHECK 제약조건을 위반하면 해당 삽입·수정 자체가 거부(에러)된다.',
      },
    ],
  },
  {
    id: 'self-join',
    title: '셀프 조인(Self Join)',
    concept: '같은 테이블을 별칭(alias) 두 개로 두고 자기 자신과 조인. 한 테이블 안에 계층 관계(상사-부하 등)가 들어있을 때 사용.',
    problems: [
      {
        tables: [{ name: '사원', columns: ['사번', '이름', '상사사번'], rows: [
          [1, '김부장', 'NULL'], [2, '이과장', 1], [3, '박대리', 1], [4, '최사원', 2],
        ] }],
        query: "SELECT A.이름 AS 사원, B.이름 AS 상사\nFROM 사원 A, 사원 B\nWHERE A.상사사번 = B.사번;",
        question: '이 쿼리의 결과는 몇 행인가?',
        options: ['1행', '2행', '3행', '4행'],
        answerIndex: 2,
        explanation: '상사사번이 NULL인 김부장은 조인 조건을 만족하지 못해 제외. 이과장·박대리·최사원 3명은 각자의 상사와 매칭되어 3행이 나온다.',
      },
      {
        tables: [{ name: '사원', columns: ['사번', '이름', '상사사번'], rows: [
          [1, '김부장', 'NULL'], [2, '이과장', 1], [3, '박대리', 1], [4, '최사원', 2],
        ] }],
        query: "SELECT A.이름 AS 사원, B.이름 AS 상사\nFROM 사원 A, 사원 B\nWHERE A.상사사번 = B.사번;",
        question: '결과의 "상사" 컬럼에 김부장이 몇 번 나오는가?',
        options: ['0번', '1번', '2번', '3번'],
        answerIndex: 2,
        explanation: '상사사번이 1(김부장)인 사원은 이과장, 박대리 두 명이라 김부장이 상사로 2번 나온다.',
      },
      {
        tables: [{ name: '사원', columns: ['사번', '이름', '상사사번'], rows: [
          [1, '김부장', 'NULL'], [2, '이과장', 1], [3, '박대리', 1], [4, '최사원', 2],
        ] }],
        query: "SELECT A.이름 AS 사원, B.이름 AS 상사\nFROM 사원 A, 사원 B\nWHERE A.상사사번 = B.사번;",
        question: '최사원의 상사 이름은?',
        options: ['김부장', '이과장', '박대리', '없음'],
        answerIndex: 1,
        explanation: '최사원의 상사사번은 2 → 사번 2는 이과장.',
      },
      {
        tables: [],
        query: '(개념 확인)',
        question: '셀프 조인을 쓰는 가장 적절한 이유는?',
        options: ['서로 다른 두 테이블을 합치기 위해', '같은 테이블 안에 있는 계층 관계(상사-부하 등)를 표현하기 위해', '중복된 행을 제거하기 위해', '인덱스를 생성하기 위해'],
        answerIndex: 1,
        explanation: '셀프 조인은 한 테이블 안에 있는 계층/관계 구조(직원-상사 등)를 표현할 때 쓴다.',
      },
    ],
  },
  {
    id: 'join-types',
    title: 'JOIN 종류',
    concept: 'INNER JOIN(양쪽 다 있는 것만), LEFT/RIGHT OUTER JOIN(기준 쪽 전부 + 없으면 NULL), FULL OUTER JOIN(양쪽 다), CROSS JOIN(모든 조합).',
    problems: [
      {
        tables: [
          { name: '학생', columns: ['학번', '이름'], rows: [[1, '철수'], [2, '영희'], [3, '민수']] },
          { name: '등록', columns: ['학번', '과목'], rows: [[1, '수학'], [1, '영어'], [2, '과학']] },
        ],
        query: "SELECT COUNT(*) FROM 학생 s INNER JOIN 등록 e ON s.학번 = e.학번;",
        question: '실행 결과는?',
        options: ['2', '3', '4', '5'],
        answerIndex: 1,
        explanation: '학번1(수학,영어) 2건 + 학번2(과학) 1건 = 3건. 등록이 없는 민수(학번3)는 INNER JOIN이라 제외.',
      },
      {
        tables: [
          { name: '학생', columns: ['학번', '이름'], rows: [[1, '철수'], [2, '영희'], [3, '민수']] },
          { name: '등록', columns: ['학번', '과목'], rows: [[1, '수학'], [1, '영어'], [2, '과학']] },
        ],
        query: "SELECT COUNT(*) FROM 학생 s LEFT OUTER JOIN 등록 e ON s.학번 = e.학번;",
        question: '실행 결과는?',
        options: ['3', '4', '5', '6'],
        answerIndex: 1,
        explanation: '학번1 2건 + 학번2 1건 + 학번3(민수, 등록 없어도 NULL로 1건 포함) = 4건.',
      },
      {
        tables: [
          { name: '학생', columns: ['학번', '이름'], rows: [[1, '철수'], [2, '영희'], [3, '민수']] },
          { name: '등록', columns: ['학번', '과목'], rows: [[1, '수학'], [1, '영어'], [2, '과학']] },
        ],
        query: '민수(학번3)를 등록 과목이 NULL이라도 결과에 포함시키고 싶다.',
        question: '어떤 JOIN을 써야 하나? (학생 기준)',
        options: ['INNER JOIN', 'LEFT OUTER JOIN', 'CROSS JOIN', '셀프 조인'],
        answerIndex: 1,
        explanation: '기준 테이블(학생)의 모든 행을 살리고 매칭이 없으면 NULL로 채우는 건 LEFT OUTER JOIN.',
      },
      {
        tables: [
          { name: '학생(3행)', columns: ['학번', '이름'], rows: [[1, '철수'], [2, '영희'], [3, '민수']] },
          { name: '등록(3행)', columns: ['학번', '과목'], rows: [[1, '수학'], [1, '영어'], [2, '과학']] },
        ],
        query: "SELECT COUNT(*) FROM 학생 CROSS JOIN 등록;",
        question: '실행 결과는?',
        options: ['3', '6', '9', '12'],
        answerIndex: 2,
        explanation: 'CROSS JOIN은 카티션 프로덕트 — 3행 × 3행 = 9행.',
      },
    ],
  },
  {
    id: 'subquery',
    title: '서브쿼리(중첩 질의)',
    concept: '쿼리 안에 또 쿼리. 서브쿼리 결과가 한 행이면 =, 여러 행이면 IN 등을 쓴다.',
    problems: [
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '점수'], rows: [
          [1, '철수', 80], [2, '영희', 90], [3, '민수', 70], [4, '지은', 90],
        ] }],
        query: "SELECT 이름 FROM 학생\nWHERE 점수 = (SELECT MAX(점수) FROM 학생);",
        question: '실행 결과로 나오는 이름을 모두 고르면?',
        options: ['철수', '영희', '영희, 지은', '학생 4명 전체'],
        answerIndex: 2,
        explanation: '최고 점수는 90점이고, 90점인 학생은 영희와 지은 둘 다.',
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '점수'], rows: [
          [1, '철수', 80], [2, '영희', 90], [3, '민수', 70], [4, '지은', 90],
        ] }],
        query: "SELECT 이름 FROM 학생\nWHERE 점수 > (SELECT AVG(점수) FROM 학생);",
        question: '실행 결과로 나오는 이름을 모두 고르면? (평균 = (80+90+70+90)/4 = 82.5)',
        options: ['철수, 민수', '영희, 지은', '학생 4명 전체', '없음'],
        answerIndex: 1,
        explanation: '평균 82.5보다 높은 점수는 영희(90), 지은(90)뿐.',
      },
      {
        tables: [],
        query: '(개념 확인)',
        question: '서브쿼리의 결과가 여러 행일 때 사용할 수 없는 연산자는?',
        options: ['IN', '=', 'EXISTS', 'ANY'],
        answerIndex: 1,
        explanation: '=는 서브쿼리 결과가 정확히 한 행일 때만 쓸 수 있다. 여러 행이면 IN, EXISTS, ANY, ALL 등을 써야 한다.',
      },
      {
        tables: [{ name: '학생', columns: ['학번', '이름', '점수'], rows: [
          [1, '철수', 80], [2, '영희', 90], [3, '민수', 70], [4, '지은', 90],
        ] }],
        query: "SELECT 이름 FROM 학생\nWHERE 학번 IN (SELECT 학번 FROM 학생 WHERE 점수 >= 90);",
        question: '실행 결과로 나오는 이름을 모두 고르면?',
        options: ['철수, 민수', '영희, 지은', '학생 4명 전체', '없음'],
        answerIndex: 1,
        explanation: '서브쿼리가 점수 90점 이상인 학번(2, 4)을 반환하고, 그 학번에 해당하는 이름은 영희, 지은.',
      },
    ],
  },
];
