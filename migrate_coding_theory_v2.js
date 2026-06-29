const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabase = createClient(
  'https://rudjuoczjqadasgzogzk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g'
);

const json = JSON.parse(fs.readFileSync(
  path.join(__dirname, 'src/data/theory_units/10_프로그래밍언어활용.json'), 'utf-8'
));

// section id → contents 배열
const sec = {};
json.sections.forEach(s => { sec[s.id] = s.contents; });

// 헬퍼: content 항목에서 body를 가져오기
function get(sectionId, heading) {
  const item = sec[sectionId]?.find(c => c.heading === heading);
  return item || null;
}

function fmt(item) {
  if (!item) return '';
  let text = '';
  if (item.heading) text += `## ${item.heading}\n`;
  if (item.mnemonic) text += `암기법: ${item.mnemonic}\n`;
  if (item.body) text += item.body;
  return text.trim();
}

function kw(item) {
  return item?.keywords || [];
}

// C 부분만 추출 (번호 패턴: "1. C: ...")
function extractLang(body, lang) {
  if (!body) return '';
  const lines = body.split('\n');
  const result = [];
  const patterns = {
    c: [/^\d+\.\s*C\s*[:/]/, /^C\s*[:/]/],
    java: [/^\d+\.\s*Java\s*[:/]/, /^Java\s*[:/]/],
    python: [/^\d+\.\s*Python\s*[:/]/, /^Python\s*[:/]/],
  };
  const ps = patterns[lang] || [];

  let capturing = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (ps.some(p => p.test(trimmed))) {
      capturing = true;
      result.push(trimmed.replace(/^\d+\.\s*/, ''));
    } else if (capturing && /^\d+\.\s*[A-Z]/.test(trimmed)) {
      capturing = false;
    } else if (capturing && (trimmed.startsWith('→') || trimmed.startsWith('  '))) {
      result.push(trimmed);
    } else if (!capturing) {
      // 공통 라인 (언어 표시 없는 것)
    }
  }
  return result.join('\n').trim();
}

// 전체 body에서 특정 언어 관련 없는 공통부분만
function extractCommon(body) {
  if (!body) return body;
  const lines = body.split('\n');
  return lines.filter(l => {
    const t = l.trim();
    return !(/^\d+\.\s*(C|C\+\+|Java|Python)\s*[:/]/.test(t));
  }).join('\n').trim();
}

