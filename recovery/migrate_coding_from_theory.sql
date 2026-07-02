-- 코딩 실행결과 문제가 이론기출(theory_quiz)에 잘못 들어가 있던 것을
-- 기출코딩(hist_coding_quiz)으로 언어별 이동 (2026_1, chapter_id 262/263/267/268/269/272)

BEGIN;

-- 원래 theory_quiz id=262 (chapter_id=262) → hist_coding_quiz chapter_id=245, language=java
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (245, '2026_1', 'java', '다음 Java 코드의 실행 결과를 쓰시오.

class A {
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
}', '2', '오버라이딩 vs 오버로딩', 'A 타입 참조변수 a가 B 객체를 참조. g()에서 f("a") 호출 시, A의 f(Object) 시그니처로 호출되고 B에서 오버라이딩된 f(Object)가 실행되어 "2" 반환.', true);

-- 원래 theory_quiz id=263 (chapter_id=263) → hist_coding_quiz chapter_id=246, language=python
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (246, '2026_1', 'python', '입력값으로 HumanDev를 주었을 때 다음 Python 코드의 실행 결과를 쓰시오.

i = input()
x = []
for word in i.split():
    x.append(word)
y = ''''.join(x)
z = ''''.join(c for c in y[::-1] if c not in ''ong'')
print(z)', 'veDamuH', '문자열 역순 + 특정 문자 제거', 'HumanDev를 역순 → veD namuH → 공백 없이 veDnamuH → o,n,g 제거 → veDamuH', true);

-- 원래 theory_quiz id=267 (chapter_id=267) → hist_coding_quiz chapter_id=247, language=c
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (247, '2026_1', 'c', '다음 C언어 코드의 실행 결과를 쓰시오.

#include <stdio.h>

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
}', '20', '포인터 연산 + 16진수 출력', 'dummy(n)은 n+1, 즉 n[1]의 주소를 반환. *mine.fn(n) = n[1] = 32. %x로 출력하면 32의 16진수 = 20.', true);

-- 원래 theory_quiz id=268 (chapter_id=268) → hist_coding_quiz chapter_id=248, language=python
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (248, '2026_1', 'python', '다음 Python 코드의 실행 결과를 쓰시오.

lst = list(range(10))
for c in lst[::-2]:
    print(c, end=''A'')
print()', '9A7A5A3A1A', '[::-2]는 역순으로 2칸씩', 'range(10) = [0,1,2,...,9]. [::-2]는 끝에서부터 2칸씩: 9,7,5,3,1. 각 뒤에 A를 붙여 출력.', true);

-- 원래 theory_quiz id=269 (chapter_id=269) → hist_coding_quiz chapter_id=249, language=python
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (249, '2026_1', 'python', '다음 Python 코드의 실행 결과를 쓰시오.

def f(a):
    m = [[x] for x in a]
    b = m[:]
    for i in range(len(b) - 1):
        b[i+1] += b[i]
    return sum(len(x) for x in m)
print(f([1, 2, 3, 4]))', '10', '얕은 복사(shallow copy)와 리스트 참조', 'm[:] 얕은 복사이므로 b와 m의 내부 리스트는 같은 객체를 참조. b[i+1] += b[i]가 m에도 영향. 최종 m의 각 원소 길이: 1,2,3,4 → 합 10.', true);

-- 원래 theory_quiz id=272 (chapter_id=272) → hist_coding_quiz chapter_id=250, language=java
INSERT INTO hist_coding_quiz (chapter_id, exam, language, question, answer, hint, explanation, is_active)
VALUES (250, '2026_1', 'java', '다음 Java 코드의 실행 결과를 쓰시오.

public class Main {
    public static void main(String[] args) {
        int x1 = 9;
        int x2 = 2;
        String x3 = "3";
        System.out.println(x1 + x2 + "2" + x3);
    }
}', '1123', '정수+정수=정수, 정수+문자열=문자열 연결', '9 + 2 = 11 (정수 덧셈). 11 + "2" = "112" (문자열 연결). "112" + "3" = "1123".', true);

-- 이론기출에서 원본 6개 삭제 (기출코딩으로 이동 완료했으므로)
DELETE FROM theory_quiz WHERE id IN (262, 263, 267, 268, 269, 272);

COMMIT;
