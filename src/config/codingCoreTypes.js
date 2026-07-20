// 코딩핵심: 코딩 기출문제(hist_coding_quiz)를 유형별로 미리 분류해두고,
// 같은 유형에서 오답이 쌓이면 그 유형의 대표 문제로 다시 학습할 수 있게 하는 데이터.
// HIST_TYPE_MAP의 key는 hist_coding_quiz의 chapter_id (App.js의 stateId `hc-{chapter_id}-1`와 대응).
// 새 회차 기출문제가 DB에 추가되면 이 매핑에도 chapter_id를 추가해줘야 분류에 잡힌다.

export const CODING_CORE_TYPES = [
  {
    id: 'ptr',
    label: '포인터 유형',
    desc: '포인터를 계속 따라가며 값을 추적하는 유형 (배열-포인터, 구조체 포인터, 연결 리스트, 참조 전달)',
    pitfalls: [
      '구조체 포인터는 -> 로 멤버 접근, 포인터가 아닌 변수 자체는 . 으로 접근 — 헷갈리면 그 변수가 포인터인지부터 확인',
      '노드를 연결한다는 건 값을 복사하는 게 아니라 주소를 저장하는 것 — 포인터가 가리키는 값을 바꾸면 원본도 함께 바뀐다',
      '배열이나 객체를 함수에 넘기면 "참조"가 전달되어 함수 안에서 내용을 바꾸면 원본에도 반영되지만, 지역 변수를 새로 만들면 원본과 무관해진다',
      'p = p->next 처럼 다음 노드로 넘어가는 코드를 빠뜨리면 무한루프이므로, 한 줄씩 손으로 주소를 그려가며 추적하기',
    ],
    practice: {
      language: 'c',
      level: '기출 대비 · 상',
      code: `#include <stdio.h>
struct Node { int val; struct Node* next; };

int main() {
    struct Node n1 = {3, NULL};
    struct Node n2 = {5, NULL};
    struct Node n3 = {7, NULL};
    n1.next = &n2;
    n2.next = &n3;

    struct Node* p = &n1;
    int sum = 0;
    while (p != NULL) {
        p->val *= 2;
        sum += p->val;
        p = p->next;
    }
    printf("%d\\n", sum);
    printf("%d", n2.val);
    return 0;
}`,
      answer: '30\n10',
      explanation: 'p는 n1부터 시작해 next를 따라 n2, n3로 이동한다. n1.val=3*2=6(sum=6) → n2.val=5*2=10(sum=16) → n3.val=7*2=14(sum=30). n2.val은 이 과정에서 10으로 바뀌었으므로 마지막 출력도 10.',
    },
  },
  {
    id: 'str',
    label: '문자열 변형 유형',
    desc: '문자열을 자르고 뒤집고 조합하는 유형 (슬라이싱, 인덱스 연산, ==/equals, split/substring)',
    pitfalls: [
      '문자열 인덱스는 0부터 시작, substring(a,b)나 슬라이싱 [a:b]는 b번째는 포함하지 않는다',
      'Java에서 문자열 리터럴끼리는 ==으로 같아도 true가 나올 수 있지만, new String()으로 만든 건 ==이 항상 false — 값 비교는 equals() 사용',
      '반복문 인덱스를 거꾸로 돌 때는 "원본 문자열 기준 인덱스"인지 "새로 만드는 문자열 기준 인덱스"인지 구분하기',
      '문자를 아스키코드로 변환해서 더하고 빼는 문제는 알파벳을 손으로 나열해두고 몇 칸 이동하는지 세어보기',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 중상',
      code: `public class Main {
    public static void main(String[] args) {
        String s = "PROCESSING";
        StringBuilder sb = new StringBuilder();
        for (int i = s.length() - 1; i >= 0; i--) {
            if (i % 2 == 0) sb.append(s.charAt(i));
        }
        String r = sb.toString();
        System.out.println(r);
        System.out.println(r.substring(1, 4));
    }
}`,
      answer: 'NSEOP\nSEO',
      explanation: 's="PROCESSING"(길이10). i를 9부터 0까지 거꾸로 돌며 짝수 인덱스(8,6,4,2,0)의 문자만 순서대로 이어붙이면 N,S,E,O,P → "NSEOP". substring(1,4)는 인덱스 1,2,3(끝 4는 미포함)인 "SEO".',
    },
  },
  {
    id: 'inherit',
    label: '클래스 상속 유형',
    desc: 'extends, super, 생성자 체이닝을 따라가는 유형',
    pitfalls: [
      'super()는 반드시 자식 생성자의 첫 줄에서 호출되며, 부모 생성자가 먼저 끝나야 자식 생성자 본문이 실행된다',
      'this(...)는 같은 클래스의 다른 생성자를 호출 — super()와 마찬가지로 첫 줄에서만 쓸 수 있다',
      '필드 초기화는 부모 생성자 호출이 끝난 뒤, 자식 생성자 본문이 실행되기 전에 이뤄진다는 순서를 기억하기',
      '부모/자식이 같은 이름의 필드를 각각 선언하면(섀도잉) 실제로는 서로 다른 두 개의 필드가 존재한다',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 상',
      code: `class Base {
    int x = 1;
    Base(int x) {
        this.x = x;
        print();
    }
    void print() { System.out.println("Base:" + x); }
}
class Derived extends Base {
    int x = 2;
    Derived() {
        super(20);
        System.out.println("Derived:" + x);
    }
    void print() { System.out.println("Override:" + x); }
}
public class Main {
    public static void main(String[] args) {
        Base b = new Derived();
        System.out.println(b.x);
    }
}`,
      answer: 'Override:0\nDerived:2\n20',
      explanation: 'super(20)이 Base(int) 생성자를 호출하며 this.x=20(Base.x=20)을 대입한 뒤 print()를 호출하는데, 실제 객체가 Derived이므로 오버라이딩된 Derived.print()가 실행된다. 이 시점엔 아직 Derived의 필드 초기화(x=2)가 안 끝나 x는 기본값 0 → "Override:0". super() 반환 후 Derived.x=2로 초기화되고 "Derived:2" 출력. 마지막 b.x는 b의 선언 타입이 Base이므로(필드는 다형성이 적용되지 않음) Base.x=20이 출력된다.',
    },
  },
  {
    id: 'poly',
    label: '다형성 유형',
    desc: '오버라이딩 vs 오버로딩, 업캐스팅, 동적 바인딩을 구분하는 유형',
    pitfalls: [
      '오버로딩(같은 이름, 다른 매개변수)은 컴파일 시점에 "선언된 타입" 기준으로 어떤 메서드를 호출할지 정해진다',
      '오버라이딩(하위 클래스가 재정의)은 실행 시점에 "실제 객체 타입" 기준으로 어떤 몸체가 실행될지 정해진다',
      'static 메서드는 오버라이딩되지 않는다 — 항상 참조 변수의 선언 타입 기준으로 호출된다',
      '인터페이스를 구현한 객체를 호출할 때도 실제로 실행되는 코드는 구현체(implements한 클래스)의 코드다',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 상',
      code: `class Shape {
    String name(Shape s) { return "Shape"; }
    static String kind() { return "S"; }
}
class Circle extends Shape {
    String name(Shape s) { return "Circle"; }
    String name(Circle c) { return "CircleOnly"; }
    static String kind() { return "C"; }
}
public class Main {
    public static void main(String[] args) {
        Shape s = new Circle();
        Circle c = new Circle();
        System.out.println(s.name(c));
        System.out.println(s.kind());
    }
}`,
      answer: 'Circle\nS',
      explanation: 's의 선언 타입은 Shape이므로 오버로딩 후보는 Shape에 있는 name(Shape) 하나뿐(컴파일 시점 결정). 실제 실행은 s가 가리키는 객체가 Circle이므로 Circle이 재정의한 name(Shape)가 호출되어 "Circle". kind()는 static이라 오버라이딩 대상이 아니므로 s의 선언 타입인 Shape.kind()가 호출되어 "S".',
    },
  },
  {
    id: 'static',
    label: 'static 유형',
    desc: 'static 필드·메서드·초기화 블록, C의 static 지역변수를 다루는 유형',
    pitfalls: [
      'static 필드는 인스턴스마다 따로 있는 게 아니라 클래스 전체가 공유하는 값 — 한 인스턴스에서 바꾸면 다른 인스턴스에서도 바뀐 값이 보인다',
      'static 초기화 블록은 클래스가 처음 로드될 때 딱 한 번만 실행된다 (인스턴스를 만들 때마다 실행되는 게 아님)',
      'C언어에서 함수 안의 static 지역변수는 함수 호출이 끝나도 사라지지 않고 값을 유지한 채 다음 호출에 이어진다',
      'static 메서드 안에서는 인스턴스 필드나 this를 직접 쓸 수 없다',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 중상',
      code: `class Counter {
    static int total = 0;
    int id;
    static { total += 100; }
    Counter() {
        total++;
        id = total;
    }
}
public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        Counter c = new Counter();
        System.out.println(a.id + " " + b.id + " " + c.id);
        System.out.println(Counter.total);
        System.out.println(a.total == c.total);
    }
}`,
      answer: '101 102 103\n103\ntrue',
      explanation: '클래스가 처음 로드될 때 static 블록이 한 번 실행되어 total=100. 객체 3개를 생성하며 total이 101→102→103으로 누적되고, 각 id는 생성 시점의 total 값을 저장한다. total은 static이라 어떤 인스턴스로 접근해도 같은 값(103)이므로 a.total==c.total은 true.',
    },
  },
  {
    id: 'arr',
    label: '배열·반복문 유형',
    desc: '중첩 반복문으로 배열 값을 갱신·비교하는 유형 (정렬, 순위 계산, 다차원 배열)',
    pitfalls: [
      '2차원 배열은 배열[행][열] 순서로 접근 — 행/열을 바꿔 읽으면 결과가 완전히 달라진다',
      '인덱스에 나머지 연산(% )이 나오면 "마지막에서 처음으로 되돌아가는" 순환 구조라는 걸 먼저 파악하기',
      '중첩 반복문은 안쪽 루프부터 끝까지 실행한 뒤 바깥 루프가 한 칸 넘어간다 — 표를 그려가며 손으로 추적하기',
      '중간 결과를 담는 배열을 쓰는 문제는, 그 배열이 다 채워진 "이후"에야 다음 단계가 그 값을 사용한다는 순서를 놓치지 않기',
    ],
    practice: {
      language: 'c',
      level: '기출 대비 · 중상',
      code: `#include <stdio.h>
int main() {
    int a[4][3] = {{3,1,2},{6,5,4},{9,7,8},{2,2,2}};
    int result[4] = {0};
    for (int i = 0; i < 4; i++) {
        int sum = 0;
        for (int j = 0; j < 3; j++) {
            sum += a[i][j];
        }
        result[i] = sum % 10;
    }
    int total = 0;
    for (int i = 0; i < 4; i++) {
        if (result[i] > result[(i + 1) % 4]) total += result[i];
    }
    printf("%d", total);
    return 0;
}`,
      answer: '11',
      explanation: '각 행의 합을 10으로 나눈 나머지: result=[6,5,4,6]. 다음 원소(순환)와 비교해 더 크면 더한다: 6>5(+6), 5>4(+5), 4>6(x), 6>6(x, 같으므로 제외) → 합계 11.',
    },
  },
  {
    id: 'struct',
    label: '구조체·객체 상태 유형',
    desc: 'C 구조체 멤버 연산, 객체 필드가 시간에 따라 바뀌는 상태를 추적하는 유형',
    pitfalls: [
      '(p+1)->멤버 는 p가 가리키는 배열의 "다음 원소"의 멤버에 접근하는 것 — p[1].멤버 와 같은 의미',
      '앞선 줄에서 값을 먼저 바꾸면, 뒤에서 그 값을 쓸 때는 "바뀐 값"이 적용된다 — 처음 초기값이 아니라 갱신된 값으로 계산하기',
      '->는 포인터가 가리키는 구조체의 멤버 접근, .은 구조체 변수 자체의 멤버 접근',
      '객체(참조 타입)를 함수에 넘기고 필드를 바꾸면 원본 객체의 필드도 함께 바뀐다 — 함수가 끝나도 그 변화는 남아있다',
    ],
    practice: {
      language: 'c',
      level: '기출 대비 · 중상',
      code: `#include <stdio.h>
struct Item { char name[10]; int price; int qty; };

int main() {
    struct Item list[3] = {{"pen", 500, 3}, {"cup", 1200, 2}, {"bag", 3000, 1}};
    struct Item* p = list;

    (p + 1)->qty = (p + 1)->qty + p->qty;
    (p + 2)->price = (p + 2)->price - (p + 1)->price;

    int total = 0;
    for (int i = 0; i < 3; i++) {
        total += (p + i)->price * (p + i)->qty;
    }
    printf("%d", total);
    return 0;
}`,
      answer: '9300',
      explanation: 'list[1].qty = 2+3(list[0].qty) = 5. list[2].price = 3000-1200(list[1].price) = 1800. 이후 각 원소의 price*qty를 더하면 500*3 + 1200*5 + 1800*1 = 1500+6000+1800 = 9300.',
    },
  },
  {
    id: 'ctrl',
    label: '연산자·제어문 유형',
    desc: 'switch fall-through, 삼항연산자, 비트연산, 연산자 우선순위를 다루는 유형',
    pitfalls: [
      'switch문은 break가 없으면 매칭된 case부터 아래로 쭉 다 실행된다(fall-through) — default도 예외 아님',
      '삼항연산자 (조건) ? A : B 는 조건이 참이면 A, 거짓이면 B — 우선순위가 낮아서 괄호 없이 쓰면 헷갈리기 쉽다',
      '<<(왼쪽 시프트)는 2를 곱하는 것과 같은 효과, >>(오른쪽 시프트)는 2로 나누는 것과 같은 효과',
      '반복문의 누적 변수를 곱셈으로 시작하면서 초기값을 0으로 두면 결과가 항상 0이 되는 함정을 조심하기',
    ],
    practice: {
      language: 'c',
      level: '기출 대비 · 중',
      code: `#include <stdio.h>
int main() {
    int a = 6, b = 3, c;
    c = (a > b) ? (a << 1) : (b << 1);
    switch (c % 5) {
        case 0: c += 1;
        case 1: c += 2;
        case 2: c += 3;
        case 3: c += 4;
        default: c += 5;
    }
    printf("%d", c);
    return 0;
}`,
      answer: '24',
      explanation: 'a>b가 참이므로 c=a<<1=12. c%5=2이므로 case 2부터 실행되며 break가 없어 case3, default까지 이어져 c += 3+4+5 = 12+12 = 24.',
    },
  },
  {
    id: 'rec',
    label: '재귀함수 유형',
    desc: '재귀 호출이 내려갔다가 다시 올라오며 값을 조합하는 유형',
    pitfalls: [
      '재귀함수는 끝까지 내려갔다가(종료 조건) 다시 올라오면서 계산하는 순서로 추적해야 한다 — 호출 순서와 반환 순서를 헷갈리지 않기',
      '재귀 결과를 조합하는 식(예: left + right*2)이 있으면 곱셈/덧셈 순서까지 정확히 계산하기',
      '종료 조건(base case)을 못 찾으면 무한 재귀 — 종료 조건이 언제 만족되는지 먼저 확인',
      '트리를 그려서 각 호출이 어떤 값을 리턴하는지 아래에서부터 위로 채워나가면 실수를 줄일 수 있다',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 상',
      code: `public class Main {
    static int calc(int[] a, int lo, int hi) {
        if (lo == hi) return a[lo];
        int mid = (lo + hi) / 2;
        int left = calc(a, lo, mid);
        int right = calc(a, mid + 1, hi);
        return left + right * 2;
    }
    public static void main(String[] args) {
        int[] a = {1, 2, 3, 4, 5};
        System.out.println(calc(a, 0, 4));
    }
}`,
      answer: '39',
      explanation: 'calc(0,4)는 calc(0,2)와 calc(3,4)로 나뉜다. calc(0,2)=calc(0,1)+calc(2,2)*2=(a[0]+a[1]*2)+a[2]*2=(1+4)+3*2=11. calc(3,4)=a[3]+a[4]*2=4+10=14. 최종 calc(0,4)=11+14*2=11+28=39.',
    },
  },
  {
    id: 'exc',
    label: '예외처리 유형',
    desc: 'try-catch-finally의 실행 순서와 예외 타입 매칭을 다루는 유형',
    pitfalls: [
      'catch 블록은 코드에 쓰여 있는 순서대로 검사한다 — 예외 타입이 일치하는 첫 번째 catch만 실행되고 나머지는 건너뛴다',
      '배열 범위를 벗어난 접근(ArrayIndexOutOfBoundsException)과 0으로 나누기(ArithmeticException)는 서로 다른 예외 타입 — 어떤 catch가 잡는지 확인',
      'finally 블록은 예외가 나든 안 나든, catch에서 값을 바꾸든 말든 항상 마지막에 실행된다',
      '상위 예외 타입(Exception 등)을 먼저 catch하면 그 아래 있는 구체적인 catch는 실행되지 않는다 — catch 순서는 항상 구체적인 것 → 일반적인 것',
    ],
    practice: {
      language: 'java',
      level: '기출 대비 · 중상',
      code: `public class Main {
    static int process(int x) {
        int[] arr = {10, 20};
        if (x == 2) return arr[5] / x;
        return 100 / x;
    }
    public static void main(String[] args) {
        int result = 0;
        try {
            result = process(2);
        } catch (ArithmeticException e) {
            result = -1;
        } catch (RuntimeException e) {
            result = -2;
        } finally {
            result += 100;
        }
        System.out.println(result);

        try {
            result = process(0);
        } catch (ArithmeticException e) {
            result = -1;
        } finally {
            result += 100;
        }
        System.out.println(result);
    }
}`,
      answer: '98\n99',
      explanation: 'process(2)는 arr[5] 접근에서 ArrayIndexOutOfBoundsException이 발생하는데 이는 ArithmeticException이 아니라 RuntimeException으로 잡혀 result=-2, finally에서 +100 → 98. process(0)은 100/0에서 ArithmeticException이 발생해 result=-1, finally에서 +100 → 99.',
    },
  },
  {
    id: 'coll',
    label: '자료구조 유형',
    desc: '리스트/딕셔너리/큐 등 자료구조의 참조·복사 방식을 다루는 유형',
    pitfalls: [
      'alias = 리스트 는 복사가 아니라 같은 리스트를 가리키는 또 다른 이름 — 한쪽을 바꾸면 둘 다 바뀐다',
      '리스트[:] 같은 슬라이싱은 "얕은 복사(shallow copy)" — 바깥 리스트만 새로 만들어지고, 안에 들어있는 리스트(원소)는 원본과 같은 객체를 그대로 공유한다',
      '큐/스택을 배열로 구현한 문제는 front/rear(또는 top) 인덱스가 어떻게 움직이는지 직접 손으로 그려보기',
      '딕셔너리·집합은 순서를 보장하지 않을 수 있다는 점, 그리고 교집합·합집합 연산의 결과가 무엇인지 침착하게 계산하기',
    ],
    practice: {
      language: 'python',
      level: '기출 대비 · 상',
      code: `def transform(base):
    grouped = [[x] for x in base]
    alias = grouped
    copy = grouped[:]

    alias[0].append(99)
    copy.append([100])

    return grouped, copy

g, c = transform([1, 2, 3])
print(g)
print(c)
print(len(g), len(c))`,
      answer: '[[1, 99], [2], [3]]\n[[1, 99], [2], [3], [100]]\n3 4',
      explanation: 'alias는 grouped와 같은 객체이므로 alias[0].append(99)는 grouped[0]도 [1,99]로 바꾼다. copy는 grouped[:]로 만든 얕은 복사라 안쪽 리스트는 grouped와 공유하지만(그래서 copy[0]도 [1,99]), copy.append([100])은 copy의 바깥 리스트에만 원소를 추가하므로 grouped 길이는 그대로 3, copy는 4가 된다.',
    },
  },
  {
    id: 'pyfunc',
    label: '파이썬 함수 유형',
    desc: '기본값 인자, 람다, 타입 검사 등 파이썬 함수의 동작 방식을 다루는 유형',
    pitfalls: [
      '함수의 기본값(default argument)으로 리스트 같은 가변(mutable) 객체를 쓰면, 그 객체는 함수가 정의될 때 딱 한 번만 만들어지고 이후 호출마다 계속 재사용된다',
      '기본값을 안 넘긴 호출들은 전부 같은 객체를 공유하게 되어, 한 번 호출에서 넣은 값이 다음 호출 결과에도 남아있을 수 있다',
      'lambda나 map/filter는 "각 원소에 함수를 적용해 새로운 값을 만든다"는 흐름으로 하나씩 대입해보기',
      'is는 같은 객체인지, ==는 값이 같은지를 비교한다는 차이를 기억하기',
    ],
    practice: {
      language: 'python',
      level: '기출 대비 · 중상',
      code: `def add_item(item, bucket=[]):
    bucket.append(item)
    return bucket

a = add_item(1)
b = add_item(2)
c = add_item(3, [])

print(a)
print(b)
print(c)
print(a is b)`,
      answer: '[1, 2]\n[1, 2]\n[3]\nTrue',
      explanation: 'bucket의 기본값 리스트는 함수 정의 시 한 번만 만들어져 계속 재사용된다. a=add_item(1)과 b=add_item(2)는 둘 다 이 기본값 리스트를 공유해 [1,2]가 되고(a와 b는 같은 객체이므로 a is b는 True), c는 새 리스트를 직접 넘겼으므로 [3]으로 독립적이다.',
    },
  },
];

