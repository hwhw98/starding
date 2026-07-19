-- hist_coding_quiz: instruction(지시문) / code(코드 본문) 컬럼 추가 + 기존 question 텍스트를 분리해서 백필
-- 프론트엔드(App)의 정규식 기반 지시문/코드 자동분리 로직을 대체하기 위한 구조적 수정.
-- 기존 question 컬럼은 원본 보존용으로 그대로 둠(삭제하지 않음).

BEGIN;

ALTER TABLE hist_coding_quiz ADD COLUMN IF NOT EXISTS instruction TEXT;
ALTER TABLE hist_coding_quiz ADD COLUMN IF NOT EXISTS code TEXT;

UPDATE hist_coding_quiz SET instruction = $$다음은 C언어로 작성된 코드이다. 코드의 실행 결과를 쓰시오. (단, 출력문의 출력 서식을 준수하시오.)$$, code = $$#include <stdio.h>

void align(int a[]) {
    int temp;  // 값 교환용 임시 변수

    for (int i = 0; i < 4; i++) {              // 전체 4회 반복
        for (int j = 0; j < 4 - i; j++) {     // 인접 비교
            if (a[j] > a[j + 1]) {           // 앞 값이 크면 교환
                temp = a[j];
                a[j] = a[j + 1];
                a[j + 1] = temp;
            }
        }
    }
}

main() {
    int a[] = {85, 75, 50, 100, 95};  // 초기 배열

    align(a);  // 버블 정렬 수행

    for (int i = 0; i < 5; i++)
        printf("%d ", a[i]);  // 정렬된 배열 출력
}$$ WHERE id = 1;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어로 작성된 코드이다. 코드의 실행 결과를 쓰시오. (단, 출력문의 출력 서식을 준수하시오.)$$, code = $$#include <stdio.h>

main() {
   int c = 1;              // 초기값 c = 1

   switch (3) {            // 3에 해당하는 case부터 실행 (break 없음 → 아래로 계속 실행)
      case 1: c += 3;      
      case 2: c++;         
      case 3: c = 0;       // c = 0
      case 4: c += 3;      // c = 3
      case 5: c -= 10;     // c = -7
      default: c--;        // c = -8
   }

   printf("%d", c);        // 최종 값 출력
}$$ WHERE id = 2;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java언어로 작성된 코드이다. 코드의 실행 결과를 쓰시오. (단, 출력문의 출력 서식을 준수하시오.)$$, code = $$public class Test {
   static int[] arr() {
     int a[] = new int[4];   // 길이 4 배열 생성 (초기값 0)
     int b = a.length;       // b = 4
     
     for(int i = 0; i < b; i++)
        a[i] = i;            // a[0]=0, a[1]=1, a[2]=2, a[3]=3
     
     return a;               // 배열 반환
  }

  public static void main(String[] args) {
     int a[] = arr();        // {0,1,2,3} 반환받음
     
     for(int i = 0; i < a.length; i++)
        System.out.print(a[i] + " ");  // 배열 출력
  }
}$$ WHERE id = 3;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬(Python) 스크립트의 실행 결과를 적으시오.$$, code = $$>>> asia={"한국", "중국", "일본"}   # 집합 생성 (순서 없음)
>>> asia.add("베트남")             # 추가
>>> asia.add("중국")               # 이미 존재 → 변화 없음
>>> asia.remove("일본")           # 제거
>>> asia.update(["홍콩", "한국", "태국"])  # 한국은 이미 있음 → 추가 안됨
>>> print(asia)$$ WHERE id = 4;
UPDATE hist_coding_quiz SET instruction = $$다음에 제시된 자바(Java) 프로그램이 [처리 결과]와 같은 결과를 출력할 때, 자바 프로그램의 ( ? )에 들어갈 표현을 대소문자를 구별하여 쓰시오.$$, code = $$class Parent {
    void show() {
        System.out.println("Parent");
    }
}

class Child extends Parent {
    void show() {
        System.out.println("Child");
    }
}

public class Exam {
    public static void main(String[] args) {
        Parent pa = ( ? ) Child();  // Child 객체를 Parent 타입으로 형변환하는 부분
        pa.show();                  // 오버라이딩된 Child의 show() 실행
    }
}

[처리결과] 
Child$$ WHERE id = 5;
UPDATE hist_coding_quiz SET instruction = $$다음 자바(Java) 프로그램을 실행한 출력 결과를 쓰시오.$$, code = $$class A {
  int a;

  public A(int n) {
      a = n;                 // a에 10 저장
  }

  public void print() {
    System.out.println("a=" + a);   // a 값 출력
  }
}

class B extends A {
  public B(int n) {
    super(n);               // 부모 생성자 A(10) 호출 → a = 10
    super.print();          // 부모 클래스의 print() 직접 호출
  }
}

public class Exam {
  public static void main(String[] args) {
    B obj = new B(10);      // 객체 생성 시 B 생성자 실행
  }
}$$ WHERE id = 6;
UPDATE hist_coding_quiz SET instruction = $$다음의 출력 결과를 쓰시오.$$, code = $$#include <stdio.h>
void main() {
    int c = 0;   // c는 0으로 초기화
    int i = 0;

    while(i < 10) {
        i++;      // i는 1~10까지 증가
        c *= i;   // 항상 0 * i → 결과는 계속 0
    }

    printf("%d", c);
}$$ WHERE id = 7;
UPDATE hist_coding_quiz SET instruction = $$다음의 출력 결과를 쓰시오.$$, code = $$public class Test{
    public static void main(String []args){
        int i=0;
        int sum=0;

        while (i<10){
            i++;
            if(i%2==1)   // i가 홀수이면
              continue;  // 아래 sum += i 실행 안 하고 다음 반복으로 넘어감

            sum += i;    // 짝수일 때만 누적
        }

        System.out.print(sum);
    }
}$$ WHERE id = 8;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 소스 코드이다. 출력 결과를 쓰시오.$$, code = $$#include <stdio.h>

int r1(){
    return 4;              // 4 반환
}

int r10(){
    return (30 + r1());    // 30 + 4 = 34
}

int r100(){
    return (200 + r10());  // 200 + 34 = 234
}

int main(){
    printf("%d\n", r100());  // r100() 결과 출력
    return 0;
}$$ WHERE id = 9;
UPDATE hist_coding_quiz SET instruction = $$다음은 자바(Java) 코드이다. 출력 결과를 쓰시오.$$, code = $$class Vehicle {
    private String name;

    public void setName(String val) {
        name = val;   // name = "Spark"
    }

    public String getName() {
        return "vehicle name:" + name;  // 문자열 반환
    }
}

class Car extends Vehicle {
    public Car(String val) {
        setName(val);  // 부모의 name에 값 저장
    }
}

public class Main {
    public static void main(String[] args) {
        Vehicle obj = new Car("Spark");  // 업캐스팅
        System.out.println(obj.getName());
    }
}$$ WHERE id = 10;
UPDATE hist_coding_quiz SET instruction = $$다음은 자바(Java) 코드이다. 출력 결과를 쓰시오.$$, code = $$public class Test{
    public static void main(String []args){
        int i=0;
        int sum=0;

        while (i < 10){
            i++;                  // i: 1 ~ 10 증가

            if(i % 2 == 1)
              continue;          // 홀수면 sum 더하지 않고 건너뜀

            sum += i;            // 짝수만 누적
        }

        System.out.print(sum);
    }
}$$ WHERE id = 11;
UPDATE hist_coding_quiz SET instruction = $$다음은 n이 10일 때, 10을 2진수로 변환하는 자바 소스 코드이다. A, B 괄호 안에 알맞은 값을 적으시오.$$, code = $$class good {
    public static void main (String[] args) {
        int[] a = new int[8];
        int i = 0; 
        int n = 10;

        while (  A  ) {              // A: n이 0이 될 때까지 반복
            a[i++] = (  B  );        // B: 2로 나눈 나머지 저장 (2진수 변환)
            n /= 2;                  // n을 2로 나눔
        }

        for(i = 7; i >= 0; i--){
            System.out.print(a[i]);  // 역순 출력 (2진수 형태 완성)
        }
    }
}$$ WHERE id = 12;
UPDATE hist_coding_quiz SET instruction = $$다음은 자바 소스 코드이다. 출력 결과를 보고 괄호 A, B에 알맞은 값을 적으시오.$$, code = $$public class good {
    public static void main(String[] args) {

    int[][] a = new int[(  괄호A  )][(  괄호 B  )];   // A: 3행, B: 5열 배열 생성

    for(int i = 0; i < 3; i++){   // 행 반복 (0~2)
        for(int j = 0; j < 5; j++){ // 열 반복 (0~4)

            a[i][j] = j * 3 + (i + 1);  // 값 생성 규칙
            System.out.print(a[i][j] + " "); // 값 출력
        }
        System.out.println(); // 줄바꿈
      }
   }
}


[출력 결과] 
1 4 7 10 13
2 5 8 11 14
3 6 9 12 15$$ WHERE id = 13;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬 소스 코드이다. 출력 결과를 쓰시오.$$, code = $$lol = [[1,2,3],[4,5],[6,7,8,9]]

print(lol[0])        # 첫 번째 리스트 출력
print(lol[2][1])     # 세 번째 리스트의 두 번째 값

for sub in lol:
    for item in sub:
        print(item, end='')   # 줄 없이 이어서 출력
    print()                   # 줄바꿈$$ WHERE id = 14;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 소스 코드이다. 출력 값을 쓰시오.$$, code = $$#include <stdio.h>

int main() {
   char *p = "KOREA";   // 문자열의 시작 주소를 p가 가리킴

   printf("%s\n", p);       // 문자열 전체 출력 → KOREA
   printf("%s\n", p + 3);   // 3칸 뒤 주소부터 출력 → EA
   printf("%c\n", *p);      // 첫 번째 문자 출력 → K
   printf("%c\n", *(p + 3)); // 4번째 문자 출력 → E
   printf("%c\n", *p + 2);   // 'K'의 ASCII 코드에 2를 더함 → M

   return 0;
}$$ WHERE id = 15;
UPDATE hist_coding_quiz SET instruction = $$다음은 자바(Java) 소스 코드이다. 출력 결과를 쓰시오.$$, code = $$class Parent {
  public int compute(int num){
    if(num <= 1) return num;        // 종료 조건
    return compute(num-1) + compute(num-2);  // 피보나치 형태
  }
}

class Child extends Parent {
  public int compute(int num){
    if(num <= 1) return num;        // 종료 조건
    return compute(num-1) + compute(num-3);  // 다른 재귀 구조
  }
}

class Good {
  public static void main (String[] args){
    Parent obj = new Child();       // 업캐스팅 + 오버라이딩 적용
    System.out.print(obj.compute(4));
  }
}$$ WHERE id = 16;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬 코드이다. 출력 결과를 쓰시오.$$, code = $$class good :
    li = ["seoul", "kyeonggi", "inchon", "daejeon", "daegu", "pusan"]

g = good()
str01 = ''

for i in g.li:
    str01 = str01 + i[0]   # 각 문자열의 첫 글자만 이어붙임

print(str01)$$ WHERE id = 17;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 프로그램 결과를 쓰시오.$$, code = $$public class QfranTest{
     public static void main(String []args){
        int a[][] = {{45, 50, 75}, {89}};

        System.out.println(a[0].length); // 첫 번째 배열 길이
        System.out.println(a[1].length); // 두 번째 배열 길이
        System.out.println(a[0][0]);      // 45
        System.out.println(a[0][1]);      // 50
        System.out.println(a[1][0]);      // 89
     }
}$$ WHERE id = 18;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 프로그램이다. 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

struct good {
    char name[10];
    int age;
};

void main(){
    struct good s[] = {
        {"Kim",28},
        {"Lee",38},
        {"Seo",50},
        {"Park",35}
    };

    struct good *p;
    p = s;   // s[0] 주소
    p++;     // s[1] → {"Lee", 38}

    printf("%s\n", p->name);  // 문자열 출력
    printf("%d\n", p->age);   // 정수 출력
}$$ WHERE id = 19;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 프로그램이다. 실행 결과를 쓰시오.$$, code = $$public class good {
  public static void main(String[] args){
    int i, j;

    for(j = 0, i = 0; i <= 5; i++){
        j += i;                 // 누적합
        System.out.print(i);    // i 출력

        if(i == 5){
            System.out.print("=");  
            System.out.print(j); // 최종 합 출력
        }else{
            System.out.print("+"); // 중간에는 +
        }
    }
  }
}$$ WHERE id = 20;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬 코드의 결과를 적으시오.$$, code = $$a = 100
result = 0

for i in range(1,3):
    result = a >> i   # a를 i비트만큼 오른쪽 시프트 (2로 i번 나눔)
    result = result + 1  # 결과에 1 더함

