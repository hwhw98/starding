const { createClient } = require('@supabase/supabase-js');
const WebSocket = require('ws');

const SUPABASE_URL = 'https://rudjuoczjqadasgzogzk.supabase.co';
const SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g';
const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { realtime: { transport: WebSocket } });

const questions = [
  {
    chapter_id: 256,
    exam: '2026_1',
    theory_id: '10',
    question: '다음 C언어 코드의 실행 결과를 쓰시오.\n\n#include <stdio.h>\n\nint avg(int arr[], int size) {\n    int sum = 0;\n    for (int i = 0; i < size; i++)\n        sum += arr[i];\n    return sum / size;\n}\n\nfloat favg(int arr[], int size) {\n    float sum = 0;\n    for (int i = 0; i < size; i++)\n        sum += arr[i];\n    return sum / size;\n}\n\nint main() {\n    int data[] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 80};\n    printf("%.2f", (float)avg(data, 10) + favg(data, 10));\n    return 0;\n}',
    answer: '106.00',
    hint: '두 함수 모두 배열의 평균값을 반환',
    explanation: 'avg()는 int 나눗셈으로 530/10=53, favg()는 float 나눗셈으로 530.0/10=53.0. (float)53 + 53.0 = 106.00',
  },
  {
    chapter_id: 257,
    exam: '2026_1',
    theory_id: '11',
    question: '다음에서 설명하는 디자인 패턴을 쓰시오.\nㄱ. 구현부에서 추상층을 분리하여 각자 독립적으로 변형할 수 있게 하는 패턴\nㄴ. 한 객체의 상태가 바뀌면 그 객체에 의존하는 다른 객체들에 연락이 가고 자동으로 갱신되는 패턴',
    answer: 'ㄱ. Bridge\nㄴ. Observer',
    hint: 'ㄱ은 구조 패턴, ㄴ은 행위 패턴',
    explanation: 'Bridge는 구현부와 추상층을 분리하는 구조 패턴. Observer는 상태 변화를 감지하여 의존 객체에 알리는 행위 패턴.',
  },
  {
    chapter_id: 258,
    exam: '2026_1',
    theory_id: '02',
    question: '데이터베이스 설계 절차를 순서대로 나열하시오.\n\n보기: 구현, 논리적 설계, 물리적 설계, 개념적 설계, 요구사항 분석',
    answer: '요구사항 분석 → 개념적 설계 → 논리적 설계 → 물리적 설계 → 구현',
    hint: 'DB 설계 5단계',
    explanation: '요구사항 분석 → 개념적 설계(E-R 모델) → 논리적 설계(릴레이션 변환) → 물리적 설계(저장 구조) → 구현(SQL)',
  },
  {
    chapter_id: 259,
    exam: '2026_1',
    theory_id: '01',
    question: '다음이 설명하는 비기능적 요구사항의 분류를 쓰시오.\n1. 물리적 환경 제약 조건이나 기술적 요소 등 시스템 운영에 필요한 환경 요구사항\n2. 운영 시 필요한 자원에 대한 요구사항\n3. 시스템의 처리 속도 및 처리량 등에 대한 요구사항',
    answer: '1. 운영\n2. 자원\n3. 성능',
    hint: '비기능적 요구사항 유형',
    explanation: '',
  },
  {
    chapter_id: 260,
    exam: '2026_1',
    theory_id: '09',
    question: '정보보호 관리체계의 영문 약자를 쓰시오.\n\n조직이 정보 자산을 체계적으로 보호하기 위한 종합적인 관리 체계로, 위험 관리를 기반으로 정보보호 정책, 조직, 자산 분류 등을 포함한다.',
    answer: 'ISMS',
    hint: 'Information Security Management System',
    explanation: 'ISMS(Information Security Management System) - 정보보호 관리체계',
  },
  {
    chapter_id: 261,
    exam: '2026_1',
    theory_id: '11',
    question: 'HDLC의 프레임 종류와 전송 모드의 빈칸을 쓰시오.\n1. ( ) 프레임: 제어부가 사용자 데이터 전송에 사용\n2. ( ) 프레임: 오류 제어와 흐름 제어\n3. ( ) 프레임: 링크 동작 모드 설정과 관리\n4. 비동기 ( ) 모드: 혼합국끼리 균등한 역할\n5. 비동기 ( ) 모드: 종속국이 허가 없이 전송 가능',
    answer: '1. 정보(I)\n2. 감독(S)\n3. 비번호(U)\n4. 균형(ABM)\n5. 응답(ARM)',
    hint: 'HDLC 프레임: I, S, U / 전송모드: NRM, ABM, ARM',
    explanation: '',
  },
  {
    chapter_id: 262,
    exam: '2026_1',
    theory_id: '07',
    question: '다음 Java 코드의 실행 결과를 쓰시오.\n\nclass A {\n    String f(Object x) {\n        return "1";\n    }\n    String g() {\n        return f("a");\n    }\n}\n\nclass B extends A {\n    String f(Object x) {\n        return "2";\n    }\n    String f(String x) {\n        return "3";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        A a = new B();\n        System.out.println(a.g());\n    }\n}',
    answer: '2',
    hint: '오버라이딩 vs 오버로딩',
    explanation: 'A 타입 참조변수 a가 B 객체를 참조. g()에서 f("a") 호출 시, A의 f(Object) 시그니처로 호출되고 B에서 오버라이딩된 f(Object)가 실행되어 "2" 반환.',
  },
  {
    chapter_id: 263,
    exam: '2026_1',
    theory_id: '10',
    question: '입력값으로 HumanDev를 주었을 때 다음 Python 코드의 실행 결과를 쓰시오.\n\ni = input()\nx = []\nfor word in i.split():\n    x.append(word)\ny = \'\'.join(x)\nz = \'\'.join(c for c in y[::-1] if c not in \'ong\')\nprint(z)',
    answer: 'veDamuH',
    hint: '문자열 역순 + 특정 문자 제거',
    explanation: 'HumanDev를 역순 → veD namuH → 공백 없이 veDnamuH → o,n,g 제거 → veDamuH',
  },
  {
    chapter_id: 264,
    exam: '2026_1',
    theory_id: '08',
    question: '다음 각 SQL 구문의 실행 결과(행 수)를 쓰시오.\n\nSTUDENT 테이블: 컴퓨터과 50명, 인터넷과 100명, 사무자동화과 50명 (총 200명)\n\n1. SELECT DEPT FROM STUDENT;\n2. SELECT DISTINCT DEPT FROM STUDENT;\n3. SELECT COUNT(DISTINCT DEPT) FROM STUDENT WHERE DEPT = \'컴퓨터과\';',
    answer: '1. 200\n2. 3\n3. 1',
    hint: 'DISTINCT는 중복 제거, COUNT는 개수',
    explanation: '1번: 전체 200행. 2번: 중복 제거하여 3개 학과. 3번: 컴퓨터과 1개 학과의 COUNT.',
  },
  {
    chapter_id: 265,
    exam: '2026_1',
    theory_id: '08',
    question: '외래키 제약 조건을 추가하는 SQL 문의 빈칸을 완성하시오.\n\nCREATE TABLE PLAYER (\n  PLAYER_ID CHAR(7) NOT NULL,\n  PLAYER_NAME VARCHAR2(20) NOT NULL,\n  TEAM_ID CHAR(3) NOT NULL,\n  PRIMARY KEY (PLAYER_ID),\n  ( ① ) TEAM_TF\n  ( ② ) KEY ( ③ )\n  ( ④ ) TEAM ( ⑤ )\n);',
    answer: '① CONSTRAINT\n② FOREIGN\n③ TEAM_ID\n④ REFERENCES\n⑤ TEAM_ID',
    hint: 'CONSTRAINT ... FOREIGN KEY ... REFERENCES',
    explanation: 'CONSTRAINT 제약조건명 FOREIGN KEY (컬럼) REFERENCES 참조테이블(참조컬럼)',
  },
  {
    chapter_id: 266,
    exam: '2026_1',
    theory_id: '11',
    question: '두 호스트의 네트워크 주소를 CIDR 표기법으로 쓰시오.\n\n호스트 a: 192.168.11.20\n호스트 b: 192.168.12.200\n서브넷마스크: 255.255.254.0',
    answer: 'a: 192.168.10.0/23\nb: 192.168.12.0/23',
    hint: '255.255.254.0 = /23',
    explanation: '서브넷마스크 255.255.254.0은 /23. 192.168.11.20 AND 255.255.254.0 = 192.168.10.0. 192.168.12.200 AND 255.255.254.0 = 192.168.12.0.',
  },
  {
    chapter_id: 267,
    exam: '2026_1',
    theory_id: '10',
    question: '다음 C언어 코드의 실행 결과를 쓰시오.\n\n#include <stdio.h>\n\nstruct fns {\n    int* (*fn)(int*);\n} mine;\n\nint* dummy(int *d) {\n    return d + 1;\n}\n\nint main() {\n    struct fns mine;\n    int n[] = {16, 32};\n    mine.fn = dummy;\n    printf("%x", *mine.fn(n));\n    return 0;\n}',
    answer: '20',
    hint: '포인터 연산 + 16진수 출력',
    explanation: 'dummy(n)은 n+1, 즉 n[1]의 주소를 반환. *mine.fn(n) = n[1] = 32. %x로 출력하면 32의 16진수 = 20.',
  },
  {
    chapter_id: 268,
    exam: '2026_1',
    theory_id: '10',
    question: '다음 Python 코드의 실행 결과를 쓰시오.\n\nlst = list(range(10))\nfor c in lst[::-2]:\n    print(c, end=\'A\')\nprint()',
    answer: '9A7A5A3A1A',
    hint: '[::-2]는 역순으로 2칸씩',
    explanation: 'range(10) = [0,1,2,...,9]. [::-2]는 끝에서부터 2칸씩: 9,7,5,3,1. 각 뒤에 A를 붙여 출력.',
  },
  {
    chapter_id: 269,
    exam: '2026_1',
    theory_id: '10',
    question: '다음 Python 코드의 실행 결과를 쓰시오.\n\ndef f(a):\n    m = [[x] for x in a]\n    b = m[:]\n    for i in range(len(b) - 1):\n        b[i+1] += b[i]\n    return sum(len(x) for x in m)\nprint(f([1, 2, 3, 4]))',
    answer: '10',
    hint: '얕은 복사(shallow copy)와 리스트 참조',
    explanation: 'm[:] 얕은 복사이므로 b와 m의 내부 리스트는 같은 객체를 참조. b[i+1] += b[i]가 m에도 영향. 최종 m의 각 원소 길이: 1,2,3,4 → 합 10.',
  },
  {
    chapter_id: 270,
    exam: '2026_1',
    theory_id: '09',
    question: '공격자가 특수 파일을 생성하여 임시 파일을 교체하는 공격 기법을 보기에서 선택하시오.\n\n보기: 하드링크, 심볼릭링크, 소프트링크, 정적링크, 동적링크',
    answer: '심볼릭링크',
    hint: '파일 경로를 참조하는 특수 파일',
    explanation: '심볼릭 링크 공격: 공격자가 심볼릭 링크를 생성하여 임시 파일을 다른 파일로 교체하는 공격.',
  },
  {
    chapter_id: 271,
    exam: '2026_1',
    theory_id: '09',
    question: '합법적인 웹사이트에 악성코드를 삽입하여 특정 조직을 대상으로 공격하는 기법의 명칭을 쓰시오.',
    answer: '워터링 홀(Watering Hole)',
    hint: '사자가 물웅덩이에서 먹이를 기다리듯',
    explanation: '워터링 홀: 목표 대상이 자주 방문하는 정상 웹사이트를 감염시켜 선택적으로 공격하는 기법.',
  },
  {
    chapter_id: 272,
    exam: '2026_1',
    theory_id: '10',
    question: '다음 Java 코드의 실행 결과를 쓰시오.\n\npublic class Main {\n    public static void main(String[] args) {\n        int x1 = 9;\n        int x2 = 2;\n        String x3 = "3";\n        System.out.println(x1 + x2 + "2" + x3);\n    }\n}',
    answer: '1123',
    hint: '정수+정수=정수, 정수+문자열=문자열 연결',
    explanation: '9 + 2 = 11 (정수 덧셈). 11 + "2" = "112" (문자열 연결). "112" + "3" = "1123".',
  },
  {
    chapter_id: 273,
    exam: '2026_1',
    theory_id: '08',
    question: '다음 SQL 구문의 실행 결과를 쓰시오.\n\nemployee 테이블과 dept 테이블을 JOIN하여 budget 평균보다 큰 부서의 직원 수를 조회한다.',
    answer: '2',
    hint: 'JOIN + 서브쿼리',
    explanation: 'budget 평균보다 큰 부서를 찾고 해당 부서의 직원 수를 COUNT.',
  },
  {
    chapter_id: 274,
    exam: '2026_1',
    theory_id: '07',
    question: '통합 테스트에서 사용하는 더미 모듈의 유형을 쓰시오.\n① 하향식 통합에서 아직 개발되지 않은 하위 모듈을 대체하는 모듈\n② 상향식 통합에서 아직 개발되지 않은 상위 모듈을 대체하는 모듈',
    answer: '① 스텁(Stub)\n② 드라이버(Driver)',
    hint: '하향식=스텁, 상향식=드라이버',
    explanation: '스텁: 하향식 테스트에서 하위 모듈 대체. 드라이버: 상향식 테스트에서 상위 모듈 대체.',
  },
  {
    chapter_id: 275,
    exam: '2026_1',
    theory_id: '11',
    question: '다음이 설명하는 응집도 유형을 쓰시오.\n① 모듈 내 요소들이 순차적으로 수행되는 응집도\n② 동일한 입력과 출력을 사용하는 요소들이 모인 응집도\n③ 모듈이 단일 기능을 수행하는 응집도',
    answer: '① 절차적 응집도\n② 교환적 응집도\n③ 기능적 응집도',
    hint: '응집도 순서: 우연-논리-시간-절차-교환-순차-기능',
    explanation: '절차적: 순차 수행. 교환적(통신적): 동일 입출력 사용. 기능적: 단일 목적 수행(가장 높은 응집도).',
  },
];

async function migrate() {
  // 기존 2026_1 데이터가 있으면 먼저 확인
  const { data: existing } = await supabase
    .from('theory_quiz')
    .select('chapter_id')
    .eq('exam', '2026_1');

  if (existing && existing.length > 0) {
    console.log(`이미 2026_1 데이터 ${existing.length}개 존재. 스킵합니다.`);
    return;
  }

  let success = 0;
  for (const q of questions) {
    const { error } = await supabase.from('theory_quiz').insert({
      chapter_id: q.chapter_id,
      exam: q.exam,
      theory_id: q.theory_id,
      question: q.question,
      answer: q.answer,
      hint: q.hint,
      explanation: q.explanation || '',
      is_active: true,
    });
    if (error) {
      console.error(`ch=${q.chapter_id} 실패:`, error.message);
    } else {
      console.log(`ch=${q.chapter_id} ✓ ${q.question.slice(0, 30)}...`);
      success++;
    }
  }
  console.log(`\n완료: ${success}/20 문제 추가`);
}

migrate();