// hist_coding_quiz.chapter_id -> CODING_CORE_TYPES id
export const HIST_TYPE_MAP = {
  0: 'ctrl', 1: 'arr', 2: 'ctrl', 3: 'arr', 4: 'coll', 5: 'inherit', 6: 'inherit', 7: 'ctrl',
  8: 'ctrl', 9: 'ctrl', 10: 'inherit', 11: 'ctrl', 12: 'ctrl', 13: 'arr', 14: 'arr', 15: 'ptr',
  16: 'poly', 17: 'str', 18: 'arr', 19: 'ptr', 20: 'arr', 21: 'ctrl', 22: 'arr', 23: 'static',
  24: 'ptr', 25: 'poly', 26: 'static', 27: 'ctrl', 28: 'ptr', 29: 'ctrl', 30: 'ptr', 31: 'pyfunc',
  32: 'poly', 33: 'ptr', 34: 'rec', 35: 'ctrl', 36: 'arr', 37: 'ctrl', 38: 'struct', 39: 'str',
  40: 'ptr', 41: 'ptr', 42: 'struct', 43: 'arr', 44: 'arr', 45: 'pyfunc', 46: 'arr', 47: 'arr',
  48: 'arr', 49: 'static', 50: 'ptr', 51: 'str', 52: 'ctrl', 53: 'arr', 54: 'coll', 55: 'poly',
  56: 'inherit', 57: 'arr', 58: 'ctrl', 59: 'ptr', 60: 'ctrl', 61: 'arr', 62: 'coll', 63: 'str',
  64: 'arr', 65: 'str', 66: 'poly', 68: 'struct', 69: 'rec', 70: 'ptr', 71: 'poly', 72: 'static',
  73: 'pyfunc', 74: 'static', 75: 'ctrl', 76: 'str', 77: 'inherit', 78: 'struct', 79: 'str',
  80: 'poly', 81: 'str', 82: 'rec', 83: 'str', 84: 'ptr', 85: 'ptr', 86: 'poly', 87: 'ptr',
  88: 'rec', 90: 'str', 91: 'str', 93: 'static', 94: 'ptr', 95: 'pyfunc', 96: 'exc', 97: 'exc',
  98: 'exc', 99: 'static', 100: 'rec', 101: 'rec', 102: 'rec', 103: 'struct', 104: 'poly',
  105: 'arr', 106: 'ptr', 107: 'ptr', 108: 'poly', 109: 'ptr', 110: 'exc', 111: 'poly',
  112: 'coll', 113: 'ptr', 114: 'ptr', 115: 'ptr', 116: 'coll', 117: 'ptr', 118: 'str',
  119: 'ptr', 120: 'poly', 121: 'coll', 122: 'inherit', 123: 'ctrl', 124: 'arr', 244: 'ptr',
  245: 'poly', 246: 'str', 247: 'ptr', 248: 'str', 249: 'coll', 250: 'ctrl',
  300: 'str', 301: 'ptr', 302: 'str', 303: 'coll', 304: 'ctrl', 305: 'str',
};