print(result)$$ WHERE id = 21;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 관한 소스코드이다. 실행 결과값을 작성하시오.$$, code = $$#include <stdio.h>

int mp(int base, int exp);
int main(){
   int res;
   res = mp(2,10);
   printf("%d",res);
   return 0;
}

int mp(int base, int exp) {
   int res = 1;
   for(int i=0; i < exp; i++){
      res = res * base;   // res에 base를 exp번 곱함 (거듭제곱 계산)
   }
   
   return res;
}$$ WHERE id = 22;
UPDATE hist_coding_quiz SET instruction = $$이것은 클래스 내에서 객체 생성 없이 사용할 수 있는 메소드이다. 다음의 출력 결과를 보고 괄호안에 알맞은 답안을 작성하시오.$$, code = $$public class Test {
   public static void main(String[] args){
      System.out.print(Test.check(1));
   }
   
   (  괄호  )  String check (int num) {
      return (num >= 0) ? "positive" : "negative";
   }
}

[출력결과]
positive$$ WHERE id = 23;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 코드의 실행 결과를 적으시오.$$, code = $$int main() {
	int ary[3];
	int s = 0;

	*(ary + 0) = 1;      // ary[0] = 1
	ary[1] = *(ary + 0) + 2;  // ary[1] = 1 + 2 = 3
	ary[2] = *ary + 3;    // *ary = ary[0] = 1 → ary[2] = 4

	for(int i = 0; i < 3; i++) {
		s = s + ary[i];   // 배열 합 계산
	}
	printf("%d", s);
}$$ WHERE id = 24;
UPDATE hist_coding_quiz SET instruction = $$다음 JAVA 코드의 실행 결과를 적으시오.$$, code = $$public class ovr1 {
	public static void main(String[] args){
    	ovr1 a1 = new ovr1();   // ovr1 객체
        ovr1 a2 = new ovr2();   // 다형성 (부모 타입으로 자식 객체 참조)
        System.out.println(a1.sun(3,2) + a2.sun(3,2));
    }
    
    int sun(int x, int y){
    	return x + y;
    }
}

class ovr2 extends ovr1 {
	int sun(int x, int y){
    	return x - y + super.sun(x,y);  // 부모 메소드 호출 포함
    }
}$$ WHERE id = 25;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드에 대한 알맞는 출력값을 쓰시오.$$, code = $$class Connection {
  private static Connection _inst = null;
  private int count = 0;

  static public Connection get() {
    if(_inst == null) {
      _inst = new Connection();
      return _inst; 
    }
    return _inst;
  }

  public void count() { 
    count++;   // 인스턴스 변수 count 증가
  }

  public int getCount() { 
    return count; 
  }
}
 
public class testcon {
  public static void main(String[] args) {
    Connection conn1 = Connection.get();
    conn1.count();   // count = 1

    Connection conn2 = Connection.get();
    conn2.count();   // count = 2

    Connection conn3 = Connection.get();
    conn3.count();   // count = 3
    
    System.out.print(conn1.getCount());
  }
}$$ WHERE id = 26;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드에 대한 알맞는 출력값을 쓰시오.$$, code = $$public class LogicTest { 
    public static void main(String[] args) {
        int a = 3, b = 4, c = 3, d = 5;

        // if 조건: (true && true && true) → 전체 true라 if 실행됨
        if ((a == 2 || a == c) && !(c > d) && (1 == b ^ c != d)) {

            a = b + c;  // a = 7로 변경

            // 내부 조건: false || true → true라 a 출력
            if (7 == b || c != a) {
                System.out.println(a);  // 7 출력
            } else {
                System.out.println(b);
            }

        } else {
            a = c + d;
            if (7 == c && d != a) {
                System.out.println(a);
            } else {
                System.out.println(d);
            }
        }
    }
}$$ WHERE id = 27;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드에 대한 알맞는 출력값을 쓰시오.$$, code = $$#include <stdio.h>
int main(){
  int *arr[3];
  int a = 12, b = 24, c = 36;

  arr[0] = &a;   // arr[0] → a 주소
  arr[1] = &b;   // arr[1] → b 주소
  arr[2] = &c;   // arr[2] → c 주소
 
  // *arr[1] = b = 24
  // **arr = *arr[0] = a = 12
  printf("%d\n", *arr[1] + **arr + 1);
}$$ WHERE id = 28;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬 코드의 알맞는 출력값을 쓰시오.$$, code = $$a,b = 100, 200 
print(a==b)   # a와 b가 같은지 비교$$ WHERE id = 29;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드에 대한 알맞는 출력값을 쓰시오.$$, code = $$#include <stdio.h>

struct jsu {
  char nae[12];
  int os, db, hab, hhab;
};

int main(){
  struct jsu st[3] = {
    {"데이터1", 95, 88},
    {"데이터2", 84, 91},
    {"데이터3", 86, 75}
  };

  struct jsu* p;

  p = &st[0];   // p는 st[0]을 가리킴

  // (p+1) = st[1], (p+2) = st[2]

  // st[1].hab = st[1].os + st[2].db
  // 84 + 75 = 159
  (p + 1)->hab = (p + 1)->os + (p + 2)->db;

  // st[1].hhab = st[1].hab + st[0].os + st[0].db
  // 159 + 95 + 88 = 342
  (p + 1)->hhab = (p+1)->hab + p->os + p->db;

  // 출력 = st[1].hab + st[1].hhab
  // 159 + 342 = 501
  printf("%d\n", (p+1)->hab + (p+1)->hhab);
}$$ WHERE id = 30;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬 코드에서 출력되는 a와 b의 값을 작성하시오.$$, code = $$def exam(num1, num2=2):
  print('a=', num1, 'b=', num2)
exam(20)$$ WHERE id = 31;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드 중에서 밑줄에 들어갈 알맞는 코드를 작성하시오.$$, code = $$class Car implements Runnable{
  int a;
  
  public void run(){
     System.out.println("Hello"); // 스레드가 실제로 실행하는 작업 내용
  }
}
  
public class Main{
  public static void main(String[] args){
    // Runnable: "실행 가능한 작업"을 정의하는 인터페이스
    // Car는 실행 로직(run)을 가진 작업 객체

    Thread t1 = new Thread(new Car());
    // Thread: 실제로 작업을 실행시키는 실행 단위
    // new Car() → 실행할 '작업'을 Thread에 전달

    t1.start();
    // start(): 새로운 실행 흐름(스레드)을 생성하고 run()을 실행
    // 직접 run() 호출이 아니라, 별도의 흐름에서 병렬 실행됨
  }
}$$ WHERE id = 32;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드의 출력 결과를 작성하시오.$$, code = $$class A {
  int a;
  int b;
}
  
public class Main {
  
  static void func1(A m) {
    m.a *= 10;   // a = a * 10
  }
  
  static void func2(A m) {
    m.a += m.b;  // a = a + b
  }
  
  public static void main(String args[]){
  
    A m = new A();
  
    m.a = 100;   // a = 100
    func1(m);    // a = 100 * 10 = 1000
    m.b = m.a;   // b = 1000
    func2(m);    // a = 1000 + 1000 = 2000
  
    System.out.printf("%d", m.a);
  }
}$$ WHERE id = 33;
UPDATE hist_coding_quiz SET instruction = $$다음 소스코드에서 입력값이 5가 들어왔을때 출력되는 값을 작성하시오.$$, code = $$#include <stdio.h>

int func(int a) {
  if (a <= 1) return 1;   // 종료 조건: 1이면 1 반환 (팩토리얼 기준)
  return a * func(a - 1); // 재귀 호출: a * (a-1)!
}

int main() {
  int a;
  scanf("%d", &a);        // 입력: 5
  printf("%d", func(a));  // func(5) 출력
}$$ WHERE id = 34;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 프로그램의 괄호 안에 들어갈 알맞은 연산자를 작성하시오.$$, code = $$#include＜stdio.h＞
int main() {
  int number = 1234;
  int div = 10;
  int result = 0;
 
  while (number ( 1 ) 0) {
    result = result * div;
    result = result + number ( 2 ) div;
    number = number ( 3 ) div;
  }
 
  printf("%d", result);
  return 0;
}

출력: 4321$$ WHERE id = 35;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 프로그램의 결과를 쓰시오.$$, code = $$#include <stdio.h>

int isPrime(int number) { 
  int i; 
  for (i = 2; i < number; i++) { 
    if (number % i == 0) return 0;  // 약수가 있으면 소수 아님
  } 
  return 1; 
} 

int main(void) { 
  int number = 13195, max_div = 0, i; 
  
  // 2부터 13194까지 모든 수 확인
  for (i = 2; i < number; i++) {
    // i가 소수이고 number를 나눌 수 있으면 max_div 갱신
    if (isPrime(i) == 1 && number % i == 0) 
      max_div = i;
  }

  printf("%d", max_div);
  return 0; 
}$$ WHERE id = 36;
UPDATE hist_coding_quiz SET instruction = $$다음 자바 코드에 알맞는 출력값을 작성하시오.$$, code = $$public static void main(String args[]){
  int i = 3; 
  int k = 1; 
  
  switch(i) { 
    case 1: k += 1;
    case 2: k++;
    case 3: k = 0;   // 여기부터 실행 시작 (i=3)
    case 4: k += 3; 
    case 5: k -= 10; 
    default: k--; 
  }
  System.out.print(k); 
}$$ WHERE id = 37;
UPDATE hist_coding_quiz SET instruction = $$다음 소스코드에 대한 출력값을 작성하시오.$$, code = $$struct A{ 
  int n, 
  int g
} 

int main(){
  A a = new A[2] 
  for(i=0; i <2; i++) {
    a[i].n = i;      // n에 i 저장
    a[i].g = i + 1;  // g에 i+1 저장
  }
  System.out.printf(a[0].n + a[1].g);  
}$$ WHERE id = 38;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬 코드이다. 알맞는 출력값을 작성하시오.$$, code = $$a = "REMEMBER NOVEMBER"
b = a[:3] + a[12:16]   # 문자열 슬라이싱
c = "R AND %s" % "STR" # 문자열 포맷팅

print(b + c)$$ WHERE id = 39;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어에서 출력에 대한 알맞은 답을 작성하시오..$$, code = $$#include <stdio.h>

int len(char *p);

int main(){

  char *p1 = "2022";
  char *p2 = "202207";  
  
  int a = p1;   // (의도: 포인터 전달, 실제로는 형변환 경고 가능)
  int b = p2;
  
  printf("%d", len(a) + len(b));
}

int len(char *p){
  int r = 0;
  while(*p != '\0'){  // 문자열 끝('\0')까지 이동
    p++;
    r++;
  }
  return r;
}$$ WHERE id = 40;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드에서 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>

int main(int argc, char *argv[]) {
    int a[4] = {0, 2, 4, 8};
    int b[3] = {};
    int i = 1;
    int sum = 0;
    int *p1;

    for (i; i < 4; i++) {

        p1 = a + i;  
        // p1은 a[i]를 가리킴

        b[i-1] = *p1 - a[i-1];
        // b[i-1] = a[i] - a[i-1]

        sum = sum + b[i-1] + a[i];
        // 누적 합 계산
    }

    printf("%d", sum);
    return 0;
}$$ WHERE id = 41;
UPDATE hist_coding_quiz SET instruction = $$다음 자바코드에서 알맞는 출력값을 작성하시오.$$, code = $$public class Conv{ 
    public Conv(int a) {
        this.a = a;
    } 

    int func() {
        int b = 1; 
        for (int i = 1; i < a; i++){ 
            b = a * i + b;   // 세미콜론 누락(문제상 의도)
        }
        return a + b;
    }

    int a;
}
 
public class Main{
    public static void main(String[] args){
        Conv obj = new Conv(3); // a = 3으로 생성
        obj.a = 5;              // a = 5로 변경

        int b = obj.func();    // func() 실행
        System.out.print(obj.a + b);
    }
}$$ WHERE id = 42;
UPDATE hist_coding_quiz SET instruction = $$아래는 C언어의 2차원 배열 형태이다. 결과는 2차원 배열 형태로 출력된다. 출력값을 적으시오.$$, code = $$#include <stdio.h>

int calculate(int w, int h, int j, int i) {
    // 인덱스(j, i)가 배열의 유효한 범위(0~3) 안에 있으면 1, 벗어나면 0 반환
    if (i >= 0 && i < h && j >= 0 && j < w) return 1;
    return 0;
}

