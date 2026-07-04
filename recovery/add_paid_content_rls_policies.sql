-- 유료(구독) 콘텐츠를 DB 레벨에서도 보호하는 RLS 정책
-- Supabase → SQL Editor 에 붙여넣고 Run

-- 문제 상황: 지금까지는 "구독 안 하면 안 보여주기"가 React 쪽에서만 처리되고 있었음.
-- 실제 데이터(이론 본문 heading/description/body, 기출문제 정답/해설, 코딩문제 등)는
-- DataContext.js가 로그인 여부/구독 여부와 상관없이 anon key로 전부 다 select 해와서,
-- 브라우저 개발자도구(Network 탭)나 anon key로 직접 REST 호출만 해도 잠긴 콘텐츠까지
-- 전부 평문으로 열람 가능한 상태였음. 이 마이그레이션은 무료 미리보기 범위(useSubscription.js
-- 기준)만 DB에서도 허용하고, 그 외에는 실제로 "구독자로 로그인된 요청"이 아니면
-- 행 자체가 아예 내려가지 않도록 막는다. 쓰기(등록/수정/삭제)는 전부 관리자 전용으로 제한.
--
-- 범위 밖(이번에 안 건드림): users, subscribe_requests — 로그인/결제 승인 흐름과 맞물려 있어서
-- 잘못 건드리면 가입/구독 자체가 막힐 위험이 있음. 필요하면 별도로 신중하게 처리할 것.
--
-- 적용 후 반드시 테스트할 것:
--   1) 로그아웃 상태(anon) — 01단원 처음 2개 소주제, 코딩 C단원, 공통이론 1번째 챕터만 보여야 함
--   2) 로그인했지만 구독 안 한 계정 — 1)과 동일
--   3) 코딩연습 플랜(coding_end)만 있는 계정 — 코딩(C/Java/Python) + 코딩이론은 전체, 이론 기출/코딩 기출은 여전히 잠김
--   4) 정식 구독 계정 — 전부 보여야 함
--   5) is_admin 계정 — /admin 에서 지금처럼 전체 조회/추가/수정/삭제 그대로 되어야 함

-- ============================================================
-- 0. 헬퍼 함수 — useSubscription.js의 isSubscribed / isCodingMember 판정과 동일하게 유지
-- ============================================================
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

-- 코딩연습 플랜(coding_end) 또는 정식 구독이면 코딩 콘텐츠 접근 가능 (App.js의 codingAccess와 동일)
CREATE OR REPLACE FUNCTION app_has_coding_access()
RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT app_is_subscribed() OR EXISTS (
    SELECT 1 FROM users
    WHERE auth_id = auth.uid() AND coding_end IS NOT NULL AND coding_end > now()
  );
$$;

-- 이론 01단원 처음 2개 소주제 = 무료 체험 범위 (useSubscription.js FREE_SECTION_COUNT=2, unitId='01')
CREATE OR REPLACE FUNCTION app_free_theory_section_ids()
RETURNS SETOF integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM theory_section WHERE theory_id = '01' ORDER BY display_order LIMIT 2;
$$;

-- ============================================================
-- 1. theory / theory_section — 목차(제목)는 공개, is_active만 존중. 쓰기는 관리자만
-- ============================================================
ALTER TABLE theory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "theory select" ON theory;
CREATE POLICY "theory select" ON theory
  FOR SELECT TO public USING (app_is_admin() OR is_active = true);
DROP POLICY IF EXISTS "theory admin write" ON theory;
CREATE POLICY "theory admin write" ON theory
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

ALTER TABLE theory_section ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "theory_section select" ON theory_section;
CREATE POLICY "theory_section select" ON theory_section
  FOR SELECT TO public USING (app_is_admin() OR is_active = true);
DROP POLICY IF EXISTS "theory_section admin write" ON theory_section;
CREATE POLICY "theory_section admin write" ON theory_section
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 2. theory_content — 무료 2개 소주제 제외하고 구독자만
-- ============================================================
ALTER TABLE theory_content ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "theory_content select" ON theory_content;
CREATE POLICY "theory_content select" ON theory_content
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (
      app_is_subscribed() OR section_id IN (SELECT app_free_theory_section_ids())
    ))
  );
