// SQL 개념정리 - 기출/개념 문제와 같은 ProblemCard 형식(지시문 + 코드 + 정답 입력)으로 구성한 연습문제.
// 예시 테이블은 SQL 주석(--)으로 코드 블록 안에 표기. DB와 무관한 정적 콘텐츠.
export const SQL_PRACTICE = [
  {
    id: 'select-where',
    title: 'SELECT · WHERE 기본',
    concept: 'SELECT 컬럼 FROM 테이블 WHERE 조건 — 조건을 만족하는 행만 걸러서 원하는 컬럼만 가져온다.',
    problems: [
      {
        instruction: '다음 SQL문의 실행 결과를 쓰시오.',
        code: `-- 학생(학번, 이름, 학년, 학과)
-- 1, 김민수, 3, 컴퓨터공학
-- 2, 이지은, 2, 전자공학
-- 3, 박서준, 4, 컴퓨터공학
-- 4, 최유리, 1, 산업공학

SELECT 이름 FROM 학생 WHERE 학년 = 3;`,
        answer: '김민수',
        explanation: '학년이 3인 학생은 김민수(학번1)뿐.',
      },
      {
        instruction: '다음 SQL문의 실행 결과(COUNT 값)를 쓰시오.',
        code: `-- 학생(학번, 이름, 학년, 학과)
-- 1, 김민수, 3, 컴퓨터공학
-- 2, 이지은, 2, 전자공학
-- 3, 박서준, 4, 컴퓨터공학
-- 4, 최유리, 1, 산업공학

SELECT COUNT(*) FROM 학생 WHERE 학과 = '컴퓨터공학';`,
        answer: '2',
        explanation: "학과='컴퓨터공학'인 학생은 김민수, 박서준 2명.",
      },
      {
        instruction: '다음 SQL문의 실행 결과로 나오는 이름을 모두 쓰시오.',
        code: `-- 학생(학번, 이름, 학년, 학과)
-- 1, 김민수, 3, 컴퓨터공학
-- 2, 이지은, 2, 전자공학
-- 3, 박서준, 4, 컴퓨터공학
-- 4, 최유리, 1, 산업공학

SELECT 이름 FROM 학생 WHERE 학년 >= 3;`,
        answer: '김민수, 박서준',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: '김민수,박서준' }]),
        explanation: '학년이 3 이상인 학생은 김민수(3), 박서준(4).',
      },
      {
        instruction: '다음 SQL문의 실행 결과로 나오는 이름을 모두 쓰시오.',
        code: `-- 학생(학번, 이름, 학년, 학과)
-- 1, 김민수, 3, 컴퓨터공학
-- 2, 이지은, 2, 전자공학
-- 3, 박서준, 4, 컴퓨터공학
-- 4, 최유리, 1, 산업공학

SELECT 이름 FROM 학생 WHERE 학과 <> '컴퓨터공학' AND 학년 < 3;`,
        answer: '이지은, 최유리',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: '이지은,최유리' }]),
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
        instruction: '다음 SQL문 실행 결과, 가장 먼저 출력되는 이름을 쓰시오.',
        code: `-- 학생(학번, 이름, 학년)
-- 1, 김민수, 3
-- 2, 이지은, 2
-- 3, 박서준, 4
-- 4, 최유리, 1

SELECT 이름 FROM 학생 ORDER BY 학년 ASC;`,
        answer: '최유리',
        explanation: '학년 오름차순이면 학년이 가장 낮은 최유리(1)가 먼저 나온다.',
      },
      {
        instruction: '다음 SQL문 실행 결과, 가장 먼저 출력되는 이름을 쓰시오.',
        code: `-- 학생(학번, 이름, 학년)
-- 1, 김민수, 3
-- 2, 이지은, 2
-- 3, 박서준, 4
-- 4, 최유리, 1

SELECT 이름 FROM 학생 ORDER BY 학년 DESC;`,
        answer: '박서준',
        explanation: '내림차순이면 학년이 가장 높은 박서준(4)이 먼저 나온다.',
      },
      {
        instruction: '다음 SQL문 실행 결과, 두 번째로 출력되는 이름을 쓰시오.',
        code: `-- 성적(이름, 학년, 점수)
-- 철수, 2, 80
-- 영희, 2, 90
-- 민수, 3, 80
-- 지은, 1, 95

SELECT 이름 FROM 성적 ORDER BY 학년 ASC, 점수 DESC;`,
        answer: '영희',
        explanation: '학년 오름차순으로 먼저 묶이고(1→2→3), 같은 학년 안에서는 점수 내림차순. 순서: 지은(학년1) → 영희(학년2, 90점) → 철수(학년2, 80점) → 민수(학년3). 두 번째는 영희.',
      },
      {
        instruction: '다음 SQL문 실행 결과, 가장 먼저 출력되는 이름을 쓰시오. (ORDER BY 2는 SELECT의 2번째 컬럼 기준)',
        code: `-- 성적(이름, 학년, 점수)
-- 철수, 2, 80
-- 영희, 2, 90
-- 민수, 3, 80
-- 지은, 1, 95

SELECT 이름, 점수 FROM 성적 ORDER BY 2 DESC;`,
        answer: '지은',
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
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 사원(이름)
-- smith
-- allen
-- scott
-- jones
-- martin

SELECT * FROM 사원 WHERE 이름 LIKE 's%';`,
        answer: '2',
        explanation: "s로 시작하는 이름: smith, scott → 2개.",
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 사원(이름)
-- smith
-- allen
-- scott
-- jones
-- martin

SELECT * FROM 사원 WHERE 이름 LIKE '%o%';`,
        answer: '2',
        explanation: "'o'가 들어간 이름: scott, jones → 2개.",
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오. (_는 정확히 한 글자)',
        code: `-- 사원(이름)
-- smith
-- allen
-- scott
-- jones
-- martin

SELECT * FROM 사원 WHERE 이름 LIKE '_mith';`,
        answer: '1',
        explanation: "'_mith'는 정확히 5글자이면서 뒤 4글자가 'mith'여야 함. smith(s+mith)만 해당 → 1개.",
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 사원(이름)
-- smith
-- allen
-- scott
-- jones
-- martin

SELECT * FROM 사원 WHERE 이름 NOT LIKE '%n%';`,
        answer: '2',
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
        instruction: '다음 SQL문 실행 결과에서 COUNT(*)가 가장 큰 고객을 쓰시오.',
        code: `-- 주문(고객, 금액)
-- A, 100
-- A, 200
-- A, 50
-- B, 150
-- B, 150
-- C, 250

SELECT 고객, COUNT(*) FROM 주문 GROUP BY 고객;`,
        answer: 'A',
        explanation: 'A=3건, B=2건, C=1건 → A가 가장 많음.',
      },
      {
        instruction: '다음 SQL문의 실행 결과에 포함되는 고객을 모두 쓰시오.',
        code: `-- 주문(고객, 금액)
-- A, 100
-- A, 200
-- A, 50
-- B, 150
-- B, 150
-- C, 250

SELECT 고객, SUM(금액) FROM 주문 GROUP BY 고객 HAVING SUM(금액) >= 300;`,
        answer: 'A, B',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: 'A,B' }]),
        explanation: '고객별 합계 — A=350, B=300, C=250. 300 이상인 A, B만 결과에 포함(경계값 300도 포함).',
      },
      {
        instruction: '다음 SQL문의 실행 결과에 포함되는 고객을 쓰시오.',
        code: `-- 주문(고객, 금액)
-- A, 100
-- A, 200
-- A, 50
-- B, 150
-- B, 150
-- C, 250

SELECT 고객, COUNT(*) FROM 주문 GROUP BY 고객 HAVING COUNT(*) > 2;`,
        answer: 'A',
        explanation: 'A=3건(>2 만족), B=2건(2는 2보다 크지 않아 제외), C=1건 → A만 포함.',
      },
      {
        instruction: '다음 SQL문의 실행 결과를 쓰시오.',
        code: `-- 주문(고객, 금액)
-- A, 100
-- A, 200
-- A, 50
-- B, 150
-- B, 150
-- C, 250

SELECT COUNT(DISTINCT 고객) FROM 주문;`,
        answer: '3',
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
        instruction: '다음은 학생 테이블에 나이가 0~130 사이 값만 저장되도록 하는 제약조건이다. 빈칸에 들어갈 값을 순서대로 쓰시오.',
        code: `CREATE TABLE 학생 (
  학번 INT,
  나이 INT CHECK (나이 >= ( A ) AND 나이 <= ( B ))
);`,
        answer: 'A: 0\nB: 130',
        answer_check_mode: 'sequence',
        answer_check: JSON.stringify([{ header: 'A', check: '0' }, { header: 'B', check: '130' }]),
        explanation: '나이는 0세 이상 130세 이하만 허용하려는 의도이므로 A=0, B=130.',
      },
      {
        instruction: '다음 CHECK 제약조건이 걸린 테이블에 아래 값을 넣으려 한다. 위반되어 삽입이 거부되는 값을 쓰시오.',
        code: `-- 시험(학번, 점수)
-- CHECK (점수 BETWEEN 0 AND 100)

-- 삽입 시도값: 100 / 0 / 101 / 50 중 하나가 거부됨`,
        answer: '101',
        explanation: 'BETWEEN 0 AND 100은 0~100(포함)까지만 허용. 101은 범위를 벗어나 거부된다.',
      },
      {
        instruction: '다음 CHECK 제약조건이 걸린 테이블에 아래 값을 넣으려 한다. 위반되어 삽입이 거부되는 값을 쓰시오.',
        code: `-- 창고(상품코드, 재고)
-- CHECK (재고 >= 0 AND 재고 <= 1000)

-- 삽입 시도값: 0 / 1000 / 1001 / 500 중 하나가 거부됨`,
        answer: '1001',
        explanation: '재고는 0~1000까지만 허용되는데 1001은 상한을 초과해서 거부된다.',
      },
      {
        instruction: 'CHECK 제약조건을 위반하는 값을 INSERT/UPDATE 하려고 하면 어떻게 되는지 한 문장으로 쓰시오.',
        code: '(개념 확인 — 별도 코드 없음)',
        answer: '삽입/수정 자체가 거부된다',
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
        instruction: '다음 SQL문의 실행 결과는 몇 행인지 쓰시오.',
        code: `-- 사원(사번, 이름, 상사사번)
-- 1, 김부장, NULL
-- 2, 이과장, 1
-- 3, 박대리, 1
-- 4, 최사원, 2

SELECT A.이름 AS 사원, B.이름 AS 상사
FROM 사원 A, 사원 B
WHERE A.상사사번 = B.사번;`,
        answer: '3',
        explanation: '상사사번이 NULL인 김부장은 조인 조건을 만족하지 못해 제외. 이과장·박대리·최사원 3명은 각자의 상사와 매칭되어 3행이 나온다.',
      },
      {
        instruction: '다음 SQL문 실행 결과의 "상사" 컬럼에 김부장이 몇 번 나오는지 쓰시오.',
        code: `-- 사원(사번, 이름, 상사사번)
-- 1, 김부장, NULL
-- 2, 이과장, 1
-- 3, 박대리, 1
-- 4, 최사원, 2

SELECT A.이름 AS 사원, B.이름 AS 상사
FROM 사원 A, 사원 B
WHERE A.상사사번 = B.사번;`,
        answer: '2',
        explanation: '상사사번이 1(김부장)인 사원은 이과장, 박대리 두 명이라 김부장이 상사로 2번 나온다.',
      },
      {
        instruction: '다음 SQL문 실행 결과에서 최사원의 상사 이름을 쓰시오.',
        code: `-- 사원(사번, 이름, 상사사번)
-- 1, 김부장, NULL
-- 2, 이과장, 1
-- 3, 박대리, 1
-- 4, 최사원, 2

SELECT A.이름 AS 사원, B.이름 AS 상사
FROM 사원 A, 사원 B
WHERE A.상사사번 = B.사번;`,
        answer: '이과장',
        explanation: '최사원의 상사사번은 2 → 사번 2는 이과장.',
      },
      {
        instruction: '셀프 조인을 쓰는 가장 적절한 이유를 한 문장으로 쓰시오.',
        code: '(개념 확인 — 별도 코드 없음)',
        answer: '같은 테이블 안에 있는 계층 관계를 표현하기 위해',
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
        instruction: '다음은 학생정보와 학과정보를 Inner Join하는 SQL이다. 빈칸에 들어갈 내용을 순서대로 쓰시오.',
        code: `SELECT ...
FROM 학생정보 a JOIN 학과정보 b ( A ) a.학과 = b.( B )`,
        answer: 'A: ON\nB: 학과',
        answer_check_mode: 'sequence',
        answer_check: JSON.stringify([{ header: 'A', check: 'ON' }, { header: 'B', check: '학과' }]),
        explanation: 'JOIN 뒤에는 ON으로 연결 조건을 명시하고, 양쪽 테이블의 공통 컬럼인 학과를 기준으로 비교한다.',
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 학생(학번, 이름) : (1,철수) (2,영희) (3,민수)
-- 등록(학번, 과목) : (1,수학) (1,영어) (2,과학)

SELECT COUNT(*) FROM 학생 s INNER JOIN 등록 e ON s.학번 = e.학번;`,
        answer: '3',
        explanation: '학번1(수학,영어) 2건 + 학번2(과학) 1건 = 3건. 등록이 없는 민수(학번3)는 INNER JOIN이라 제외.',
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 학생(학번, 이름) : (1,철수) (2,영희) (3,민수)
-- 등록(학번, 과목) : (1,수학) (1,영어) (2,과학)

SELECT COUNT(*) FROM 학생 s LEFT OUTER JOIN 등록 e ON s.학번 = e.학번;`,
        answer: '4',
        explanation: '학번1 2건 + 학번2 1건 + 학번3(민수, 등록 없어도 NULL로 1건 포함) = 4건.',
      },
      {
        instruction: '다음 SQL문의 실행 결과(행 개수)를 쓰시오.',
        code: `-- 학생(3행): (1,철수) (2,영희) (3,민수)
-- 등록(3행): (1,수학) (1,영어) (2,과학)

SELECT COUNT(*) FROM 학생 CROSS JOIN 등록;`,
        answer: '9',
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
        instruction: '다음 SQL문의 실행 결과로 나오는 이름을 모두 쓰시오.',
        code: `-- 학생(학번, 이름, 점수)
-- 1, 철수, 80
-- 2, 영희, 90
-- 3, 민수, 70
-- 4, 지은, 90

SELECT 이름 FROM 학생
WHERE 점수 = (SELECT MAX(점수) FROM 학생);`,
        answer: '영희, 지은',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: '영희,지은' }]),
        explanation: '최고 점수는 90점이고, 90점인 학생은 영희와 지은 둘 다.',
      },
      {
        instruction: '다음 SQL문의 실행 결과로 나오는 이름을 모두 쓰시오. (평균 = (80+90+70+90)/4 = 82.5)',
        code: `-- 학생(학번, 이름, 점수)
-- 1, 철수, 80
-- 2, 영희, 90
-- 3, 민수, 70
-- 4, 지은, 90

SELECT 이름 FROM 학생
WHERE 점수 > (SELECT AVG(점수) FROM 학생);`,
        answer: '영희, 지은',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: '영희,지은' }]),
        explanation: '평균 82.5보다 높은 점수는 영희(90), 지은(90)뿐.',
      },
      {
        instruction: '서브쿼리의 결과가 여러 행일 때 사용할 수 없는 연산자를 쓰시오.',
        code: '(개념 확인 — 별도 코드 없음)',
        answer: '=',
        explanation: '=는 서브쿼리 결과가 정확히 한 행일 때만 쓸 수 있다. 여러 행이면 IN, EXISTS, ANY, ALL 등을 써야 한다.',
      },
      {
        instruction: '다음 SQL문의 실행 결과로 나오는 이름을 모두 쓰시오.',
        code: `-- 학생(학번, 이름, 점수)
-- 1, 철수, 80
-- 2, 영희, 90
-- 3, 민수, 70
-- 4, 지은, 90

SELECT 이름 FROM 학생
WHERE 학번 IN (SELECT 학번 FROM 학생 WHERE 점수 >= 90);`,
        answer: '영희, 지은',
        answer_check_mode: 'set',
        answer_check: JSON.stringify([{ header: '', check: '영희,지은' }]),
        explanation: '서브쿼리가 점수 90점 이상인 학번(2, 4)을 반환하고, 그 학번에 해당하는 이름은 영희, 지은.',
      },
    ],
  },
];