void main() {
    // 1은 지뢰가 있는 위치, 0은 빈 칸
    int field[4][4] = {{0,1,0,1},{0,0,0,1},{1,1,1,0},{0,1,1,1}};
    // 주변 지뢰 개수를 누적할 배열 (0으로 초기화)
    int mines[4][4] = {{0,0,0,0},{0,0,0,0},{0,0,0,0},{0,0,0,0}}; 
    
    int w = 4, h = 4;
    int y, x, i, j;
    
    for(y=0; y<h; y++) {
        for(x=0; x<w; x++) {  
            // 지뢰가 없는 곳(0)은 건너뛰고, 지뢰가 있는 곳(1)만 체크
            if(field[y][x] == 0) continue;
            
            // 지뢰(y, x)를 중심으로 주변 3x3 영역의 모든 칸을 순회
            for(i=y-1; i<=y+1; i++) {
                for(j=x-1; j<=x+1; j++) {
                    // 배열의 인덱스 범위를 벗어나지 않는 유효한 칸이라면
                    if(calculate(w,h,j,i) == 1) {
                        // 해당 칸의 지뢰 카운트를 1 증가
                        mines[i][j] += 1;
                    }
                }
            }
        }
    }
    
    // 최종 결과 출력
    for(y=0; y<h; y++){
        for(x=0; x<w; x++)
            printf("%d ", mines[y][x]);
        printf("\n");
    }
}$$ WHERE id = 43;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에 대한 출력 값을 작성하시오.$$, code = $$void main() {
    int[] result = new int[5]; // 각 요소의 등수를 저장할 배열
    int[] arr = {77, 32, 10, 99, 50}; // 비교 대상 원본 배열
 
    for(int i = 0; i < 5; i++) {
        result[i] = 1; // 기본 등수를 1등으로 초기화
        for(int j = 0; j < 5; j++) {
            // 자신(arr[i])보다 큰 값(arr[j])이 존재하면 등수를 1씩 증가 (밀려남)
            if(arr[i] < arr[j]) result[i]++;
        }
    }
 
    // 계산된 등수 배열을 순서대로 출력
    for(int k = 0; k < 5; k++) {
        printf("%d ", result[k]);
    }
}$$ WHERE id = 44;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬 코드에 대한 출력값을 작성하시오.$$, code = $$TestList = [1, 2, 3, 4, 5]
# map과 lambda를 사용하여 TestList의 모든 요소에 100을 더한 새로운 리스트를 생성합니다.
TestList = list(map(lambda num : num + 100, TestList))
 
# 변경된 리스트를 출력합니다.
print(TestList)$$ WHERE id = 45;
UPDATE hist_coding_quiz SET instruction = $$다음 코드에 대한 출력 값을 작성하시오.$$, code = $$#include <stdio.h>

main() {
    int s, el = 0;   // s: 약수의 합, el: 완전수의 개수

    // 6부터 30까지의 수를 검사
    for (int i = 6; i <= 30; i++) {
        s = 0;   // 약수의 합 초기화

        // 1부터 i/2까지의 약수를 찾음
        // (자기 자신을 제외한 약수만 더하기 위해)
        for (int j = 1; j <= i / 2; j++) {
            // j가 i의 약수인지 확인
            if (i % j == 0) {
                s = s + j;   // 약수이면 합에 더함
            }
        }

        // 약수의 합이 자기 자신과 같으면 완전수
        if (s == i) {
            el++;   // 완전수 개수 증가
        }
    }

    // 6~30 사이의 완전수 개수 출력
    printf("%d", el);
}$$ WHERE id = 46;
UPDATE hist_coding_quiz SET instruction = $$다음 자바 코드에 대한 출력 값을 작성하시오.$$, code = $$public class Main {
    // 4개짜리 정수형 배열을 생성하고 초기화하여 반환하는 메서드
    static int[] MakeArray(){
        int[] tempArr = new int[4]; // 크기가 4인 배열 생성
        
        // 배열의 길이만큼 반복하며 0, 1, 2, 3을 대입
        // (참고: 자바에서 배열 길이는 소문자 length를 사용합니다)
        for(int i=0; i<tempArr.length; i++){
            tempArr[i] = i;
        }
        
        return tempArr; // 생성된 배열의 주소값 반환
    }
   
    public static void main(String[] args){
        int[] intArr;
        intArr = MakeArray(); // 메서드가 반환한 배열을 할당
        
        // 배열의 요소를 처음부터 끝까지 공백 없이 순서대로 출력
        for(int i=0; i < intArr.length; i++)
            System.out.print(intArr[i]);
    }
}$$ WHERE id = 47;
UPDATE hist_coding_quiz SET instruction = $$다음 자바 코드에 대한 출력 값을 작성하시오.$$, code = $$public class Exam {
    public static void main(String[] args){
        int a = 0; // 조건을 만족하는 값을 저장할 변수
        
        // 1부터 998까지 1씩 증가하며 반복
        for(int i=1; i<999; i++){
            // i가 3의 배수(i%3==0)이면서 동시에 홀수(i%2!=0)인 경우
            if(i%3==0 && i%2!=0)
                a = i; // 만족하는 i의 값을 a에 대입 (가장 마지막에 대입된 값이 남음)
        }
        
        // 최종적으로 저장된 a의 값을 출력
        System.out.print(a);
    }
}$$ WHERE id = 48;
UPDATE hist_coding_quiz SET instruction = $$아래 자바 코드에서 출력되는 값을 작성하시오.$$, code = $$class Static{
    public int a = 20; // 인스턴스 변수 (객체 생성 시마다 독립적으로 존재)
    static int b = 0;  // 클래스(정적) 변수 (모든 객체가 공유)
}
 
public class Test{
    public static void main(String[] args) {
        int a = 10;    // 지역 변수 a
        Static.b = a;  // 정적 변수 b에 10을 대입 (Static.b = 10)
        Static st = new Static(); // Static 객체 생성 (st.a는 20으로 초기화됨)

        // 후위 증가 연산자(b++)이므로 현재 값(10)을 먼저 출력한 후 b는 11이 됨
        System.out.println(Static.b++);
        // 정적 변수 b는 객체(st)를 통해서도 접근 가능하며, 현재 값인 11이 출력됨
        System.out.println(st.b);
        // main 메서드의 지역 변수 a의 값(10)이 출력됨
        System.out.println(a);
        // st 객체의 인스턴스 변수 a의 값(20)이 출력됨 (줄바꿈 없음)
        System.out.print(st.a);
    }
}$$ WHERE id = 49;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어의 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
int main(){

    char a[] = "Art"; // 문자열 "Art" 저장 (끝에 NULL 문자 '\0' 자동 포함)
    char* p = NULL;   // 문자 포인터 변수 p 선언 및 초기화
    p = a;            // 배열의 시작 주소(첫 번째 글자 'A'의 주소)를 포인터 p에 대입
 
    printf("%s\n", a);  // 문자열 출력 서식(%s)으로 배열 a를 인쇄 -> "Art" 출력 후 줄바꿈
    printf("%c\n", *p); // 포인터 p가 가리키는 곳의 실제 문자(*p) 인쇄 -> 'A' 출력 후 줄바꿈
    printf("%c\n", *a); // 배열 이름 a는 첫 번째 요소의 주소이므로 *a도 똑같이 -> 'A' 출력 후 줄바꿈
    printf("%s\n", p);  // 문자열 출력 서식(%s)으로 포인터 p가 가리키는 주소부터 인쇄 -> "Art" 출력 후 줄바꿈
 
    // 문자열의 끝('\0')을 만날 때까지 한 글자씩 반복 출력
    for(int i = 0; a[i] != '\0'; i++)
        printf("%c", a[i]); // "Art"를 한 글자씩 출력 (이 문장 끝에는 줄바꿈 없음)
 
    return 0;
}$$ WHERE id = 50;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어의 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
int main(){
 
    char* a = "qwer";   // 문자열 포인터 a 선언
    char* b = "qwtety"; // 문자열 포인터 b 선언
 
    // 문자열 a의 각 글자를 기준으로 바깥쪽 반복문 실행
    for(int i = 0; a[i] != '\0' ; i++){
        // 문자열 b의 모든 글자를 처음부터 하나씩 비교하는 안쪽 반복문 실행
        for(int j = 0; b[j] != '\0'; j++){
            // 두 문자열의 글자가 같으면 해당 문자를 출력
            if(a[i] == b[j]) printf("%c", a[i]);
        }
    }
 
    return 0;
}$$ WHERE id = 51;
UPDATE hist_coding_quiz SET instruction = $$다음 아래 코드에서 이진수를 십진수로 변환하는 코드에 대해 괄호 (a) (b)의 적합한 답을 작성하시오.$$, code = $$#include <stdio.h>
 
int main() { 
    int input = 101110;
    int di = 1;
    int sum = 0;
 
    while (1) {
 
        if (input == 0) break;
        else {
 
          sum = sum + (input (a)(b)) * di;
             di = di * 2;
             input = input / 10; 
        }
    }
 
    printf("%d", sum);
 
    return 0;
}$$ WHERE id = 52;
UPDATE hist_coding_quiz SET instruction = $$다음 코드에서 괄호안에 알맞는 값을 변수명으로 작성하시오.$$, code = $$#include <stdio.h>
void swap(int *a, int idx1, int idx2) {
 int t= a[idx1];
 a[idx1] = a[idx2];
 a[(    ①    )] = t;
}

void  Usort(int *a, int len) {
  for(int i = 0; i < len - 1; i++) 
     for(int j = 0; j < len - 1 - i; j++)
        if(a[j] > a[j+1])
            swap(a,j,j+1);
}

void main(){
 int a[] = {85, 75, 50, 100, 95};
 int nx = 5;
 Usort(a, (    ②    ));
}$$ WHERE id = 53;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬 코드의 알맞는 출력값을 작성하시오.$$, code = $$a = {'한국', '중국', '일본'}
a.add('베트남')                    # '베트남' 추가 -> {'한국', '중국', '일본', '베트남'}
a.add('중국')                      # '중국'은 이미 존재하므로 중복 추가되지 않음
a.remove('일본')                   # '일본' 삭제 -> {'한국', '중국', '베트남'}
a.update({'홍콩', '한국', '태국'}) # 여러 요소 추가 (중복된 '한국' 제외하고 '홍콩', '태국' 추가)

# 세트(set) 출력 (주의: 요소의 출력 순서는 정해져 있지 않습니다)
print(a)$$ WHERE id = 54;
UPDATE hist_coding_quiz SET instruction = $$다음 JAVA 코드에서 알맞는 출력 값을 작성하시오.$$, code = $$abstract class Vehicle {
    String name;
    abstract public String getName(String val); // 추상 메서드
 
    public String getName() {
        return "Vehicle name: " + name;
    }
}
 
class Car extends Vehicle {
    // 생성자: 부모와 자신의 name 필드에 "Spark"를 저장
    public Car(String val) {
        name = super.name = val;
    }
 
    // 부모의 추상 메서드를 오버라이딩(재정의)
    public String getName(String val) {
        return "Car name:" + val;
    }
 
    // 메서드 오버로딩 (중복 정의)
    public String getName(byte val[]) {
        return "Car name:" + val;
    }
}
 
public class Main {
    public static void main(String[] args) {
        // 부모 타입(Vehicle)의 참조 변수로 자식 객체(Car)를 가리킴
        Vehicle obj = new Car("Spark");
        
        // 매개변수가 없는 getName() 메서드를 호출
        // Car 클래스에는 매개변수가 없는 getName()이 없으므로 부모(Vehicle)의 getName()이 실행됨
        System.out.println(obj.getName());
    }
}$$ WHERE id = 55;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드에 대한 출력 값을 작성하시오.$$, code = $$class Parent {
    int x = 100; // 부모 클래스의 멤버 변수 x
    Parent() {
        this(500); // Parent(int x) 생성자를 호출
    }
 
    Parent(int x) {
        this.x = x; // 부모의 x를 500으로 변경
    }
 
    int getX() {
        return x; // 부모 클래스의 x를 반환
    }
}
 
class Child extends Parent {
    int x = 4000; // 자식 클래스의 멤버 변수 x (부모의 x를 가림)
    Child() {
        // 컴파일러에 의해 부모의 기본 생성자 super()가 자동으로 호출됨 -> 부모 x는 500이 됨
        this(5000); // Child(int x) 생성자를 호출
    }
 
    Child(int x) {
        this.x = x; // 자식의 x를 5000으로 변경
    }
}
 
public class Main {
    public static void main(String[] args) {
        Child obj = new Child(); // 자식 인스턴스 생성
        
        // 자식 클래스에는 getX()가 없으므로 부모의 getX()가 호출됨
        // 부모의 getX()는 부모 자신의 멤버 변수 x를 참조하여 반환함
        System.out.println(obj.getX());
    }
}$$ WHERE id = 56;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 코드이다. 빈칸에 들어갈 알맞은 표현을 변수명(배열)을 포함하여 쓰시오.$$, code = $$int main(void) {
 
    int n[5];
    int i;
 
    for (i = 0; i < 5; i++) {
        printf("숫자를 입력해주세요 : ");
        scanf("%d", &n[i]);
    }
 
    for (i = 0; i < 5; i++) {
        printf("%d", (            ) );
    }
 
  return 0;
 
}