DROP POLICY IF EXISTS "theory_content admin write" ON theory_content;
CREATE POLICY "theory_content admin write" ON theory_content
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 3. concept_quiz — theory_content와 동일한 무료 소주제 범위
-- ============================================================
ALTER TABLE concept_quiz ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "concept_quiz select" ON concept_quiz;
CREATE POLICY "concept_quiz select" ON concept_quiz
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (
      app_is_subscribed() OR section_id IN (SELECT app_free_theory_section_ids())
    ))
  );
DROP POLICY IF EXISTS "concept_quiz admin write" ON concept_quiz;
CREATE POLICY "concept_quiz admin write" ON concept_quiz
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 4. theory_quiz — 이론 기출문제는 무료 미리보기 없이 구독자 전용
-- ============================================================
ALTER TABLE theory_quiz ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "theory_quiz select" ON theory_quiz;
CREATE POLICY "theory_quiz select" ON theory_quiz
  FOR SELECT TO public USING (app_is_admin() OR (is_active = true AND app_is_subscribed()));
DROP POLICY IF EXISTS "theory_quiz admin write" ON theory_quiz;
CREATE POLICY "theory_quiz admin write" ON theory_quiz
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 5. hist_coding_quiz — 코딩 기출도 무료 미리보기 없이 "정식 구독자"만
--    (코딩연습 전용 플랜만으로는 부족 — App.js의 isQuizLocked = !isSubscribed 와 동일)
-- ============================================================
ALTER TABLE hist_coding_quiz ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "hist_coding_quiz select" ON hist_coding_quiz;
CREATE POLICY "hist_coding_quiz select" ON hist_coding_quiz
  FOR SELECT TO public USING (app_is_admin() OR (is_active = true AND app_is_subscribed()));
DROP POLICY IF EXISTS "hist_coding_quiz admin write" ON hist_coding_quiz;
CREATE POLICY "hist_coding_quiz admin write" ON hist_coding_quiz
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 6. coding_quiz — C단원(unit_id 1~10)은 항상 무료, Java/Python(11~33)은 코딩 접근권 필요
-- ============================================================
ALTER TABLE coding_quiz ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "coding_quiz select" ON coding_quiz;
CREATE POLICY "coding_quiz select" ON coding_quiz
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (app_has_coding_access() OR unit_id <= 10))
  );
DROP POLICY IF EXISTS "coding_quiz admin write" ON coding_quiz;
CREATE POLICY "coding_quiz admin write" ON coding_quiz
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 7. coding_theory — C는 항상 무료, 공통은 '개요' 제외 첫 챕터만 무료, Java/Python은 코딩 접근권 필요
--    ('개요' 문자열 매칭은 CodingPage.js의 commonTheoryChapters 필터와 맞춘 것 — 챕터 제목을
--     바꾸면 어떤 챕터가 무료로 잡히는지 달라질 수 있으니 필요하면 이 조건을 직접 조정할 것)
-- ============================================================
ALTER TABLE coding_theory ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "coding_theory select" ON coding_theory;
CREATE POLICY "coding_theory select" ON coding_theory
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (
      app_has_coding_access()
      OR language = 'c'
      OR id = (
        SELECT id FROM coding_theory
        WHERE language = 'common' AND title NOT LIKE '%개요%' AND is_active = true
        ORDER BY display_order LIMIT 1
      )
    ))
  );
DROP POLICY IF EXISTS "coding_theory admin write" ON coding_theory;
CREATE POLICY "coding_theory admin write" ON coding_theory
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());

-- ============================================================
-- 8. exam_schedule — 시험일은 비구독자/로그아웃 상태에서도 보여야 함(잠금화면에도 노출). 쓰기만 관리자 전용
-- ============================================================
ALTER TABLE exam_schedule ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "exam_schedule select" ON exam_schedule;
CREATE POLICY "exam_schedule select" ON exam_schedule
  FOR SELECT TO public USING (app_is_admin() OR is_active = true);
DROP POLICY IF EXISTS "exam_schedule admin write" ON exam_schedule;
CREATE POLICY "exam_schedule admin write" ON exam_schedule
  FOR ALL TO authenticated USING (app_is_admin()) WITH CHECK (app_is_admin());