// ============================================================
// 언어별 이론 데이터 정의
// ============================================================
const theories = [
  // ========== C ==========
  {
    language: 'c', title: 'C 입출력',
    content: [
      fmt(get(1, '출력 함수')).split('\n').filter(l => /^(1\.|C\s*:|\s*→)/.test(l.trim()) || /printf|서식/.test(l)).join('\n') ||
      `## 출력 함수\nC: printf("서식문자열", 변수)\n→ 서식 문자열을 이용하여 변수의 값을 출력`,
      `## 입력 함수\nC: scanf("서식문자열", &변수)\n→ 서식 문자열에 맞는 데이터를 입력받아 변수에 저장\n→ 변수 앞에 주소 연산자(&) 필요`,
      fmt(get(1, '포맷 스트링 (서식 지정자)')),
      fmt(get(1, '문자 vs 문자열')),
    ].filter(Boolean).join('\n\n'),
    keywords: [...kw(get(1, '출력 함수')), ...kw(get(1, '포맷 스트링 (서식 지정자)')), ...kw(get(1, '문자 vs 문자열'))],
  },
  {
    language: 'c', title: 'C 연산자',
    content: [
      fmt(get(1, '증감 연산자')),
      `## 산술 연산자\n+: 덧셈, -: 뺄셈, *: 곱셈, /: 나눗셈(몫), %: 나머지\n정수끼리 나누면 정수: 7/2=3`,
      `## 관계 연산자\n>, <, >=, <=, ==(같다), !=(다르다)\n결과는 참(1) 또는 거짓(0)`,
      `## 논리 연산자\n&&(AND): 둘 다 참이면 참\n||(OR): 하나라도 참이면 참\n!(NOT): 참↔거짓 반전`,
      `## 삼항 연산자\n조건식 ? 참일때값 : 거짓일때값`,
      fmt(get(1, '진수 변환')),
      fmt(get(1, '변수 표기법')),
    ].filter(Boolean).join('\n\n'),
    keywords: [...kw(get(1, '증감 연산자')), ...kw(get(1, '진수 변환')), ...kw(get(1, '변수 표기법')), '산술 연산자', '관계 연산자', '논리 연산자', '삼항 연산자'],
  },
  {
    language: 'c', title: 'C 제어문',
    content: [
      `## if문\nC: if(조건){} else if(조건){} else{}`,
      `## for문\nC: for(초기식; 조건식; 증감식){ 실행문; }`,
      `## while문\nC: while(조건){}\ndo{}while(조건); → 최소 1번 실행`,
      fmt(get(2, '루프 제어 명령문')),
    ].join('\n\n'),
    keywords: ['if', 'else', 'for', 'while', 'do-while', ...kw(get(2, '루프 제어 명령문'))],
  },
  {
    language: 'c', title: 'C switch문',
    content: fmt(get(2, 'switch문')),
    keywords: kw(get(2, 'switch문')),
  },
  {
    language: 'c', title: 'C 비트연산',
    content: [fmt(get(1, '비트 연산자')), fmt(get(1, '시프트 연산자'))].join('\n\n'),
    keywords: [...kw(get(1, '비트 연산자')), ...kw(get(1, '시프트 연산자'))],
  },
  {
    language: 'c', title: 'C 포인터',
    content: [fmt(get(3, '포인터의 개념')), fmt(get(3, '포인터 변수 사용 예시')), fmt(get(3, '배열과 포인터'))].join('\n\n'),
    keywords: [...kw(get(3, '포인터의 개념')), ...kw(get(3, '배열과 포인터'))],
  },
  {
    language: 'c', title: 'C 문자열 포인터',
    content: `## 문자열과 포인터
char *p = "KOREA";
p → 문자열 첫 주소, *p → 'K'

## 포인터 연산으로 문자 접근
*(p+0)='K', *(p+1)='O', *(p+2)='R', *(p+3)='E', *(p+4)='A'
p+1 → "OREA" (1번째부터 끝까지)

## printf 서식별 출력
%s: 문자열 전체. printf("%s", p) → KOREA
%s+n: n번째부터. printf("%s", p+1) → OREA
%c: 한 문자. printf("%c", *p) → K
%c+n: n번째 문자. printf("%c", *(p+3)) → E

## ASCII 코드 연산
문자는 정수(ASCII)로 저장. 'A'=65, 'a'=97, '0'=48
*p+4 → 'K'+4 = 65+4 = 69 → 'E'

## 문자 배열 vs 문자열 포인터
char arr[] = "Hello"; → 배열, 수정 가능
char *p = "Hello"; → 포인터, 리터럴이라 수정 불가`,
    keywords: ['문자열 포인터', 'char *', 'ASCII', '%s', '%c', '문자 배열'],
  },
  {
    language: 'c', title: 'C 구조체',
    content: [fmt(get(4, '구조체의 개념')), fmt(get(4, '구조체 변수 선언 및 접근')), fmt(get(4, '열거체 (Enum)'))].join('\n\n'),
    keywords: [...kw(get(4, '구조체의 개념')), ...kw(get(4, '구조체 변수 선언 및 접근')), ...kw(get(4, '열거체 (Enum)'))],
  },
  {
    language: 'c', title: 'C 2차원 배열',
    content: [fmt(get(3, '이중 포인터 (더블 포인터)')),
      `## 2차원 배열
int arr[행][열] = {{1,2,3}, {4,5,6}};
arr[0][0]=1, arr[1][2]=6

## 메모리 구조
행 우선 저장: arr[0][0], arr[0][1], ..., arr[1][0], ...

## 포인터와 2차원 배열
arr[i][j] == *(*(arr+i)+j)
arr[i] → i행의 첫 요소 주소`].join('\n\n'),
    keywords: [...kw(get(3, '이중 포인터 (더블 포인터)')), '2차원 배열', '행 우선'],
  },
  {
    language: 'c', title: 'C 함수',
    content: [fmt(get(5, '사용자 정의 함수의 개념')).split('\nPython:')[0],
      fmt(get(5, '재귀 함수 (Recursive Function)')),
      fmt(get(5, '함수 포인터 (C언어)')),
      fmt(get(5, '값에 의한 호출 vs 참조에 의한 호출'))].join('\n\n'),
    keywords: [...kw(get(5, '사용자 정의 함수의 개념')), ...kw(get(5, '재귀 함수 (Recursive Function)')),
      ...kw(get(5, '함수 포인터 (C언어)')), ...kw(get(5, '값에 의한 호출 vs 참조에 의한 호출'))],
  },

  // ========== Java ==========
  {
    language: 'java', title: 'Java 입출력',
    content: `## 출력
System.out.print(): 줄바꿈 없이 출력
System.out.println(): 줄바꿈 포함 출력
System.out.printf(): 서식 지정 출력 (%d, %s, %f 등)

## 입력
Scanner sc = new Scanner(System.in);
sc.nextInt(): 정수, sc.nextLine(): 문자열
sc.next(): 공백 전까지, sc.nextDouble(): 실수`,
    keywords: ['System.out', 'println', 'print', 'printf', 'Scanner', 'nextInt', 'nextLine'],
  },
  {
    language: 'java', title: 'Java 제어문',
    content: `## if문
if(조건) { } else if(조건) { } else { }

## switch문
switch(변수) { case 값: 실행; break; default: 실행; }
정수·문자·String 가능, break 없으면 fall-through

## for문
for(int i=0; i<n; i++) { }
향상된 for: for(int x : arr) { }

## while / do-while
while(조건) { }
do { } while(조건); → 최소 1번 실행`,
    keywords: ['if', 'switch', 'for', 'while', 'do-while', '향상된 for'],
  },
  {
    language: 'java', title: 'Java break/continue',
    content: `## break
반복문 즉시 탈출 (가장 가까운 하나만)
switch에서도 사용 (fall-through 방지)

## continue
현재 반복 건너뛰고 다음 반복으로

## 라벨(label)
중첩 반복문에서 특정 반복문 탈출
outer: for(...) for(...) if(...) break outer;`,
    keywords: ['break', 'continue', 'label'],
  },
  {
    language: 'java', title: 'Java 클래스 기초',
    content: [fmt(get(6, '클래스 정의')), fmt(get(6, '접근 제어자'))].join('\n\n'),
    keywords: [...kw(get(6, '클래스 정의')), ...kw(get(6, '접근 제어자'))],
  },
  {
    language: 'java', title: 'Java 생성자/super/this',
    content: [fmt(get(6, '생성자와 소멸자')), fmt(get(6, '자신 클래스 참조'))].join('\n\n'),
    keywords: [...kw(get(6, '생성자와 소멸자')), ...kw(get(6, '자신 클래스 참조'))],
  },
  {
    language: 'java', title: 'Java 상속',
    content: [fmt(get(6, '상속 (Inheritance)')), fmt(get(6, '오버라이딩 (Overriding)'))].join('\n\n'),
    keywords: [...kw(get(6, '상속 (Inheritance)')), ...kw(get(6, '오버라이딩 (Overriding)'))],
  },
  {
    language: 'java', title: 'Java 추상클래스',
    content: fmt(get(6, '추상 클래스 (Abstract Class)')),
    keywords: kw(get(6, '추상 클래스 (Abstract Class)')),
  },
  {
    language: 'java', title: 'Java String 비교',
    content: `## == vs equals()
==: 참조(주소) 비교
equals(): 값(내용) 비교

## 예시
String a = "hello"; String b = "hello"; String c = new String("hello");
a==b → true (리터럴 풀 같은 객체)
a==c → false (new로 다른 객체)
a.equals(c) → true (내용 동일)

## 주요 String 메서드
length(), charAt(i), substring(a,b), indexOf()
toUpperCase(), toLowerCase(), trim(), replace(a,b)
split("구분자"), contains(), compareTo()`,
    keywords: ['String', 'equals', '==', '참조 비교', '값 비교', 'charAt', 'substring'],
  },
  {
    language: 'java', title: 'Java 인터페이스',
    content: fmt(get(6, '인터페이스 (Interface)')) + `\n\n## 다중 구현
class A implements B, C { }
모든 추상 메서드 반드시 구현`,
    keywords: kw(get(6, '인터페이스 (Interface)')),
  },
  {
    language: 'java', title: 'Java static',
    content: `## static 변수 (클래스 변수)
모든 객체가 공유, 클래스명.변수로 접근, 객체 생성 없이 사용

## static 메서드
클래스명.메서드()로 호출, 인스턴스 변수/메서드 접근 불가
main이 대표적: public static void main(String[] args)`,
    keywords: ['static', '클래스 변수', '클래스 메서드', 'main'],
  },
  {
    language: 'java', title: 'Java 예외처리',
    content: `## try-catch-finally
try { 예외 발생 가능 코드 }
catch(Exception e) { 예외 처리 }
finally { 항상 실행 }

## 주요 예외
ArithmeticException: 0 나눗셈
ArrayIndexOutOfBoundsException: 배열 범위 초과
NullPointerException: null 참조

## throws / throw
throws: 메서드 선언에 예외 전가
throw: 명시적 예외 발생`,
    keywords: ['try', 'catch', 'finally', 'throws', 'throw', 'Exception'],
  },
  {
    language: 'java', title: 'Java 오버로딩',
    content: fmt(get(6, '오버로딩 (Overloading)')) + `\n\n## 오버라이딩과 구분
오버로딩: 같은 클래스, 매개변수 다름 (정적)
오버라이딩: 상속 관계, 같은 시그니처 재정의 (동적)`,
    keywords: kw(get(6, '오버로딩 (Overloading)')),
  },

  // ========== Python ==========
  {
    language: 'python', title: 'Python 기초',
    content: [fmt(get(7, 'Python의 특징')), fmt(get(7, 'Python 자료형 개요')), fmt(get(7, 'Tuple (튜플)'))].join('\n\n'),
    keywords: [...kw(get(7, 'Python의 특징')), ...kw(get(7, 'Python 자료형 개요')), ...kw(get(7, 'Tuple (튜플)'))],
  },
  {
    language: 'python', title: 'Python 제어문',
    content: `## if문
if 조건:  /  elif 조건:  /  else:
들여쓰기로 블록 구분

## for문
for 변수 in 반복가능객체:
반복 가능: range, 리스트, 문자열 등

## while문
while 조건:  (do-while 없음)

## break / continue / pass
break: 반복문 탈출
continue: 다음 반복으로
pass: 빈 블록 자리 채움`,
    keywords: ['if', 'elif', 'for', 'while', 'break', 'continue', 'pass', '들여쓰기'],
  },
  {
    language: 'python', title: 'Python Range',
    content: `## range 함수
range(끝): 0 ~ 끝-1
range(시작, 끝): 시작 ~ 끝-1
range(시작, 끝, 증감): 증감만큼

## 예시
range(5) → 0,1,2,3,4
range(1,6) → 1,2,3,4,5
range(0,10,2) → 0,2,4,6,8
range(10,0,-1) → 10,9,...,1

list(range(5)) → [0,1,2,3,4]`,
    keywords: ['range', '시작', '끝', '증감'],
  },
  {
    language: 'python', title: 'Python 문자열',
    content: `## 문자열 생성
'hello' 또는 "hello" 또는 '''여러줄'''

## 연산
+: 연결 "a"+"b"→"ab"
*: 반복 "a"*3→"aaa"
in: 포함 "h" in "hello"→True

## 인덱싱
s[0]: 첫 글자, s[-1]: 마지막

## 주요 메서드
len(), upper(), lower(), strip()
split("구분자"), replace(a,b)
find("문자"), count("문자")`,
    keywords: ['문자열', 'split', 'replace', 'upper', 'lower', 'find'],
  },
  {
    language: 'python', title: 'Python 슬라이싱',
    content: fmt(get(7, '리스트 슬라이싱')),
    keywords: kw(get(7, '리스트 슬라이싱')),
  },
  {
    language: 'python', title: 'Python 리스트',
    content: fmt(get(7, 'List (리스트)')) + `\n\n## 리스트 컴프리헨션
[표현식 for 변수 in 반복가능 if 조건]
[x*2 for x in range(5)] → [0,2,4,6,8]`,
    keywords: [...kw(get(7, 'List (리스트)')), '리스트 컴프리헨션'],
  },
  {
    language: 'python', title: 'Python 세트/딕셔너리',
    content: [fmt(get(7, 'Dictionary (딕셔너리)')), fmt(get(7, 'Set (세트)'))].join('\n\n'),
    keywords: [...kw(get(7, 'Dictionary (딕셔너리)')), ...kw(get(7, 'Set (세트)'))],
  },
  {
    language: 'python', title: 'Python 람다식',
    content: `## 람다 함수
lambda 매개변수: 표현식 (이름 없는 한 줄 함수)

add = lambda a, b: a + b → add(3,5)=8

## map/filter와 함께
list(map(lambda x: x*2, [1,2,3])) → [2,4,6]
list(filter(lambda x: x>2, [1,2,3,4])) → [3,4]

## sorted와 함께
sorted(리스트, key=lambda x: x[1])`,
    keywords: ['lambda', '람다', 'map', 'filter', 'sorted'],
  },
  {
    language: 'python', title: 'Python 함수',
    content: `## 함수 정의
def 함수명(매개변수):
    return 반환값

## 기본값 매개변수
def greet(name="world"): → greet()="Hello world"

## 가변 매개변수
*args: 여러 값 → 튜플
**kwargs: 키워드 인자 → 딕셔너리

## 전역/지역 변수
함수 안: 지역, 함수 밖: 전역
함수 안에서 전역 수정: global 키워드`,
    keywords: ['def', 'return', '*args', '**kwargs', 'global', '지역 변수', '전역 변수'],
  },
  {
    language: 'python', title: 'Python 클래스',
    content: `## 클래스 정의
class 클래스명:
    def __init__(self, 매개변수):
        self.변수 = 값

## 상속
class 자식(부모):
    super().__init__()

## 오버라이딩
같은 이름 메서드 재정의 → 자동 적용

## 다중 상속
class C(A, B): → 가능 (Java와 다름)`,
    keywords: ['class', '__init__', 'self', 'super', '상속', '다중 상속'],
  },
  {
    language: 'python', title: 'Python 비트연산',
    content: `## 비트 연산자
& (AND), | (OR), ^ (XOR), ~ (NOT)
<< (왼쪽 시프트), >> (오른쪽 시프트)

## 정수 나눗셈 (주의!)
//: 정수 나눗셈(몫). 7//2→3
/: 실수 나눗셈. 7/2→3.5
%: 나머지. 7%2→1

// 는 비트연산이 아님!`,
    keywords: ['비트 연산', '//', '정수 나눗셈', '&', '|', '^'],
  },

  // ========== 공통 ==========
  {
    language: 'common', title: '프로그래밍 언어 활용 - 개요',
    content: get(8, '프로그래밍 언어 분류 (실행 방식)')?.body || '',
    keywords: kw(get(8, '프로그래밍 언어 분류 (실행 방식)')),
  },
  {
    language: 'common', title: '프로그래밍 언어 분류 및 특징',
    content: sec[8].map(c => fmt(c)).join('\n\n'),
    keywords: sec[8].flatMap(c => c.keywords || []),
  },
  {
    language: 'common', title: '라이브러리',
    content: sec[9].map(c => fmt(c)).join('\n\n'),
    keywords: sec[9].flatMap(c => c.keywords || []),
  },
  {
    language: 'common', title: '객체지향 프로그래밍',
    content: sec[10].map(c => fmt(c)).join('\n\n'),
    keywords: sec[10].flatMap(c => c.keywords || []),
  },
];

async function main() {
  // 기존 coding_theory 전체 삭제
  console.log('기존 coding_theory 삭제...');
  const { error: delErr } = await supabase.from('coding_theory').delete().neq('id', 0);
  if (delErr) { console.error('삭제 실패:', delErr.message); return; }

  console.log(`\n${theories.length}개 이론 삽입 시작...\n`);

  for (let i = 0; i < theories.length; i++) {
    const t = theories[i];
    const { error } = await supabase.from('coding_theory').insert({
      language: t.language,
      title: t.title,
      content: t.content,
      keywords: t.keywords,
      display_order: i + 1,
      is_active: true,
    });
    if (error) console.error(`실패: ${t.title} - ${error.message}`);
    else console.log(`[${t.language.padEnd(6)}] ${t.title}`);
  }

  console.log(`\n완료: ${theories.length}건`);
}

main();