[조건]
입력값이 54321일 경우 
출력값이 43215로 출력되어야 한다.$$ WHERE id = 57;
UPDATE hist_coding_quiz SET instruction = $$다음은 JAVA 코드 문제이다.$$, code = $$public class Problem{
    public static void main(String[] args){
 m = 4620;
 
 a = (              );
 b = (              );
 c = (              );
 d = (              );
 
 System.out.println(a);
 System.out.println(b);
 System.out.println(c);
 System.out.println(d);
    }
}$$ WHERE id = 58;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 코드이다. 다음의 조건에 맞추어 알맞은 출력값을 작성하시오.$$, code = $$#include <stdio.h> 
#include <stdlib.h> 

char n[30]; // 전역 변수로 선언된 문자 배열 (공통 메모리 공간)

char *test() {
    printf("입력하세요 : ");
    gets(n);   // 사용자로부터 문자열을 입력받아 전역 변수 n에 저장 (기존 값은 지워짐)
    return n;  // 전역 변수 n의 시작 주소를 반환
}
 
int main() {
    char * test1;
    char * test2;
    char * test3;
 
    // test1, test2, test3 포인터 변수는 모두 동일한 전역 배열 n의 주소를 가리킴
    test1 = test(); // "홍길동" 입력 -> n의 값은 "홍길동"이 됨
    test2 = test(); // "김철수" 입력 -> n의 값은 "김철수"로 덮어씌워짐
    test3 = test(); // "박영희" 입력 -> n의 값은 "박영희"로 최종 덮어씌워짐
 
    // 출력 시점에서 test1, test2, test3가 가리키는 전역 배열 n의 최종 값은 "박영희"임
    printf("%s\n", test1);
    printf("%s\n", test2);
    printf("%s", test3);
}

[입력] 홍길동 → 김철수 → 박영희$$ WHERE id = 59;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 문제이다. 알맞은 출력값을 작성하시오.$$, code = $$#include <stdio.h>

int main() {
    int n[3] = {73, 95, 82}; // 배열 요소 초기화
    int sum = 0; 
    int i;
 
    // 배열의 모든 요소를 더함 (73 + 95 + 82 = 250)
    for(i=0; i<3; i++){
        sum += n[i];
    }
 
    // sum / 30 의 결과는 정수 나눗셈에 의해 250 / 30 = 8 이 됨
    switch(sum/30){
        case 10:
        case 9: printf("A");
        case 8: printf("B"); // 정수 8에 해당하므로 여기서부터 진입하여 "B" 출력
        case 7:  // break가 없으므로 아래로 그대로 통과(Fall-through)
        case 6: printf("C"); // "C" 출력
        default: printf("D"); // "D" 출력
    }
    
    return 0;
}$$ WHERE id = 60;
UPDATE hist_coding_quiz SET instruction = $$다음 소스코드의 알맞은 출력 결과를 작성하시오$$, code = $$#include <stdio.h>
 
int main(){
 
    int c = 0; // 4의 배수의 개수를 누적할 변수
 
    // 1부터 2023까지 1씩 증가하며 반복
    for(int i = 1; i <= 2023; i++) { 
        if(i%4 == 0) c++; // i가 4의 배수(4로 나눈 나머지가 0)일 때마다 c를 1씩 증가
    }
    
    printf("%d", c); // 최종 개수 출력
}$$ WHERE id = 61;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어 문제이다.$$, code = $$#include <stdio.h>
#define MAX_SIZE 10
 
int isWhat[MAX_SIZE]; // 스택을 구현한 배열
int point = -1;       // 스택의 Top 포인터 (현재 데이터의 위치)
 
// Push 연산: 데이터를 스택에 삽입
void into(int num) {
    if (point >= 10) printf("Full");
    isWhat[++point] = num; // point를 먼저 1 증가시킨 후 값 저장
}
 
// Pop 연산: 스택에서 데이터를 꺼내 반환
int take() {
    if (isEmpty() == 1) printf("Empty");
    return isWhat[point--]; // 현재 point의 값을 반환한 후 point를 1 감소
}
 
// 스택이 비어있는지 확인 (비었으면 1, 아니면 0)
int isEmpty() {
    if (point == -1) return 1;
    return 0;
}
 
// 스택이 가득 찼는지 확인
int isFull() {
    if (point == 10) return 1;
    return 0;
}
 
int main(int argc, char const *argv[]){
    int e;
    into(5); into(2); // 스택 상태: [5, 2] (Top은 2)
    
    while(!isEmpty()){ // 스택이 빌 때까지 반복 수행 (단, 내부 루프에서 스택이 비게 됨)
        printf("%d", take()); // 2 출력, 스택: [5]
        
        into(4); into(1);     // 스택: [5, 4, 1]
        printf("%d", take()); // 1 출력, 스택: [5, 4]
        
        into(3);              // 스택: [5, 4, 3]
        printf("%d", take()); // 3 출력, 스택: [5, 4]
        printf("%d", take()); // 4 출력, 스택: [5]
        
        into(6);              // 스택: [5, 6]
        printf("%d", take()); // 6 출력, 스택: [5]
        printf("%d", take()); // 5 출력, 스택: [] (빈 상태)
    }
    return 0;
}$$ WHERE id = 62;
UPDATE hist_coding_quiz SET instruction = $$다음은 자바 프로그래밍에 대한 문제이다. 알맞은 출력값을 작성하시오. JAVA언어: String, new String$$, code = $$class Gisafirst {
    public static void main(String[] args) {
        String str1 = "Programming";
        String str2 = "Programming";
        String str3 = new String("Programming");
        System.out.println(str1==str2);
        System.out.println(str1==str3);
        System.out.println(str1.equals(str3));
        System.out.println(str2.equals(str3));
    }
}$$ WHERE id = 63;
UPDATE hist_coding_quiz SET instruction = $$다음 코드는 선택정렬 구현에 관한 문제이다.  빈칸에 알맞는 연산자를 작성하시오.$$, code = $$#include <stdio.h>
int main() {
    int E[] = {64, 25, 12, 22, 11};
    int n = sizeof(E) / sizeof(E[0]);
    int i = 0;
    do {
        int j = i + 1;
        do {
            if (E[i] (     ) E[j]) {
                int tmp = E[i];
                E[i] = E[j];
                E[j] = tmp;
            }
            j++;
        } while (j < n);
        i++;
    } while (i < n-1);
    for(int i=0; i<=4; i++)
        printf("%d ", E[i]);
}$$ WHERE id = 64;
UPDATE hist_coding_quiz SET instruction = $$다음 Python 코드에 알맞는 출력값을 작성하시오.$$, code = $$a = "engineer information processing"

# 문자열 슬라이싱 (인덱스는 0부터 시작합니다)
b = a[:3]   # 인덱스 0부터 2까지 추출 -> "eng"
c = a[4:6]  # 인덱스 4부터 5까지 추출 -> "ne"
d = a[28:]  # 인덱스 28부터 끝까지 추출 -> "ing"

e = b + c + d # 문자열들을 그대로 연결(Concatenation)
print(e)$$ WHERE id = 65;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드로 작성한 프로그램이다.$$, code = $$public class main {
    public static void main(String[] args) {
        A b = new B();
        b.paint();
        b.draw();
    }
}
 
class A {
    public void paint() {
        System.out.print("A");
        draw();
    }
    public void draw() {
        System.out.print("B");
        draw();       
    }
}
 
class B extends A {
    public void paint() {
        super.draw();
        System.out.print("C");
        this.draw();
    }
    public void draw() {
        System.out.print("D");
    }
}$$ WHERE id = 66;
UPDATE hist_coding_quiz SET instruction = $$C언어에서 구조체의 멤버에 접근하기 위해 괄호안의 '기호'를 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>
 
typedef struct Data{
    char c;
    int *numPtr; 
} Data;
 
int main(){
    int num = 10;
    Data d1;    
    Data *d2 = malloc(sizeof(struct Data));
    
    d1.numPtr = &num;  
   d2 ( ) numPtr = &num; 
 
    printf("%d\n", *d1.numPtr); 
    printf("%d\n", *d2 ( ) numPtr);
 
    free(d2); 
    return 0;
}$$ WHERE id = 67;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드에 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
int f(int n) {
    if(n <= 1) return 1;    // 기저 조건(Base case): n이 1 이하이면 1을 반환
    else return n * f(n-1); // 재귀 호출: n과 f(n-1)의 결과값을 곱해서 반환
}
 
int main() {
    printf("%d", f(7)); // f(7)을 호출한 결과를 정수 형식으로 출력
}$$ WHERE id = 68;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 포인터 문제이다. 알맞는 출력값을 작성하시오.$$, code = $$int main() {
   char* p = "KOREA";
   printf("%s \n", p);
   printf("%s \n", p+1);
   printf("%c \n", *p);
   printf("%c \n", *(p+3));
   printf("%c \n", *p+4);
}​$$ WHERE id = 69;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드에 대한 알맞는 출력값을 작성하시오. // 부모 클래스 정의$$, code = $$class Parent {
    // 피보나치 수열 형태의 재귀 메서드
    int compute(int num) {
        if(num <= 1)
            return num;
        return compute(num-1) + compute(num-2);
    }
}
 
// Parent를 상속받는 자식 클래스 정의
class Child extends Parent {
    // 부모 클래스의 compute 메서드를 오버라이딩(재정의)
    @Override
    int compute(int num) {
        // 기반 조건: num이 1 이하이면 num을 그대로 반환
        if(num <= 1)
            return num;
        // 재귀 호출: 일반적인 피보나치와 달리 num-1과 num-3을 더함
        return compute(num-1) + compute(num-3);
    }
}
 
