-- 개념 코딩문제(coding_quiz)와 기출 코딩문제(hist_coding_quiz)의 표면적 중복(변수/문자열/숫자만 다르고 로직이 동일) 제거.
-- 로직/개념은 유지하고 변수명·문자열·상수만 바꿔 정답을 재계산함. hist_coding_quiz(기출)는 원본 그대로 유지.
-- 적용: Supabase SQL Editor에서 실행.

UPDATE coding_quiz SET code = $code$#include <stdio.h>
main() {
    int c = 2;
    switch(4) {
        case 1: c += 5;
        case 2: c *= 2;
        case 3: c = 1;
        case 4: c += 6;
        case 5: c -= 3;
        default: c++;
    }
    printf("%d", c);
}$code$, answer = $ans$6$ans$ WHERE id = 22;

UPDATE coding_quiz SET code = $code$#include <stdio.h>
main() {
    int arr[] = {100, 90, 90};
    int total = 0;
    for(int i=0; i<3; i++)
        total += arr[i];
    switch(total/30) {
        case 10:
        case 9: printf("X");
        case 8: printf("Y");
        case 7:
        case 6: printf("Z");
        default: printf("W");
    }
}$code$, answer = $ans$XYZW$ans$ WHERE id = 23;

UPDATE coding_quiz SET code = $code$#include <stdio.h>
main() {
    int x = 7, y = 25;
    switch(x) {
        case 2:
            y += 4;
        case 7:
            y += 5;
        default:
            y += 6;
            break;
    }
    printf("%d", x - y);
}$code$, answer = $ans$-29$ans$ WHERE id = 24;

UPDATE coding_quiz SET code = $code$#include <stdio.h>
main() {
    int n1 = 0, n2 = 50, n3 = 17;
    if(n1 > n2 ? n2 : n1) {
        n2 = n2 << 3;
    } else {
        n3 = n3 << 3;
    }
    printf("%d", n2 + n3);
}$code$, answer = $ans$186$ans$ WHERE id = 29;

UPDATE coding_quiz SET code = $code$#include <stdio.h>
main() {
    char *x = "cats";
    char *y = "scoot";
    for(int i = 0; x[i] != '\0'; i++) {
        for(int j = 0; y[j] != '\0'; j++) {
            if(x[i] == y[j]) printf("%c", x[i]);
        }
    }
}$code$, answer = $ans$cts$ans$ WHERE id = 42;

UPDATE coding_quiz SET code = $code$class ShapeBase {
    int a, b;
    public ShapeBase(int a, int b) {
        this.a = a;
        this.b = b;
    }
    public void print() {
        System.out.println(a + b);
    }
}
class ShapeDerived extends ShapeBase {
    int factor = 6;
    public ShapeDerived(int i) {
        super(i, i + 1);
    }
    public void print() {
        System.out.println(factor * factor);
    }
}
public class Test {
    public static void main(String[] args) {
        ShapeBase one = new ShapeDerived(7);
        one.print();
    }
}$code$, answer = $ans$36$ans$ WHERE id = 88;

UPDATE coding_quiz SET code = $code$class Level1 {
    int x = 100;
    Level1() {
        this(700);
    }
    Level1(int x) {
        this.x = x;
    }
    int getX() {
        return x;
    }
}
class Level2 extends Level1 {
    int x = 4000;
    Level2() {
        this(9000);
    }
    Level2(int x) {
        this.x = x;
    }
}
public class Test {
    public static void main(String[] args) {
        Level2 obj = new Level2();
        System.out.println(obj.getX());
    }
}$code$, answer = $ans$700$ans$ WHERE id = 89;

UPDATE coding_quiz SET code = $code$class Base {
    static int total = 0;
    int v = 2;
    public Base() {
        total += (++v);
        show();
    }
    public void show() {
        total += total;
    }
}
class Derived extends Base {
    int v = 20;
    public Derived() {
        v += 3;
        total += v++;
        show();
    }
    public void show() {
        total += total * 2;
    }
}
public class Test {
    public static void main(String[] args) {
        new Derived();
        System.out.println(Base.total);
    }
}$code$, answer = $ans$96$ans$ WHERE id = 90;

UPDATE coding_quiz SET code = $code$public class Test {
    static void func(String[] m, int n) {
        for (int i = 1; i < n; i++) {
            if (m[i-1].equals(m[i]))
                System.out.print("O");
            else
                System.out.print("N");
        }
        for (String mo : m)
            System.out.print(mo);
    }
    public static void main(String[] args) {
        String[] m = new String[4];
        m[0] = "X";
        m[1] = "X";
        m[2] = new String("Y");
        m[3] = "Y";
        func(m, 4);
    }
}$code$, answer = $ans$ONOXXYY$ans$ WHERE id = 108;

UPDATE coding_quiz SET code = $code$interface Runnable {
    void run();
}
class Robot implements Runnable {
    int a;
    public void run() {
        System.out.println("Ready");
    }
}
public class Test {
    public static void main(String[] args) {
        Thread t1 = new Thread(new Robot());
        t1.start();
    }
}$code$, answer = $ans$Ready$ans$ WHERE id = 111;

