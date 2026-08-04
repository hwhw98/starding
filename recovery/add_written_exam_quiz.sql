-- 필기기출 전체회차(회차당 100문항) 테이블 신설.
-- 기존 theory_quiz(회차당 10~17문제 큐레이션)와는 완전히 별개 테이블 —
-- keywords도 이론 keywords/hist_keywords와 섞이지 않고 이 테이블 자체 컬럼으로 관리됨.
-- Supabase → SQL Editor 에 붙여넣고 Run

-- add_paid_content_rls_policies.sql 에서 만든 헬퍼 함수를 재사용하되,
-- 혹시 그 마이그레이션을 아직 안 돌렸을 경우를 대비해 여기서도 동일하게 재선언(멱등적, 안전).
CREATE OR REPLACE FUNCTION app_is_admin()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true
  );
$$;

CREATE OR REPLACE FUNCTION app_is_subscribed()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid()
      AND (
        (subscription_end IS NOT NULL AND subscription_end > now())
        OR (subscription_end IS NULL AND is_subscribed = true)
      )
  );
$$;

CREATE TABLE IF NOT EXISTS written_exam_quiz (
  id bigint generated always as identity primary key,
  exam text NOT NULL,               -- "2022_1" (theory_quiz.exam 표기 규칙과 통일)
  exam_label text NOT NULL,         -- "2022년 03월 05일(1회)"
  subject text,                     -- "1과목 : 소프트웨어 설계"
  question_no int NOT NULL,         -- 1~100
  question text NOT NULL,
  question_type text DEFAULT 'multiple_choice',
  choices jsonb,                    -- [{text, correct}] — theory_quiz 객관식과 동일 형식
  answer text,                      -- 정답 보기 텍스트(검색/참고용, 채점은 choices.correct 기준)
  explanation text DEFAULT '',      -- 해설 PDF가 없어 당분간 공란
  image text,                       -- 표/그림/코드 스크린샷 등 텍스트로 못 옮긴 문항용 (당분간 공란 가능)
  keywords jsonb DEFAULT '[]'::jsonb,  -- 필기 전용 키워드 — 이론 keywords/hist_keywords와 분리
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS written_exam_quiz_exam_idx ON written_exam_quiz(exam, question_no);

ALTER TABLE written_exam_quiz ENABLE ROW LEVEL SECURITY;

-- 열람: 관리자는 전체, 그 외엔 무료 공개 회차(2022_1)만 무조건 공개 + 나머지는 구독자만
DROP POLICY IF EXISTS "written_exam_quiz select" ON written_exam_quiz;
CREATE POLICY "written_exam_quiz select" ON written_exam_quiz
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (app_is_subscribed() OR exam = '2022_1'))
  );

-- 쓰기(등록/수정/삭제)는 관리자 전용
DROP POLICY IF EXISTS "written_exam_quiz admin write" ON written_exam_quiz;
CREATE POLICY "written_exam_quiz admin write" ON written_exam_quiz
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());