// 메인 실행 클래스
public class main {
    public static void main(String args[]) {
        // 다형성(Polymorphism): 부모 타입의 참조 변수로 자식 객체를 생성
        // 이 경우, 오버라이딩된 메서드가 있다면 자식 클래스의 메서드가 우선 호출됩니다. (동적 바인딩)
        Parent obj = new Child();
        
        // Child 클래스의 compute(7)이 실행되고 결과를 출력
        System.out.print(obj.compute(7$$ WHERE id = 70;
UPDATE hist_coding_quiz SET instruction = $$다음 자바 코드를 실행할 경우 에러가 발생이 된다. 
에러가 발생하는 라인을 작성하시오.$$, code = $$1.    class Person {
2.      private String name;
3.      public Person(String val) {
4.          name = val;
5.      }
6.      public static String get() {
7.           return name;
8.      }
9.      public void print() {
10.         System.out.println(name);
11.     }
12. }
13. public class main {
14.     public static void main(String[] args) {
15.         Person obj = new Person("Kim");
16.         obj.print();
          }
       }$$ WHERE id = 71;
UPDATE hist_coding_quiz SET instruction = $$다음은 Python 프로그램에 대한 문제이다.$$, code = $$print("파이썬 입출력에 대한 문제입니다.")
 
num1, num2 = input()._____()
num1 = int(num1)
num2 = int(num2)
print(num1,num2)
 
num3 = num1 + num2
print(num1 + " + "  + num2 + " = " + num3)$$ WHERE id = 72;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드에서 알맞는 출력 값을 작성하시오.$$, code = $$class Connection {
 
    // 싱글톤 패턴: 단 하나의 인스턴스만 유지하기 위한 static 변수
    private static Connection _inst = null;
    private int count = 0; // 인스턴스 변수
    
    // 인스턴스를 반환하는 static 메서드
    static public Connection get() {
        if(_inst == null) {
            _inst = new Connection(); // 최초 호출 시에만 인스턴스 생성
            return _inst;
        }
        return _inst; // 이미 생성된 인스턴스가 있다면 기존 인스턴스 주소를 그대로 반환
    }
    
    public void count() {
         count++; 
    }
    
    public int getCount() {
         return count; 
    }
}
 
public class main {  
 
    public static void main(String[] args) {
 
        // conn1, conn2, conn3는 모두 싱글톤 패턴에 의해 메모리 상의 '동일한 인스턴스'를 가리킵니다.
        Connection conn1 = Connection.get(); // 새로운 인스턴스 생성 및 참조 (count = 0)
        conn1.count();                       // count 1 증가 (count = 1)
 
        Connection conn2 = Connection.get(); // 기존 인스턴스 주소 반환
        conn2.count();                       // 동일 인스턴스의 count 1 증가 (count = 2)
 
        Connection conn3 = Connection.get(); // 기존 인스턴스 주소 반환
        conn3.count();                       // 동일 인스턴스의 count 1 증가 (count = 3)
        
        conn1.count();                       // 동일 인스턴스의 count 1 증가 (count = 4)
        
        System.out.print(conn1.getCount()); // 공유하고 있는 최종 count 값인 4를 출력
    }
}$$ WHERE id = 73;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드에서 알맞는 출력 값을 작성하시오.$$, code = $$#include <stdio.h>

int main() {
    int v1 = 0, v2 = 35, v3 = 29;
    
    // 삼항 연산자 평가: (0 > 35)는 거짓이므로 v1(0) 반환 -> if(0)으로 거짓 처리
    if(v1 > v2 ? v2 : v1) {
        v2 = v2 << 2;
    }else{
        v3 = v3 << 2; // 비트 왼쪽 시프트 연산 (29를 왼쪽으로 2칸 이동)
    }    
    
    // 최종 결과 출력 (35 + 116)
    printf("%d", v2 + v3); 
 
    return 0;
}$$ WHERE id = 74;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 대한 문제이다. 알맞는 출력 값을 작성하시오.$$, code = $$#include <stdio.h>
#include <string.h>

void reverse(char* str){
    int len = strlen(str);
    char temp;
    char*p1 = str;           // 문자열 시작 주소 포인터
    char*p2 = str + len - 1; // 문자열 끝 주소 포인터
    
    // 두 포인터가 만날 때까지 양 끝 값을 교환 (문자열 역순 정렬)
    while(p1 < p2){
        temp = *p1;
        *p1 = *p2;
        *p2 = temp;
        p1++; 
        p2--; 
    }
}

int main(int argc, char* argv[]){
    char str[100] = "ABCDEFGH";

    reverse(str); // 문자열을 "HGFEDCBA"로 뒤집음

    int len = strlen(str);

    // 인덱스 1부터 시작하여 2씩 증가 (홀수 인덱스 문자만 출력)
    for(int i=1; i < len; i+=2){
        printf("%c",str[i]);
    }

    printf("\n");
    return 0;
}$$ WHERE id = 75;
UPDATE hist_coding_quiz SET instruction = $$아래 JAVA언어 코드의 실행 순서를 중복 번호없이 작성하시오.$$, code = $$class Parent {
    int x, y;
 
    Parent(int x, int y) { ①
        this.x=x;
        this.y=y;
    }
 
    int getT() { ②
        return x*y;
    }
}
 
 
 
​class Child extend Parent {
    int x;
 
    Child (int x) { ③
        super(x+1, x);
        this.x=x;
    }
 
    int getT(int n){ ④
        return super.getT()+n;
    }
}
 
 
 
class Main {
    public static void main(String[] args) { ⑤
        Parent parent = new Child(3); ⑥
        System.out.println(parent.getT()); ⑦
    }
}

실행 순서 : 5 → ( ) → ( ) → ( ) → ( ) → ( )$$ WHERE id = 76;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어의 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>

// 계좌 정보를 담는 구조체 정의
typedef struct{
    int accNum;
    double bal;
}BankAcc;

// 거듭제곱(base^year) 계산 함수
double sim_pow(double base, int year){
    int i;
    double r = 1.0;
 
    for(i=0; i < year; i++){
        r = r * base;
    }
    return r;
}
 
// 구조체 멤버 변수 초기화 (계좌번호, 잔액 설정)
void initAcc(BankAcc *acc, int x, double y){
    acc -> accNum = x;
    acc -> bal = y;
}
 
// 조건에 따른 잔액 차감 또는 가산 함수
void xxx(BankAcc *acc, double *en){
    // 출금 금액(*en)이 0보다 크고 잔액(bal)보다 작으면 차감, 그렇지 않으면 가산
    if (*en > 0 && *en < acc -> bal) {
        acc -> bal = acc -> bal - *en;
    }else{
        acc -> bal = acc -> bal + *en;
    }
}
 
// 원리합계(복리) 계산 함수
void yyy(BankAcc *acc){
    // 이율 10%(1 + 0.1)로 3년 기간의 연산 수행
    acc -> bal = acc -> bal * sim_pow((1+0.1),3);
}
 
int main(){
    BankAcc myAcc;
    // 계좌번호 9981, 잔액 2200.0으로 초기화
    initAcc(&myAcc, 9981, 2200.0);
    
    double amount = 100.0;
    
    // 잔액 변동 함수 호출
    xxx(&myAcc, &amount);
    
    // 이자 가산 함수 호출
    yyy(&myAcc);
    
    // 계좌번호(정수)와 최종 잔액(소수점 둘째 자리까지) 출력
    printf("%d and %.2f", myAcc.accNum, myAcc.bal);
    return 0;
}$$ WHERE id = 77;
UPDATE hist_coding_quiz SET instruction = $$다음 파이썬 코드에 대한 알맞는 출력 값을 작성하시오.$$, code = $$a = ["Seoul", "Kyeonggi", "Incheon", "Daejun", "Daegu", "Pusan"] 
str = "S" # 초기 문자열 "S" 설정
 
for i in a:
    str = str + i[1] # 리스트 각 요소의 1번 인덱스(두 번째 글자)를 순서대로 결합
 
print(str) # 최종 결합된 문자열 출력$$ WHERE id = 78;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드를 보고 알맞는 출력 값을 작성하시오.$$, code = $$class classOne {
    int a, b;
 
    // 부모 생성자: 매개변수로 받은 값을 멤버 변수에 저장
    public classOne(int a, int b) {
        this.a = a;
        this.b = b;
    }
 
    public void print() {
        System.out.println(a + b);
    }
}

class classTwo extends classOne {
    int po = 3; // 자식 클래스의 멤버 변수 초기화
    
    // 자식 생성자: 전달받은 값(10)을 이용해 부모 생성자 super(10, 11) 호출
    public classTwo(int i) {
        super(i, i+1);
    }
 
    // 부모의 print 메서드를 오버라이딩(재정의)
    public void print() {
        System.out.println(po*po);
    }
}
 
public class main {  
    public static void main(String[] args) {
        // 다형성: 부모 타입 변수로 자식 객체 참조
        classOne one = new classTwo(10);
        
        // 동적 바인딩에 의해 자식 클래스(classTwo)의 print가 실행됨
        one.print();
    }
}$$ WHERE id = 79;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드의 알맞는 출력 값을 작성하시오.$$, code = $$#include <stdio.h>
#include <ctype.h>

int main(){
    char*p = "It is 8";
    char result[100];
    int i;
 
    // 문자열의 끝('\0')을 만날 때까지 한 글자씩 반복
    for(i=0; p[i]!='\0'; i++){
        // 대문자인 경우: 알파벳 순서에서 5칸 뒤로 이동 (시저 암호)
        if(isupper(p[i]))
            result[i] = (p[i]-'A'+5)% 26 + 'A';
            
        // 소문자인 경우: 알파벳 순서에서 10칸 뒤로 이동
        else if(islower(p[i]))
            result[i] = (p[i]-'a'+10)% 26 + 'a';
            
        // 숫자인 경우: 숫자 순서에서 3칸 뒤로 이동 (10진수 기준)
        else if(isdigit(p[i]))
            result[i] = (p[i]-'0'+3)% 10 + '0';
            
        // 공백 및 특수문자인 경우: 변경 없이 그대로 복사
        else if(!(isupper(p[i]) || islower(p[i]) || isdigit(p[i])))    
            result[i] = p[i];
    }
 
    result[i] = '\0'; // 결과 문자열 끝에 널 문자 삽입
    printf("%s\n",result);
 
    return 0;
}$$ WHERE id = 80;
UPDATE hist_coding_quiz SET instruction = $$다음 Java로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$public static void main(String[] args) {
     String str = "abacabcd";
      int length = str.length();
      boolean[] seen = new boolean[256];  
      System.out.print(rf(str, length-1, seen));
}
public static String rf(String str, int index, boolean[] seen) { 
     if(index < 0) return "";
     char c = str.charAt(index);
     String result = rf(str, index-1, seen);
      if(!seen[c]) {
          seen[c] = true;
          return c + result;
      }
      return result;
}$$ WHERE id = 81;
UPDATE hist_coding_quiz SET instruction = $$다음 Python으로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$def cnt(str, p):
    result = 0
    # 문자열의 처음부터 끝까지 한 글자씩 이동하며 반복
    for i in range(len(str)):
        # 현재 위치(i)부터 찾고자 하는 패턴(p)의 길이만큼 문자열을 잘라냄 (슬라이싱)
        sub = str[i:i+len(p)]
        # 잘라낸 문자열이 찾는 패턴과 일치하면 카운트 증가
        if sub == p:
            result += 1
    return result

str = "abdcabcabca"
p1 = "ca"
p2 = "ab"

# f-string을 통해 함수 호출 결과값을 서식에 맞춰 출력
# cnt(str, p1)의 결과인 3과 cnt(str, p2)의 결과인 3이 각각 치환됨
print(f'ab{cnt(str, p1)} ca{cnt(str, p2)}')$$ WHERE id = 82;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$void swap() {
           int a = 11;
           int b = 19;
           int t = a;
           a = b;
           b = t;
}

int main() {
           int a = 11;
           int b = 19;
           swap();


           switch(a) {
                       case 1:
                                   b += 1;
                       case 11: 
                                   b += 2;
                       default:  
                                   b += 3;
                                   break;
            }


           printf("%d", a-b);
}$$ WHERE id = 83;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

// s가 가리키는 문자열을 d가 가리키는 곳으로 복사하는 함수 (strcpy와 동일한 역할)
void func(char *d, char *s) {
    while (*s) {       // s가 가리키는 문자가 널 문자('\0')가 아닐 때까지 반복
        *d = *s;       // s의 문자를 d에 대입
        d++;           // d 포인터 이동
        s++;           // s 포인터 이동
    }
    *d = '\0';         // 복사 완료 후 문자열의 끝에 널 문자 추가
}

int main() {
    char* str1 = "first";
    char str2[50] = "teststring";
    int result = 0;
    
    func(str2, str1);  // str2에 str1("first")을 복사. str2는 "first"가 됨

    // str2의 길이만큼 반복하면서 인덱스 번호(i)를 누적 합산
    for (int i = 0; str2[i] != '\0'; i++) {
        result += i;   // i가 0, 1, 2, 3, 4일 때 차례로 더해짐
    }
    
    printf("%d", result); // 최종 누적된 값 출력
    return 0;
}$$ WHERE id = 84;
UPDATE hist_coding_quiz SET instruction = $$다음 Java로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오. interface Number {$$, code = $$int sum(int[] a, boolean odd);
}

public class Main {
    public static void main(String[] args) {
        int a[] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
        OENumber OE = new OENumber();
        
        // 홀수의 합과 짝수의 합을 각각 구해 콤마로 연결하여 출력
        System.out.print(OE.sum(a, true) + ", " + OE.sum(a, false));
    }
}

class OENumber implements Number {
    public int sum(int[] a, boolean odd) {
        int result = 0;
        for (int i = 0; i < a.length; i++) {
            // odd가 true이면 홀수 조건 검사, false이면 짝수 조건 검사
            if ((odd && a[i] % 2 != 0) || (!odd && a[i] % 2 == 0))
                result += a[i]; // 조건에 맞는 배열 요소를 누적하여 합산
        }
        return result;
    }
}$$ WHERE id = 85;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

int main() {
	// 3x3 2차원 배열 선언 (1~9 차례대로 저장)
	int arr[3][3] = {1, 2, 3, 4, 5, 6, 7, 8, 9};
	
	// parr[0]은 2행(4~6), parr[1]은 3행(7~9)을 가리킴
	int* parr[2] = {arr[1], arr[2]};
	
	// 8 + 9 + 4 = 23 출력
	printf("%d", parr[1][1] + *(parr[1]+2) + **parr);

	return 0;
}$$ WHERE id = 86;
UPDATE hist_coding_quiz SET instruction = $$다음 Java로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$public class Main {
    // 문자열을 뒤에서부터 탐색하며 중복을 제거하는 재귀 함수
    public static String rf(String str, int index, boolean[] seen) {
        // 기저 조건: 인덱스가 0 미만이면 빈 문자열 반환 (재귀 종료)
        if(index < 0) return "";
        
        char c = str.charAt(index); // 현재 위치의 문자 추출
        String result = rf(str, index-1, seen); // 앞쪽 문자들을 처리하기 위한 재귀 호출
        
        // 처음 발견된 문자라면 결과 문자열의 '앞'에 결합 (뒤에서부터 붙음)
        if(!seen[c]) {
            seen[c] = true; // 방문 표시
            return c + result;
        }
        return result; // 이미 나온 문자라면 이전 결과만 그대로 반환
    }
    
    public static void main(String[] args) {
        String str = "abacabcd";
        int length = str.length();
        boolean[] seen = new boolean[256]; // 아스키코드(256개) 기준 중복 체크 배열
        
        // 문자열의 가장 마지막 인덱스(length-1)부터 역순으로 재귀 호출 시작
        System.out.print(rf(str, length-1, seen));
    }
}$$ WHERE id = 87;
UPDATE hist_coding_quiz SET instruction = $$다음 Java로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$public class Main {
	public static void main(String[] args) {
		String str = "ITISTESTSTRING";
		// 'T'를 기준으로 문자열을 분할하여 배열에 저장
		// 분할 결과: ["I", "IS", "ES", "S", "RING"]
		String[] result = str.split("T");
		
		// 배열의 3번 인덱스(4번째 요소)인 "S"를 출력
		System.out.print(result[3]);
	}
}$$ WHERE id = 88;
UPDATE hist_coding_quiz SET instruction = $$다음 Java로 구현된 프로그램을 분석하여 그 실행 결과를 쓰시오.$$, code = $$public class Main {
	public static void main(String[] args) {
		String str = "ITISTESTSTRING";
		
		// "T"를 기준으로 문자열을 분할하여 배열 생성
		// 결과: {"I", "IS", ES", "S", "RING"}
		String[] result = str.split("T");
		
		// 배열의 3번째 인덱스(4번째 원소)인 "S"를 출력
		System.out.print(result[3]);
	}
}$$ WHERE id = 89;
UPDATE hist_coding_quiz SET instruction = $$아래 자바 코드에서 출력되는 값을 작성하시오.$$, code = $$public class Main {
    static void func(String[] m, int n) {
        // [1단계] 인접한 배열 원소끼리 값이 같은지 비교 (i는 1부터 2까지 반복)
        for (int i = 1; i < n; i++) {
            // equals()는 주소값이 아닌 문자열 '실제 값'을 비교함
            if (m[i-1].equals(m[i])) {  
                System.out.print("O"); // 같으면 'O' 출력
            } else {
                System.out.print("N"); // 다르면 'N' 출력
            }
        } // i=1일 때 "A"=="A"이므로 'O', i=2일 때 "A"=="A"이므로 'O' 출력 -> "OO"

        // [2단계] 향상된 for문을 통해 배열의 모든 원소를 순서대로 출력
        for (String mo : m) {
            System.out.print(mo); // "A", "A", "A" 차례로 출력 -> "AAA"
        }
    }

    public static void main(String[] args) {
        String[] m = new String[3];
        m[0] = "A";
        m[1] = "A";
        m[2] = new String("A");  // 새로운 객체로 생성했으나 문자열 값 자체는 "A"
        func(m, 3);
    }
}$$ WHERE id = 90;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에서 출력되는 값을 작성하시오.$$, code = $$#include <stdio.h>

int increment() {
    // [출제포인트 1] 정적 변수(static)는 함수가 끝나도 소멸하지 않고 값이 유지됨 (최초 1회만 0으로 초기화)
    static int x = 0;
    x += 2; // 호출될 때마다 x의 값이 2씩 누적 증가
    return x;
}

int main() {
    int x = 1; // main 함수의 지역 변수 (increment의 static x와는 별개)
    int sum = 0;
    
    // i가 0부터 3까지 총 4번 반복
    for(int i=0; i<4; i++) {
        x++; // main의 x를 증가 (sum 계산에는 영향을 주지 않는 함정 코드)
        sum += increment(); // increment()의 반환값을 sum에 누적
    }
    // sum = 2 + 4 + 6 + 8 = 20 출력
    printf("%d", sum);
}$$ WHERE id = 91;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에서 출력되는 값을 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>

struct Node {
    int value;
    struct Node* next;  
};

void func(struct Node* node) {
    // 인접한 두 노드의 값을 서로 바꾸고 두 칸씩 이동하는 함수
    while (node != NULL && node->next != NULL) {
        int t = node->value;
        node->value = node->next->value;
        node->next->value = t;
        node = node->next->next; // 두 칸 뒤로 이동
    }
}

int main() {
    struct Node n1 = {1, NULL};
    struct Node n2 = {2, NULL};
    struct Node n3 = {3, NULL};
    
    // n1 -> n3 -> n2 순서로 연결 리스트 구성
    n1.next = &n3;  
    n3.next = &n2;

    func(&n1); // n1(값 1)과 n3(값 3)의 값이 서로 뒤바뀜

    struct Node* current = &n1;
    while (current != NULL) {
        printf("%d", current->value);  
        current = current->next;
    }
}$$ WHERE id = 92;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에서 출력되는 값을 작성하시오.$$, code = $$def test(v):
    # 입력된 데이터의 타입(자료형)을 판별하는 함수
    if type(v) == type(""): # 문자열(str) 타입인 경우
        return len(v)       # 문자열의 길이를 반환
    elif type(v) == type(100): # 정수(int) 타입인 경우
        return 101
    else: # 그 외의 타입인 경우
        return 20

a = "100.0"        # 문자열(str) 자료형
b = 100.0          # 실수(float) 자료형
c = (100.0, 200.0) # 튜플(tuple) 자료형

# test(a) + test(b) + test(c) = 5 + 20 + 20 = 45 출력
print(test(a) + test(b) + test(c))$$ WHERE id = 93;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에서 출력되는 값을 작성하시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        int sum = 0;
        try {
            func(); // func()를 호출하여 NullPointerException이 발생함
        } catch(NullPointerException e) {
            sum = sum + 1; // 발생한 예외와 일치하므로 sum은 1이 됨
        } catch(Exception e) {
            sum = sum + 10; // 위에서 이미 예외가 처리되었으므로 실행되지 않음
        } finally {
            sum = sum + 100; // 예외 발생 여부와 상관없이 무조건 실행되므로 sum은 101이 됨
        }
        System.out.print(sum); // 101 출력
    }
    
    // 예외를 호출한 곳으로 던지는(throws) 메서드
    static void func() throws Exception {
        throw new NullPointerException(); // 의도적으로 NullPointerException 예외를 발생시킴
    }
}$$ WHERE id = 94;
UPDATE hist_coding_quiz SET instruction = $$아래 코드에서 출력되는 값을 작성하시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        int sum = 0;
        try {
            func(); // func()를 호출하여 NullPointerException이 발생함
        } catch(NullPointerException e) {
            sum = sum + 1; // 발생한 예외와 일치하므로 sum은 1이 됨
        } catch(Exception e) {
            sum = sum + 10; // 위에서 이미 예외가 처리되었으므로 실행되지 않음
        } finally {
            sum = sum + 100; // 예외 발생 여부와 상관없이 무조건 실행되므로 sum은 101이 됨
        }
        System.out.print(sum); // 101 출력
    }
    
    // 예외를 호출한 곳으로 던지는(throws) 메서드
    static void func() throws Exception {
        throw new NullPointerException(); // 의도적으로 NullPointerException 예외를 발생시킴
    }
}
}$$ WHERE id = 95;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
 
  public static void main(String[] args) {
 
    int a=5,b=0;
 
    try{
      System.out.print(a/b); // 정수를 0으로 나누었기 때문에 ArithmeticException 예외가 발생함
    }catch(ArithmeticException e){
      System.out.print("출력1"); // 발생한 예외와 일치하므로 "출력1"이 출력됨
    }catch(ArrayIndexOutOfBoundsException e) {
      System.out.print("출력2");
    }catch(NumberFormatException e) {
      System.out.print("출력3");
    }catch(Exception e){
      System.out.print("출력4"); // 위에서 이미 예외가 처리되었으므로 실행되지 않음
    }finally{
      System.out.print("출력5"); // 예외 발생 여부와 상관없이 무조건 마지막에 "출력5"가 출력됨
    }
  }
}$$ WHERE id = 96;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        new Child(); // Child 객체 생성 프로세스 시작 (상속 구조)
        System.out.println(Parent.total); // 최종 계산된 total 값 출력 (18)
    }
}
 