UPDATE coding_quiz SET code = $code$interface Calc {
    int total(int[] a, boolean odd);
}
class OddEven implements Calc {
    public int total(int[] a, boolean odd) {
        int result = 0;
        for (int i = 0; i < a.length; i++) {
            if ((odd && a[i] % 2 != 0) || (!odd && a[i] % 2 == 0))
                result += a[i];
        }
        return result;
    }
}
public class Test {
    public static void main(String[] args) {
        int a[] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29};
        OddEven calc = new OddEven();
        System.out.print(calc.total(a, true) + ", " + calc.total(a, false));
    }
}$code$, answer = $ans$127, 2$ans$ WHERE id = 112;

UPDATE coding_quiz SET code = $code$interface Op {
    int apply(int x) throws Exception;
}
public class Test {
    public static int exec(Op f) {
        try {
            return f.apply(4);
        } catch (Exception e) {
            return 9;
        }
    }
    public static void main(String[] args) {
        Op f = (x) -> {
            if (x > 5) throw new Exception();
            return x * 2;
        };
        System.out.print(exec(f) + exec((int n) -> n * 3));
    }
}$code$, answer = $ans$20$ans$ WHERE id = 114;

UPDATE coding_quiz SET code = $code$public class Test {
    public static void main(String[] args) {
        System.out.print(Test.sign(-5));
    }
    static String sign(int num) {
        return (num >= 0) ? "plus" : "minus";
    }
}$code$, answer = $ans$minus$ans$ WHERE id = 117;

UPDATE coding_quiz SET code = $code$class Shared {
    public int a = 30;
    static int b = 0;
}
public class Test {
    public static void main(String[] args) {
        int a = 15;
        Shared.b = a;
        Shared st = new Shared();
        System.out.println(Shared.b++);
        System.out.println(st.b);
        System.out.println(a);
        System.out.print(st.a);
    }
}$code$, answer = $ans$15
16
15
30$ans$ WHERE id = 118;

UPDATE coding_quiz SET code = $code$public class Test {
    static int comp(int value) {
        if (value <= 1) return value;
        return comp(value - 1) + comp(value - 2);
    }
    static int comp(String str) {
        int value = Integer.valueOf(str);
        if (value <= 1) return value;
        return comp(value - 1) + comp(value - 4);
    }
    public static void main(String[] args) {
        System.out.println(comp("7"));
    }
}$code$, answer = $ans$10$ans$ WHERE id = 130;

UPDATE coding_quiz SET code = $code$class calcA {
    int combine(int x, int y) {
        return x + y;
    }
}
class calcB extends calcA {
    int combine(int x, int y) {
        return x - y + super.combine(x, y);
    }
}
public class Test {
    public static void main(String[] args) {
        calcA a1 = new calcA();
        calcA a2 = new calcB();
        System.out.println(a1.combine(6, 4) + a2.combine(6, 4));
    }
}$code$, answer = $ans$22$ans$ WHERE id = 131;

UPDATE coding_quiz SET code = $code$class Acc {
    int a;
    public Acc(int a) {
        this.a = a;
    }
    int func() {
        int b = 1;
        for (int i = 1; i < a; i++) {
            b = a * i + b;
        }
        return a + b;
    }
}
public class Test {
    public static void main(String[] args) {
        Acc obj = new Acc(4);
        obj.a = 6;
        int b = obj.func();
        System.out.print(obj.a + b);
    }
}$code$, answer = $ans$103$ans$ WHERE id = 132;

UPDATE coding_quiz SET code = $code$def classify(v):
    if type(v) == type(""):
        return len(v)
    elif type(v) == type(100):
        return 77
    else:
        return 20
p = "hello!!"
q = 250.5
r = [1, 2, 3]
print(classify(p) + classify(q) + classify(r))$code$, answer = $ans$47$ans$ WHERE id = 144;

UPDATE coding_quiz SET code = $code$grid = [[9, 8], [7, 6, 5], [4, 3, 2, 1]]
for row in grid:
    for val in row:
        print(val, end='')
    print()$code$, answer = $ans$98
765
4321$ans$ WHERE id = 166;

UPDATE coding_quiz SET code = $code$nums = [10, 20, 30]
result = list(map(lambda n: n * 2 + 1, nums))
print(result)$code$, answer = $ans$[21, 41, 61]$ans$ WHERE id = 167;

UPDATE coding_quiz SET code = $code$lst = [4, 5, 6]
dst = {i: i*3 for i in lst}
s = set(dst.values())
lst[0] = 77
dst[5] = 9
s.add(77)
print(len(s & set(dst.values())))$code$, answer = $ans$2$ans$ WHERE id = 168;

UPDATE coding_quiz SET code = $code$a = 144
result = 0
for i in range(2, 5):
    result = a >> i
    result = result + 1
print(result)$code$, answer = $ans$10$ans$ WHERE id = 196;

