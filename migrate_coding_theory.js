const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(
  'https://rudjuoczjqadasgzogzk.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ1ZGp1b2N6anFhZGFzZ3pvZ3prIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MjQxNTI2NiwiZXhwIjoyMDk3OTkxMjY2fQ.Y6oa3N0f2Yrq6IDHbjrbaeDw0gLxYgC_zNh3E2RXL8g'
);

const newTheories = [
  // === C 세부 이론 ===
  {
    language: 'c', title: 'C 연산자',
    content: `## 산술 연산자
+: 덧셈, -: 뺄셈, *: 곱셈, /: 나눗셈(몫), %: 나머지(모듈러)
정수끼리 나누면 정수 결과: 7/2=3, 7%2=1

## 관계 연산자
>, <, >=, <=, ==(같다), !=(다르다)
결과는 참(1) 또는 거짓(0)

## 논리 연산자
&&(AND): 둘 다 참이면 참
||(OR): 하나라도 참이면 참
!(NOT): 참↔거짓 반전

## 대입 연산자
=, +=, -=, *=, /=, %=
a += 3 → a = a + 3

## 삼항 연산자
조건식 ? 참일때값 : 거짓일때값
int max = (a > b) ? a : b;

## 연산자 우선순위
단항 → 산술 → 시프트 → 관계 → 비트 → 논리 → 삼항 → 대입
괄호()가 가장 높음`,
    keywords: '["산술 연산자", "관계 연산자", "논리 연산자", "삼항 연산자", "대입 연산자", "연산자 우선순위"]',
  },
  {
    language: 'c', title: 'C switch문',
    content: `## switch문 구조
switch(변수) {
  case 값1: 실행문; break;
  case 값2: 실행문; break;
  default: 실행문;
}

## fall-through
break가 없으면 다음 case로 계속 실행
switch(3) { case 3: c=0; case 4: c+=3; case 5: c-=10; }
→ case 3부터 아래로 전부 실행

## 주의사항
1. 정수·문자형만 가능 (실수/문자열 불가)
2. case 값은 상수만 가능 (변수 불가)
3. default는 어디에나 위치 가능
4. Python에는 switch 없음 (3.10부터 match-case)`,
    keywords: '["switch", "case", "break", "default", "fall-through", "match-case"]',
  },
  {
    language: 'c', title: 'C 비트연산',
    content: `## 비트 연산자
& (AND): 둘 다 1이면 1. 5&3 → 0101&0011=0001 → 1
| (OR): 하나라도 1이면 1. 5|3 → 0101|0011=0111 → 7
^ (XOR): 다르면 1. 5^3 → 0101^0011=0110 → 6
~ (NOT): 비트 반전. ~5 → ~0101

## 시프트 연산자
<< (왼쪽): x<<n = x×2^n. 3<<2 = 3×4 = 12
>> (오른쪽): x>>n = x÷2^n. 12>>2 = 12÷4 = 3

## 비트 마스킹 활용
특정 비트 확인: n & (1<<k) → k번째 비트가 1인지 확인
특정 비트 설정: n | (1<<k) → k번째 비트를 1로
특정 비트 해제: n & ~(1<<k) → k번째 비트를 0으로`,
    keywords: '["비트 연산자", "&", "|", "^", "~", "<<", ">>", "AND", "OR", "XOR", "NOT", "시프트", "비트 마스킹"]',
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
%s: 문자열 전체 출력. printf("%s", p) → KOREA
%s+n: n번째부터 출력. printf("%s", p+1) → OREA
%c: 한 문자 출력. printf("%c", *p) → K
%c+n: n번째 문자. printf("%c", *(p+3)) → E

## ASCII 코드 연산
문자는 정수(ASCII)로 저장. 'A'=65, 'a'=97, '0'=48
*p+4 → 'K'+4 = 65+4 = 69 → 'E' (아스키 덧셈, 문자열 이동 아님)

## 문자 배열 vs 문자열 포인터
char arr[] = "Hello"; → 배열, 내용 수정 가능
char *p = "Hello"; → 포인터, 리터럴이라 수정 불가`,
    keywords: '["문자열 포인터", "char *", "ASCII", "%s", "%c", "문자 배열"]',
  },
  {
    language: 'c', title: 'C 2차원 배열',
    content: `## 2차원 배열 선언
int arr[행][열] = {{1,2,3}, {4,5,6}};
arr[0][0]=1, arr[0][1]=2, arr[1][0]=4

## 메모리 구조
행 우선 저장: arr[0][0], arr[0][1], arr[0][2], arr[1][0], ...

## 포인터와 2차원 배열
arr → 첫 행의 주소 (&arr[0])
arr[i] → i행의 첫 요소 주소 (&arr[i][0])
*(arr[i]+j) == arr[i][j]
*(*(arr+i)+j) == arr[i][j]

## 2차원 배열 순회
for(i=0; i<행; i++)
  for(j=0; j<열; j++)
    printf("%d ", arr[i][j]);

## 함수에 전달
void func(int arr[][3], int rows)
열 크기는 반드시 명시해야 함`,
    keywords: '["2차원 배열", "행", "열", "행 우선", "다차원 배열"]',
  },

  // === Java 세부 이론 ===
  {
    language: 'java', title: 'Java 입출력',
    content: `## 출력
System.out.print(): 줄바꿈 없이 출력
System.out.println(): 줄바꿈 포함 출력
System.out.printf(): 서식 지정 출력 (%d, %s, %f 등)

## 입력
Scanner sc = new Scanner(System.in);
sc.nextInt(): 정수 입력
sc.nextLine(): 문자열 한 줄 입력
sc.next(): 공백 전까지 문자열 입력
sc.nextDouble(): 실수 입력`,
    keywords: '["System.out", "println", "print", "printf", "Scanner", "nextInt", "nextLine"]',
  },
  {
    language: 'java', title: 'Java 제어문',
    content: `## if문
if(조건) { } else if(조건) { } else { }

## switch문
switch(변수) { case 값: 실행; break; default: 실행; }
정수·문자·문자열(String) 가능, break 없으면 fall-through

## for문
for(int i=0; i<n; i++) { }
향상된 for: for(int x : arr) { } → 배열 순회

## while / do-while
while(조건) { }
do { } while(조건); → 최소 1번 실행`,
    keywords: '["if", "switch", "for", "while", "do-while", "향상된 for"]',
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
outer:
for(int i=0; i<3; i++)
  for(int j=0; j<3; j++)
    if(j==1) break outer; → 바깥 for 탈출`,
    keywords: '["break", "continue", "label", "반복문 탈출"]',
  },
  {
    language: 'java', title: 'Java 생성자/super/this',
    content: `## 생성자
클래스명과 동일, 반환형 없음, 객체 생성 시 자동 호출
기본 생성자: 매개변수 없는 생성자 (미작성 시 자동 제공, 다른 생성자 있으면 자동 제공 안됨)
오버로딩 가능: 매개변수 다른 여러 생성자

## this
현재 객체 자신을 참조
this.변수: 멤버 변수 접근 (매개변수와 이름 같을 때)
this(): 같은 클래스의 다른 생성자 호출 (첫 줄에서만)

## super
부모 클래스를 참조
super.변수: 부모 멤버 접근
super(): 부모 생성자 호출 (첫 줄에서만, 미작성 시 자동 호출)`,
    keywords: '["생성자", "Constructor", "this", "super", "기본 생성자", "오버로딩"]',
  },
  {
    language: 'java', title: 'Java 상속',
    content: `## 상속 선언
class 자식 extends 부모 { }
자식은 부모의 변수·메서드 사용 가능

## 단일 상속
Java는 클래스 다중 상속 불가 (extends 하나만)
다중 구현은 가능: implements A, B

## 형 변환 (캐스팅)
업캐스팅: 부모타입 = new 자식(); → 자동, 부모 메서드만 접근
다운캐스팅: 자식타입 = (자식)부모변수; → 명시적 캐스팅 필요

## 오버라이딩된 메서드
업캐스팅해도 오버라이딩된 메서드는 자식 것 실행 (동적 바인딩)
A b = new B(); b.paint(); → B의 paint() 실행`,
    keywords: '["상속", "extends", "업캐스팅", "다운캐스팅", "동적 바인딩", "오버라이딩"]',
  },
  {
    language: 'java', title: 'Java 추상클래스',
    content: `## 추상 클래스
abstract class 클래스명 { abstract 반환형 메서드명(); }
추상 메서드: 본문 없이 선언만, 자식이 반드시 구현
자체 객체 생성 불가 (new 불가)

## 일반 메서드 포함 가능
추상 클래스에 일반 메서드도 있을 수 있음
abstract class Animal { void breathe() {} abstract void sound(); }

## 인터페이스와 차이
추상 클래스: 단일 상속, 일반 메서드 가능, 멤버 변수 가능
인터페이스: 다중 구현, 추상 메서드+상수만, default 메서드(Java 8+)`,
    keywords: '["추상 클래스", "abstract", "추상 메서드", "인터페이스", "다중 구현"]',
  },
  {
    language: 'java', title: 'Java String 비교',
    content: `## == vs equals()
==: 참조(주소) 비교. 같은 객체인지
equals(): 값(내용) 비교. 같은 문자열인지

## 예시
String a = "hello";
String b = "hello";
String c = new String("hello");
a == b → true (리터럴 풀에서 같은 객체)
a == c → false (new로 다른 객체)
a.equals(c) → true (내용 동일)

## 주요 String 메서드
length(), charAt(i), substring(a,b), indexOf("문자열")
toUpperCase(), toLowerCase(), trim(), replace(a,b)
split("구분자"), contains("문자열"), compareTo("문자열")`,
    keywords: '["String", "equals", "==", "참조 비교", "값 비교", "charAt", "substring"]',
  },
  {
    language: 'java', title: 'Java 인터페이스',
    content: `## 인터페이스 정의
interface 인터페이스명 { 반환형 메서드명(); }
모든 메서드는 public abstract (생략 가능)
모든 변수는 public static final (상수)

## 구현
class 클래스 implements 인터페이스 { 메서드 구현 }
모든 추상 메서드 반드시 구현

## 다중 구현
class A implements B, C { } → 여러 인터페이스 구현 가능
다중 상속의 대안

## default 메서드 (Java 8+)
interface에 본문 있는 메서드 정의 가능
default void method() { }`,
    keywords: '["인터페이스", "interface", "implements", "다중 구현", "default 메서드", "상수"]',
  },
  {
    language: 'java', title: 'Java static',
    content: `## static 변수 (클래스 변수)
모든 객체가 공유, 클래스명.변수로 접근
객체 생성 없이 사용 가능

## static 메서드
객체 생성 없이 호출: 클래스명.메서드()
static 메서드에서 인스턴스 변수/메서드 접근 불가
main 메서드가 대표적: public static void main(String[] args)

## static 블록
클래스 로딩 시 1회 실행, 초기화 용도
static { 초기화 코드; }`,
    keywords: '["static", "클래스 변수", "클래스 메서드", "static 블록", "main"]',
  },
  {
    language: 'java', title: 'Java 예외처리',
    content: `## try-catch-finally
try { 예외 발생 가능 코드 }
catch(Exception e) { 예외 처리 }
finally { 항상 실행 (생략 가능) }

## 주요 예외 클래스
ArithmeticException: 0으로 나눗셈
ArrayIndexOutOfBoundsException: 배열 범위 초과
NullPointerException: null 참조
ClassCastException: 잘못된 형변환
NumberFormatException: 숫자 변환 실패

## throws
메서드 선언에 예외 전가: void method() throws Exception { }

## throw
명시적 예외 발생: throw new Exception("메시지");`,
    keywords: '["try", "catch", "finally", "throws", "throw", "Exception", "예외처리"]',
  },
  {
    language: 'java', title: 'Java 오버로딩',
    content: `## 오버로딩 (Overloading)
같은 이름 메서드를 매개변수 다르게 여러 개 정의
컴파일 시 결정 (정적 다형성)

## 조건
1. 메서드 이름 동일
2. 매개변수 타입·개수·순서 중 하나 이상 다름
3. 반환형만 다른 것은 오버로딩 아님

## 예시
int add(int a, int b) { return a+b; }
double add(double a, double b) { return a+b; }
int add(int a, int b, int c) { return a+b+c; }

## 오버라이딩과 구분
오버로딩: 같은 클래스, 매개변수 다름 (정적)
오버라이딩: 상속 관계, 매개변수 동일 재정의 (동적)`,
    keywords: '["오버로딩", "Overloading", "정적 다형성", "매개변수", "오버라이딩"]',
  },

  // === Python 세부 이론 ===
  {
    language: 'python', title: 'Python 제어문',
    content: `## if문
if 조건:
    실행문
elif 조건:
    실행문
else:
    실행문
들여쓰기(indentation)로 블록 구분 (중괄호 없음)

## for문
for 변수 in 반복가능객체:
    실행문
반복 가능: range, 리스트, 문자열, 튜플 등

## while문
while 조건:
    실행문
do-while 없음

## break / continue
break: 반복문 탈출
continue: 다음 반복으로 건너뛰기

## pass
아무것도 안 하는 문장, 빈 블록 자리 채움용`,
    keywords: '["if", "elif", "else", "for", "while", "break", "continue", "pass", "들여쓰기"]',
  },
  {
    language: 'python', title: 'Python Range',
    content: `## range 함수
range(끝): 0 ~ 끝-1
range(시작, 끝): 시작 ~ 끝-1
range(시작, 끝, 증감): 시작 ~ 끝-1, 증감만큼

## 예시
range(5) → 0,1,2,3,4
range(1,6) → 1,2,3,4,5
range(0,10,2) → 0,2,4,6,8
range(10,0,-1) → 10,9,8,...,1
range(5,0,-2) → 5,3,1

## 리스트 변환
list(range(5)) → [0,1,2,3,4]

## for문에서 활용
for i in range(3): → i=0,1,2
for i in range(1,4): → i=1,2,3`,
    keywords: '["range", "시작", "끝", "증감", "for"]',
  },
  {
    language: 'python', title: 'Python 문자열',
    content: `## 문자열 생성
작은따옴표: 'hello'
큰따옴표: "hello"
삼중따옴표: '''여러줄''' 또는 """여러줄"""

## 문자열 연산
+: 연결. "a"+"b" → "ab"
*: 반복. "a"*3 → "aaa"
in: 포함 여부. "h" in "hello" → True

## 인덱싱
s[0]: 첫 글자, s[-1]: 마지막 글자

## 주요 메서드
len(s): 길이
s.upper() / s.lower(): 대/소문자
s.strip(): 양쪽 공백 제거
s.split("구분자"): 분리 → 리스트
s.replace(a,b): 치환
s.find("문자"): 위치 반환 (-1: 없음)
s.count("문자"): 개수`,
    keywords: '["문자열", "String", "인덱싱", "split", "replace", "upper", "lower", "strip"]',
  },
  {
    language: 'python', title: 'Python 슬라이싱',
    content: `## 슬라이싱 기본
리스트[시작:끝] → 시작 ~ 끝-1
리스트[시작:끝:증감] → 증감만큼 건너뛰기

## 인덱스 규칙
양수: 0부터 (왼→오)
음수: -1부터 (오→왼)

## 예시 (a = [0,1,2,3,4,5])
a[1:4] → [1,2,3]
a[:3] → [0,1,2] (처음~2)
a[3:] → [3,4,5] (3~끝)
a[-1] → 5
a[-3:] → [3,4,5]
a[::2] → [0,2,4] (2칸씩)
a[::-1] → [5,4,3,2,1,0] (역순)
a[1:5:2] → [1,3]

## 문자열에도 동일 적용
s = "PYTHON"
s[0:3] → "PYT"
s[::-1] → "NOHTYP"`,
    keywords: '["슬라이싱", "Slicing", "인덱스", "음수 인덱스", "역순", "[::-1]"]',
  },
  {
    language: 'python', title: 'Python 리스트',
    content: `## 리스트 생성
a = [1, 2, 3] 또는 a = list()

## 주요 메서드
a.append(값): 끝에 추가
a.insert(인덱스, 값): 특정 위치 삽입
a.remove(값): 첫 번째 해당 값 삭제
a.pop(): 마지막 요소 꺼내기, pop(i): i번째 꺼내기
a.sort(): 오름차순 정렬 (reverse=True → 내림차순)
a.reverse(): 역순
len(a): 길이
a.index(값): 위치 반환
a.count(값): 개수

## 리스트 컴프리헨션
[표현식 for 변수 in 반복가능 if 조건]
[x*2 for x in range(5)] → [0,2,4,6,8]
[x for x in range(10) if x%2==0] → [0,2,4,6,8]`,
    keywords: '["리스트", "List", "append", "insert", "remove", "pop", "sort", "리스트 컴프리헨션"]',
  },
  {
    language: 'python', title: 'Python 세트/딕셔너리',
    content: `## 딕셔너리 (Dictionary)
d = {"name": "홍길동", "age": 20}
d["name"] → "홍길동"
d["addr"] = "서울" → 추가
del d["age"] → 삭제
d.keys(), d.values(), d.items()
d.get("key", 기본값) → 없으면 기본값 반환

## 세트 (Set)
s = {1, 2, 3} 또는 s = set([1,2,3])
중복 자동 제거, 순서 없음

s.add(값): 추가
s.remove(값): 삭제 (없으면 에러)
s.discard(값): 삭제 (없어도 에러 없음)

## 집합 연산
합집합: s1 | s2 또는 s1.union(s2)
교집합: s1 & s2 또는 s1.intersection(s2)
차집합: s1 - s2 또는 s1.difference(s2)`,
    keywords: '["딕셔너리", "Dictionary", "세트", "Set", "합집합", "교집합", "차집합", "keys", "values"]',
  },
  {
    language: 'python', title: 'Python 람다식',
    content: `## 람다 함수
lambda 매개변수: 표현식
이름 없는 한 줄 함수

## 예시
add = lambda a, b: a + b
add(3, 5) → 8

## map과 함께
list(map(lambda x: x*2, [1,2,3])) → [2,4,6]

## filter와 함께
list(filter(lambda x: x>2, [1,2,3,4])) → [3,4]

## sorted와 함께
sorted(리스트, key=lambda x: x[1]) → 두 번째 요소 기준 정렬

## 삼항 연산 in 람다
f = lambda x: "양수" if x>0 else "음수"`,
    keywords: '["lambda", "람다", "map", "filter", "sorted", "익명 함수"]',
  },
  {
    language: 'python', title: 'Python 함수',
    content: `## 함수 정의
def 함수명(매개변수):
    실행문
    return 반환값

## 기본값 매개변수
def greet(name="world"):
    print("Hello", name)
greet() → "Hello world"

## 가변 매개변수
*args: 여러 값을 튜플로 받음
**kwargs: 키워드 인자를 딕셔너리로 받음

## 반환값
return 없으면 None 반환
여러 값 반환: return a, b → 튜플로 반환

## 전역/지역 변수
함수 안: 지역 변수 (함수 끝나면 소멸)
함수 밖: 전역 변수
함수 안에서 전역 변수 수정: global 키워드`,
    keywords: '["def", "return", "매개변수", "*args", "**kwargs", "global", "지역 변수", "전역 변수"]',
  },
  {
    language: 'python', title: 'Python 클래스',
    content: `## 클래스 정의
class 클래스명:
    def __init__(self, 매개변수):
        self.변수 = 값
    def 메서드(self):
        실행문

## 객체 생성
obj = 클래스명(인자)
obj.변수, obj.메서드()

## 상속
class 자식(부모):
    def __init__(self):
        super().__init__()

## 오버라이딩
부모 메서드와 같은 이름으로 재정의 → 자동 적용

## 다중 상속
class C(A, B): → 가능 (Java와 다름)
MRO(Method Resolution Order)로 호출 순서 결정`,
    keywords: '["class", "__init__", "self", "super", "상속", "오버라이딩", "다중 상속", "MRO"]',
  },
  {
    language: 'python', title: 'Python 비트연산',
    content: `## 비트 연산자
& (AND): 5&3 → 1
| (OR): 5|3 → 7
^ (XOR): 5^3 → 6
~ (NOT): ~5 → -6
<< (왼쪽 시프트): 3<<2 → 12
>> (오른쪽 시프트): 12>>2 → 3

## 정수 나눗셈 연산자 (주의!)
// : 정수 나눗셈 (몫). 7//2 → 3
/ : 실수 나눗셈. 7/2 → 3.5
%: 나머지. 7%2 → 1

## // 와 비트연산 구분
print(x // y) → 정수 나눗셈 (비트연산 아님!)
print(x & y) → 비트 AND`,
    keywords: '["비트 연산", "&", "|", "^", "~", "<<", ">>", "//", "정수 나눗셈"]',
  },
];

async function main() {
  const { data: existing } = await supabase.from('coding_theory').select('id').order('id', { ascending: false }).limit(1);
  let order = existing && existing.length > 0 ? existing[0].id + 1 : 12;

  console.log('코딩 이론 추가 시작...\n');

  for (const t of newTheories) {
    const { error } = await supabase.from('coding_theory').insert({
      language: t.language,
      title: t.title,
      content: t.content,
      keywords: JSON.parse(t.keywords),
      display_order: order++,
      is_active: true,
    });
    if (error) console.error(`실패: ${t.title} - ${error.message}`);
    else console.log(`추가: [${t.language}] ${t.title}`);
  }

  console.log(`\n완료: ${newTheories.length}건`);
}

main();