class Parent {
    static int total = 0; // 클래스 공통 정적 변수
    int v = 1; // Parent의 인스턴스 변수 v
 
    public Parent() {
        total += (++v); // [1단계] Parent의 v가 2가 되고 total에 더해짐 (total = 2)
        show();         // [2단계] 동적 바인딩에 의해 Child의 show()가 실행됨 (total = 2 + 2*2 = 6)
    }
 
    public void show() {
        total += total;
    }
}
 
class Child extends Parent {
    int v = 10; // Child의 인스턴스 변수 v (Parent의 v와는 별개)
 
    public Child() {
        // [3단계] Parent 생성자가 완료된 후 실행됨
        v += 2;         // Child의 v가 12가 됨
        total += v++;   // [4단계] total에 12를 더하고 v는 13이 됨 (total = 6 + 12 = 18)
        show();         // [5단계] Child의 show() 실행 (total = 18 + 18*2 = 54가 되지만 현재 버전의 함정 분석 필요)
    }
 
    @Override
    public void show() {
        total += total * 2; // total = total + (total * 2) 와 같음 (즉, 기존 total의 3배가 됨)
    }
}$$ WHERE id = 97;
UPDATE hist_coding_quiz SET instruction = $$문장(Statement) 커버리지 테스트를 수행하려고 한다. 코드를 아래의 제어 흐름도 빈칸에 연결되도록 작성하고 문장 커버리지 순서대로 작성하시오.$$, code = $$int Main(int b[], int m, int x) {
    int a = 0;
    while (a < m || b[a] < x) {
        if (b[a] < 0)
            b[a] = -b[a];
        a++;
    }
    return 1;
}

1. (    ①    )    2. (    ②    )    3. (    ③    )    4. (    ④    )    5. (    ⑤    )  6. (    ⑥    )1. (    ①    )    2. (    ②    )    3. (    ③    )    4. (    ④    )    5. (    ⑤    )  6. (    ⑥    )
문장 커버리지 순서 1 → 2  → (          ⑦           )$$ WHERE id = 98;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
 
    public static void main(String[] args) {
        int[] data = {3, 5, 8, 12, 17};
        // 인덱스 0부터 4까지 전체 구간으로 함수 시작
        System.out.println(func(data, 0, data.length - 1));
    }
 
    static int func(int[] a, int st, int end) {
        // st와 end가 같아지면 데이터가 1개뿐이므로 0을 반환하고 재귀 종료
        if (st >= end) return 0;
        
        int mid = (st + end) / 2;
        
        // 중간 위치의 배열 값 + Math.max(왼쪽 구간 결과, 오른쪽 구간 결과)
        return a[mid] + Math.max(func(a, st, mid), func(a, mid + 1, end));
    } 
 
}$$ WHERE id = 99;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$# 노드(트리의 한 요소)를 만드는 클래스
class Node:
    def __init__(self, value):
        self.value = value      # 노드가 가지는 값
        self.children = []      # 자식 노드들을 저장하는 리스트

# 리스트를 이용해 이진 트리 형태로 생성
def tree(li):
    # 리스트의 각 값을 Node 객체로 생성
    nodes = [Node(i) for i in li]

    # 부모 노드에 자식 노드를 연결
    for i in range(1, len(li)):
        nodes[(i - 1) // 2].children.append(nodes[i])

    # 루트 노드 반환
    return nodes[0]

# 홀수 레벨(1, 3, ...)에 있는 노드 값만 더하는 함수
def calc(node, level=0):
    # 노드가 없으면 0 반환
    if node is None:
        return 0

    # 현재 레벨이 홀수면 값을 더하고,
    # 짝수면 0을 더한 뒤 자식 노드들도 재귀적으로 계산
    return (node.value if level % 2 == 1 else 0) + \
           sum(calc(n, level + 1) for n in node.children)

# 트리를 만들 데이터
li = [3, 5, 8, 12, 15, 18, 21]

# 트리 생성
root = tree(li)

# 결과 출력
print(calc(root))$$ WHERE id = 100;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>

typedef struct student {
    char* name;
    int score[3];
} Student;

int dec(int enc) {
    return enc & 0xA5; // 입력값과 0xA5(이진수 10100101)의 비트 AND 연산
}

int sum(Student* p) {
    return dec(p->score[0]) + dec(p->score[1]) + dec(p->score[2]);
}

int main() {
    Student s[2] = { "Kim", {0xA0, 0xA5, 0xDB}, "Lee", {0xA0, 0xED, 0x81} };
    Student* p = s;
    int result = 0;

    for (int i = 0; i < 2; i++) {
        result += sum(&s[i]);
    }
    printf("%d", result); // 908 출력
    return 0;
}$$ WHERE id = 101;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        // 문자열 "5"를 인자로 전달하여 calc 메서드 호출
        System.out.println(calc("5")); 
    }

    // 정수(int)를 매개변수로 받는 오버로딩 메서드 (피보나치 수열 구조)
    static int calc(int value) {
        if (value <= 1) return value;
        return calc(value - 1) + calc(value - 2);
    }

    // 문자열(String)을 매개변수로 받는 오버로딩 메서드
    static int calc(String str) {
        int value = Integer.valueOf(str); // 문자열 "5"를 정수 5로 변환
        if (value <= 1) return value;
        // 정수 연산(value - 1, value - 3)의 결과가 인자로 들어가므로 
        // 다음 호출부터는 위의 정수형 calc(int value) 메서드를 실행함
        return calc(value - 1) + calc(value - 3); 
    }
}$$ WHERE id = 102;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>

char Data[5] = {'B', 'A', 'D', 'E'}; // 마지막 Data[4]는 전역 변수 특성상 0(NULL)으로 초기화됨
char c;

int main(){
   int i, temp, temp2;

   c = 'C';
   // [출력 1] Data[3]인 'E'(아스키코드 69)에서 Data[1]인 'A'(아스키코드 65)를 뺀 값인 4를 출력
   printf("%d\n", Data[3]-Data[1]);

   // 'C'보다 아스키코드가 큰 글자를 찾을 때까지 루프 작동
   for(i=0; i<5; i++){
       if(Data[i]>c) // Data[2]인 'D'가 'C'보다 크므로 i가 2일 때 break
           break;
   }

   // [배열 삽입 알고리즘] i=2인 위치에 'C'를 삽입하고 원래 있던 'D'를 temp에 보관
   temp = Data[i]; // temp = 'D'
   Data[i] = c;    // Data[2] = 'C'
   i++;            // i는 3이 됨

   // 뒤쪽 원소들을 한 칸씩 뒤로 밀어내는 루프
   for(; i<5; ++i){   
       temp2 = Data[i]; // i=3일 때 temp2 = 'E', i=4일 때 temp2 = 0
       Data[i] = temp;  // Data[3] = 'D', Data[4] = 'E'
       temp = temp2;    // temp = 'E', temp = 0
   }

   // 최종 배열의 모든 원소를 이어서 출력
   for(i=0; i<5; i++)
       printf("%c", Data[i]); // ABCDE 출력
}$$ WHERE id = 103;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>

void set(int** arr, int* data, int rows, int cols) {
    // 인덱스 변환 식에 따라 2차원 배열에 데이터를 배치
    // 예: i=8일 때 ((8+1)/3)%3 = 0, (8+1)%3 = 0이므로 arr[0][0]에 data[8]인 9가 저장됨
    for (int i = 0; i < rows * cols; ++i) {
        arr[((i + 1) / rows) % rows][(i + 1) % cols] = data[i];
    }
}
 
int main() {
    int rows = 3, cols = 3, sum = 0;
    int data[] = {5, 2, 7, 4, 1, 8, 3, 6, 9}; 
    int** arr;
    
    // 3x3 구조의 2차원 포인터 배열 동적 할당
    arr = (int**) malloc(sizeof(int*) * rows);
    for (int i = 0; i < cols; i++) {
        arr[i] = (int*) malloc(sizeof(int) * cols);
    }
 
    set(arr, data, rows, cols);
 
    // arr[0][0]부터 arr[2][2]까지 순서대로 방문하며 
    // i가 짝수(0, 2, 4, 6, 8)일 때는 더하고, 홀수(1, 3, 5, 7)일 때는 뺌
    // 계산식: +9 -5 +2 -7 +4 -1 +8 -3 +6
    for (int i = 0; i < rows * cols; i++) {
        sum += arr[i / rows][i % cols] * (i % 2 == 0 ? 1 : -1);
    }
 
    // 할당했던 메모리 해제
    for(int i=0; i<rows; i++) {
        free(arr[i]);
    }
    free(arr);
 
    printf("%d", sum); // 최종 결과인 13 출력
}$$ WHERE id = 104;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>
 
typedef struct Data {
    int value;
    struct Data *next;
} Data;
 
// 리스트의 맨 앞에 새 노드를 추가하는 함수
Data* insert(Data* head, int value) {
    Data* new_node = (Data*)malloc(sizeof(Data));
    new_node->value = value;
    new_node->next = head;
    return new_node;
}
 
// 특정 값을 가진 노드를 찾아서 리스트의 맨 앞으로 이동시키는 함수
Data* reconnect(Data* head, int value) {
    if (head == NULL || head->value == value) return head;
    Data *prev = NULL, *curr = head;
    while (curr != NULL && curr->value != value) {
        prev = curr;
        curr = curr->next;
    }
 
    if (curr != NULL && prev != NULL) {
        prev->next = curr->next; // 원래 자리에서 노드 연결 끊기
        curr->next = head;       // 맨 앞으로 타겟 노드 연결
        head = curr;             // 헤더 포인터 전환
    }
    return head;
}
 
int main() {
    Data *head = NULL, *curr;
    
    // 1부터 5까지 순서대로 맨 앞에 삽입
    // 결과 리스트: 5 -> 4 -> 3 -> 2 -> 1
    for (int i = 1; i <= 5; i++) {
        head = insert(head, i);
    }
 
    // 값이 3인 노드를 찾아 맨 앞으로 이동시킴
    // 결과 리스트: 3 -> 5 -> 4 -> 2 -> 1
    head = reconnect(head, 3);
 
    // 리스트 전체 순회 출력
    for (curr = head; curr != NULL; curr = curr->next)
        printf("%d", curr->value); // 35421 출력
    return 0; 
}$$ WHERE id = 105;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java 코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        // 문자열 "5"를 인자로 전달하여 calc 메서드 호출
        System.out.println(calc("5")); 
    }

    // 정수(int)를 매개변수로 받는 오버로딩 메서드 (피보나치 수열 구조)
    static int calc(int value) {
        if (value <= 1) return value;
        return calc(value - 1) + calc(value - 2);
    }

    // 문자열(String)을 매개변수로 받는 오버로딩 메서드
    static int calc(String str) {
        int value = Integer.valueOf(str); // 문자열 "5"를 정수 5로 변환
        if (value <= 1) return value;
        // 정수 연산(value - 1, value - 3)의 결과가 인자로 들어가므로 
        // 다음 호출부터는 위의 정수형 calc(int value) 메서드를 실행함
        // 식: calc(4) + calc(2)
        return calc(value - 1) + calc(value - 3); 
    }
}$$ WHERE id = 106;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
    public static void change(String[] data, String s){
        // 배열은 참조(Reference)가 전달되므로 원본 배열의 0번 인덱스 값이 "B"로 변경됨
        data[0] = s;
        // s는 Call by Value로 넘어온 지역 변수(복사본)이므로 
        // 여기서 "Z"를 대입해도 main 메서드의 변수 s에는 아무런 영향을 주지 않음
        s = "Z";
    }
    
    public static void main(String[] args) {
        String data[] = { "A" };
        String s = "B";
        
        change(data, s);
        // data[0]은 "B"로 바뀌었고, s는 그대로 "B"이므로 BB가 출력됨
        System.out.print(data[0] + s);
    }
}$$ WHERE id = 107;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$public class Main {
 
    static interface F {
        int apply(int x) throws Exception;
    }
 
    public static int run(F f) {
        try {
            // f.apply(3)을 실행함
            return f.apply(3);
        } catch (Exception e) {
            // 예외가 발생하면 7을 반환함
            return 7;
        }
    }
 
    public static void main(String[] args) {
 
        // 첫 번째 람다식: x가 2보다 크면 예외를 던짐
        F f = (x) -> {
            if (x > 2) {
                throw new Exception();
            }
            return x * 2;
        };
 
        // run(f)는 7을 반환하고, run((int n) -> n + 9)는 12를 반환하여 둘을 더한 19를 출력함
        System.out.print(run(f) + run((int n) -> n + 9));
    }
 
}$$ WHERE id = 108;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$public class Main{
 
    public static class Parent {
 
        public int x(int i) { return i + 2; }
        // 정적(static) 메서드는 오버라이딩되지 않고 하이딩(Hiding)됨
        public static String id() { return "P";}
        
    }
 
    public static class Child extends Parent {
        
        // 인스턴스 메서드 오버라이딩 (다형성 적용)
        public int x(int i) { return i + 3; }
        public String x(String s) { return s + "R"; }
        // 부모의 정적 메서드와 이름이 같은 정적 메서드 정의
        public static String id() { return "C"; }
        
    }
 
    public static void main(String[] args) {
 
        // 부모 타입의 참조 변수로 자식 인스턴스를 참조 (다형성)
        Parent ref = new Child();
        
        // ref.x(2)는 오버라이딩된 자식의 x(int)가 호출되어 2 + 3 = 5
        // ref.id()는 정적 메서드이므로 참조 변수의 선언 타입(Parent)을 따라 "P"가 선택됨
        System.out.println(ref.x(2) + ref.id()); // 5P 출력
        
    }
    
}$$ WHERE id = 109;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
#define SIZE 3
 
typedef struct {
    int a[SIZE];
    int front;
    int rear;
} Queue;
 
void enq(Queue* q, int val){
    q->a[q->rear] = val; 
    // 데이터를 넣은 후 rear 인덱스를 1 증가시키고, SIZE로 나눈 나머지를 취함 (원형 큐 구조)
    q->rear = (q->rear + 1) % SIZE;
}
 
int deq(Queue* q) {
    int val = q->a[q->front];
    // 데이터를 꺼낸 후 front 인덱스를 1 증가시키고, SIZE로 나눈 나머지를 취함
    q->front = (q->front + 1) % SIZE;
    return val;
}
 
int main() {
    Queue q = {{0}, 0, 0}; // 배열 0으로 초기화, front = 0, rear = 0
 
    enq(&q, 1); // a[0] = 1 저장, rear = 1
    enq(&q, 2); // a[1] = 2 저장, rear = 2
    deq(&q);    // a[0]의 1을 꺼냄, front = 1
    enq(&q, 3); // a[2] = 3 저장, rear = (2+1)%3 = 0
    
    int first = deq(&q);  // a[1]의 2를 꺼냄, front = 2
    int second = deq(&q); // a[2]의 3을 꺼냄, front = (2+1)%3 = 0
    
    // 2 그리고 3 출력
    printf("%d 그리고 %d", first, second);
    
    return 0;
}$$ WHERE id = 110;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
struct dat {
    int x;
    int y;
};
 
int main() {
    struct dat a[] = {{1, 2}, {3, 4}, {5, 6}};
    struct dat* ptr = a;
    struct dat** pptr = &ptr;
 
    // (*pptr)은 싱글 포인터인 ptr과 같으며, ptr은 배열 a의 시작 주소를 가리킵니다.
    // 즉, (*pptr)[1]은 a[1]을 의미하고, (*pptr)[2]는 a[2]를 의미합니다.
    // 구조체 배열 a[1]의 값 {3, 4}를 a[2]의 값 {5, 6}으로 통째로 변경합니다.
    (*pptr)[1] = (*pptr)[2];
    
    // 복사된 a[1]의 멤버 변수 x와 y를 출력하므로 5 그리고 6이 출력됨
    printf("%d 그리고 %d", a[1].x, a[1].y);
 
    return 0;
}$$ WHERE id = 111;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$public class Main{
    public static class BO {
        public int v;
        public BO(int v) {
            this.v = v;
        }
    }
    public static void main(String[] args) {
        BO a = new BO(1);
        BO b = new BO(2);
        BO c = new BO(3);
        
        BO[] arr = {a, b, c};
        
        BO t = arr[0];
        arr[0] = arr[2];
        arr[2] = t;
        
        arr[1].v = arr[0].v;
        System.out.println(a.v + "a" + b.v + "b" + c.v);
    }
}$$ WHERE id = 112;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>
 
struct node {
    int p;
    struct node* n;
};
 
int main() {
    struct node a = {1, NULL};
    struct node b = {2, NULL};
    struct node c = {3, NULL};
 
    // 14번째 줄 실행 후 구조: a -> b -> c -> NULL
    a.n = &b; b.n = &c; c.n = NULL;
    
    // 15번째 줄 실행 후 구조: c -> a -> b -> NULL (연결 관계 변경)
    c.n = &a; a.n = &b; b.n = NULL;
    
    // 시작점을 c 노드로 지정
    struct node* head = &c;
    
    // head(c)의 값, head->n(a)의 값, head->n->n(b)의 값을 차례대로 출력
    printf("%d %d %d", head->p, head->n->p, head->n->n->p);
    return 0;
}$$ WHERE id = 113;
UPDATE hist_coding_quiz SET instruction = $$다음은 Pyhon언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$lst = [1,2,3] 
dst = {i : i*2 for i in lst} # 딕셔너리 컴프리헨션 실행 -> {1: 2, 2: 4, 3: 6}
s = set(dst.values())        # 현재 dst의 값들(2, 4, 6)로 집합 생성 -> {2, 4, 6}
lst[0] = 99                  # 원본 리스트 수정 (dst와 s에는 영향을 주지 않음)
dst[2] = 7                   # dst의 key 2에 해당하는 값을 7로 변경 -> {1: 2, 2: 7, 3: 6}
s.add(99)                    # 집합 s에 99 추가 -> {2, 4, 6, 99}

# s와 현재 dst.values()의 집합 {2, 7, 6}의 교집합(&)을 구함 -> {2, 6}
# 교집합의 길이(원소 개수)를 출력하므로 2가 출력됨
print(len(s & set(dst.values())))$$ WHERE id = 114;
UPDATE hist_coding_quiz SET instruction = $$다음은 C언어의 문제이다. 아래 코드를 보고 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
#include <stdlib.h>

// 연결 리스트 노드 구조체
struct node {
    char c;             // 문자 저장
    struct node* p;     // 다음 노드(이전 노드) 포인터
};

// 문자열을 역순 연결 리스트로 만드는 함수
struct node* func(char* s) {
    struct node* h = NULL, *n;   // h: 헤드, n: 새 노드

    while(*s) {                  // 문자열 끝('\0')까지 반복
        n = malloc(sizeof(struct node)); // 새 노드 동적 할당
        n->c = *s++;             // 현재 문자 저장 후 다음 문자로 이동
        n->p = h;                // 새 노드가 기존 헤드를 가리킴
        h = n;                   // 새 노드를 새로운 헤드로 설정
    }

    return h;                    // 연결 리스트 반환
}

int main() {
    struct node* n = func("BEST"); // 문자열을 연결 리스트로 생성

    while(n) {                    // 연결 리스트 끝까지 출력
        putchar(n->c);            // 문자 출력
        struct node* t = n;       // 현재 노드 저장
        n = n->p;                 // 다음 노드로 이동
        free(t);                  // 메모리 해제
    }

    return 0;
}$$ WHERE id = 115;
UPDATE hist_coding_quiz SET instruction = $$다음은 C코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
struct Test {
    int i;
    const char *g;
};
 
int main() {
    struct Test test[] = {{1, "AB"}, {2, "DC"}, {3, "EB"}}; 
    // 포인터 p가 test[1]의 주소를 가리킴 (test[1]의 i = 2, g = "DC")
    struct Test *p = &test[1]; 
    
    // p->g는 문자열 "DC"의 시작 주소
    // p->i - 1은 2 - 1 = 1
    // 시작 주소에서 1만큼 더하므로 인덱스 1번인 'C'의 주소부터 문자열(%s)로 출력함
    printf("%s", p->g + (p->i - 1)); // C 출력
    return 0;
}$$ WHERE id = 116;
UPDATE hist_coding_quiz SET instruction = $$다음은 C코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
int main(void) {
    char str[] = "REPUBLICOFKOREA";
    int a = 0;
 
    // 문자열의 끝을 나타내는 널 문자('\0')를 만날 때까지 카운트 (문자열 길이 계산)
    // "REPUBLICOFKOREA"의 길이는 15이므로, 루프 종료 시 a는 15가 됨
    while (str[a] != '\0')
        ++a;
 
    // str[15 - 2] 즉, str[13]의 문자 하나를 출력함
    // 인덱스 13번에 해당하는 문자는 뒤에서 두 번째 글자인 'E'
    putchar(str[a - 2]);
    return 0;
}$$ WHERE id = 117;
UPDATE hist_coding_quiz SET instruction = $$다음은 C코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
 
struct Node {
    struct Node* next;
    unsigned int x;
};
 
int main() {
    struct Node t1 = { 0, 5u };
    struct Node t2 = { 0, 7u };
    struct Node t3 = { 0, 11u };
 
    // t3 -> t2 -> t1 순서로 노드를 연결
    t3.next = &t2;
    t2.next = &t1;
 
    // 시작 노드를 t3로 설정
    struct Node* curr = &t3;
    int sum = 0;
 
    // 연결 리스트를 순회하며 sum 값 누적 연산 수행
    while (curr) {
        sum = sum * 3 + curr->x;
        curr = curr->next;
    }
 
    // 비트 XOR 연산 및 덧셈 연산 수행
    sum = (sum ^ 42u) + 100u;
 
    printf("%u\n", sum);
}$$ WHERE id = 118;
UPDATE hist_coding_quiz SET instruction = $$아래 코드는 Machine 이라는 인터페이스를 정의하고 WashingMachine 클래스에서 해당 인터페이스를 사용하고자 한다. 빈칸에 들어갈 올바른 키워드를 작성하시오. interface Machine {$$, code = $$void run();
}
 
class WashingMachine (____빈칸____) Machine {  
    private String name;
 
    public WashingMachine() {
        this.name = "LG Washer";
    }
 
    public void run() {
        System.out.println("Washing machine running");
    }
}
 
public class Main {
    public static void main(String[] args) {
        WashingMachine wm = new WashingMachine();
        wm.run();
    }
}$$ WHERE id = 119;
UPDATE hist_coding_quiz SET instruction = $$다음은 파이썬에 대한 문제이다. 아래 코드를 확인하여 출력값에 알맞는 값을 작성하시오.$$, code = $$data = [
    [3, 5, 2, 4, 1],
    [4, 5, 1],
    [4, 4, 1, 5, 4],
    [4, 5]
]
 
result = {}
 
for index, lis in enumerate(data):
    list_sum = sum(lis)
    list_len = len(lis)
 
    result[index] = (list_sum, list_len)
 
print(result)

0: (①, ②), 1: (③, ④), 2: (⑤, ⑥), 3: (⑦, ⑧)}$$ WHERE id = 120;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java의 상속과 생성자 호출에 관한 코드이다. 밑줄에 알맞은 단어를 작성하시오. // 부모 클래스(상위 클래스) 정의$$, code = $$class Rectangle {
    int width, height; // 가로와 세로를 저장할 멤버 변수
 
    // 부모 클래스의 생성자: 가로와 세로 길이를 받아 초기화
    Rectangle(int width, int height) {
        this.width = width;
        this.height = height;
    }
}
 
// 자식 클래스(하위 클래스) 정의: Rectangle 클래스를 상속받음
class Square extends Rectangle {
 
    // 자식 클래스의 생성자: 정사각형이므로 한 변의 길이(a)만 받음
    Square(int a) {
        // 빈칸 정답: super
        // 부모 클래스의 생성자인 Rectangle(int width, int height)를 인위적으로 호출
        super(a, a); 
    }
 
    // 사각형의 면적을 반환하는 메서드
    int getSquareArea() {
        // 부모 클래스로부터 상속받은 width와 height 변수를 그대로 사용
        return width * height; 
    }
}
 
// 프로그램 실행을 위한 메인 클래스
public class Main {
    public static void main(String[] args) {
        // 한 변의 길이가 10인 Square 객체(정사각형) 생성
        Square sq = new Square(10);
        
        // 면적 구하기 메서드를 호출하고 결과(100)를 출력
        System.out.println(sq.getSquareArea());
    }
}$$ WHERE id = 121;
UPDATE hist_coding_quiz SET instruction = $$다음은 C코드에 대한 문제이다. 아래 코드를 확인하여 알맞는 출력값을 작성하시오.$$, code = $$#include <stdio.h>
int main() {
    // 변수 선언
    int x = 7, y = 4, z;

    // y % 3 = 4 % 3 = 1
    // 1 > 1 은 거짓(0)
    // 따라서 z = 0
    z = y % 3 > 1;

    // x > 5 는 7 > 5 이므로 참(1)
    // 1 && 0 = 0
    // 따라서 z = 0
    z = x > 5 && z;

    // z 출력
    printf("%d", z);

    return 0;
}$$ WHERE id = 122;
UPDATE hist_coding_quiz SET instruction = $$다음은 Java에 대한 코드이다. 알맞는 출력값을 작성하시오.$$, code = $$enum Tri {
    A("A"), B("AB"), C("ABC");

    private String code;

    // 생성자
    Tri(String code) {
        this.code = code;
    }

    // code 값을 반환하는 메서드
    public String code() {
        return code;
    }
}

public class Main {
    public static void main(String[] args) {

        // Tri.A.name()은 "A"를 반환
        // "A".length()는 1
        // Tri.values()[1]은 두 번째 열거형인 B
        Tri t = Tri.values()[Tri.A.name().length()];

        // B의 code 값인 "AB"를 출력
        System.out.print(t.code());
    }
}$$ WHERE id = 123;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드의 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

int avg(int arr[], int size) {
    int sum = 0;
    for (int i = 0; i < size; i++)
        sum += arr[i];
    return sum / size;
}

float favg(int arr[], int size) {
    float sum = 0;
    for (int i = 0; i < size; i++)
        sum += arr[i];
    return sum / size;
}

int main() {
    int data[] = {10, 20, 30, 40, 50, 60, 70, 80, 90, 80};
    printf("%.2f", (float)avg(data, 10) + favg(data, 10));
    return 0;
}$$ WHERE id = 126;
UPDATE hist_coding_quiz SET instruction = $$입력값으로 HumanDev를 주었을 때 다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$i = input()
x = []
for word in i.split():
    x.append(word)
y = ''.join(x)
z = ''.join(c for c in y[::-1] if c not in 'ong')
print(z)$$ WHERE id = 128;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드의 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

struct fns {
    int* (*fn)(int*);
} mine;

int* dummy(int *d) {
    return d + 1;
}

int main() {
    struct fns mine;
    int n[] = {16, 32};
    mine.fn = dummy;
    printf("%x", *mine.fn(n));
    return 0;
}$$ WHERE id = 129;
UPDATE hist_coding_quiz SET instruction = $$다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$lst = list(range(10))
for c in lst[::-2]:
    print(c, end='A')
print()$$ WHERE id = 130;
UPDATE hist_coding_quiz SET instruction = $$다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$def f(a):
    m = [[x] for x in a]
    b = m[:]
    for i in range(len(b) - 1):
        b[i+1] += b[i]
    return sum(len(x) for x in m)
print(f([1, 2, 3, 4]))$$ WHERE id = 131;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드의 실행 결과를 쓰시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        int x1 = 9;
        int x2 = 2;
        String x3 = "3";
        System.out.println(x1 + x2 + "2" + x3);
    }
}$$ WHERE id = 132;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드의 실행 결과를 쓰시오.$$, code = $$class A {
    String f(Object x) {
        return "1";
    }
    String g() {
        return f("a");
    }
}

class B extends A {
    String f(Object x) {
        return "2";
    }
    String f(String x) {
        return "3";
    }
}

public class Main {
    public static void main(String[] args) {
        A a = new B();
        System.out.println(a.g());
    }
}$$ WHERE id = 135;
UPDATE hist_coding_quiz SET instruction = $$입력값으로 HumanDev를 주었을 때 다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$i = input()
x = []
for word in i.split():
    x.append(word)
y = ''.join(x)
z = ''.join(c for c in y[::-1] if c not in 'ong')
print(z)$$ WHERE id = 136;
UPDATE hist_coding_quiz SET instruction = $$다음 C언어 코드의 실행 결과를 쓰시오.$$, code = $$#include <stdio.h>

struct fns {
    int* (*fn)(int*);
} mine;

int* dummy(int *d) {
    return d + 1;
}

int main() {
    struct fns mine;
    int n[] = {16, 32};
    mine.fn = dummy;
    printf("%x", *mine.fn(n));
    return 0;
}$$ WHERE id = 137;
UPDATE hist_coding_quiz SET instruction = $$다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$lst = list(range(10))
for c in lst[::-2]:
    print(c, end='A')
print()$$ WHERE id = 138;
UPDATE hist_coding_quiz SET instruction = $$다음 Python 코드의 실행 결과를 쓰시오.$$, code = $$def f(a):
    m = [[x] for x in a]
    b = m[:]
    for i in range(len(b) - 1):
        b[i+1] += b[i]
    return sum(len(x) for x in m)
print(f([1, 2, 3, 4]))$$ WHERE id = 139;
UPDATE hist_coding_quiz SET instruction = $$다음 Java 코드의 실행 결과를 쓰시오.$$, code = $$public class Main {
    public static void main(String[] args) {
        int x1 = 9;
        int x2 = 2;
        String x3 = "3";
        System.out.println(x1 + x2 + "2" + x3);
    }
}$$ WHERE id = 140;

-- 언어 라벨 오타 수정: 코드 내용은 명백히 Java인데 language가 python으로 잘못 들어간 3건
UPDATE hist_coding_quiz SET language = 'java' WHERE id IN (8, 94, 95);

COMMIT;

-- ===== 롤백 =====
-- BEGIN;
-- ALTER TABLE hist_coding_quiz DROP COLUMN IF EXISTS instruction;
-- ALTER TABLE hist_coding_quiz DROP COLUMN IF EXISTS code;
-- UPDATE hist_coding_quiz SET language = 'python' WHERE id IN (8, 94, 95);
-- COMMIT;