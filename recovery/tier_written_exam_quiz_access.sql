-- 필기기출(written_exam_quiz) 열람 등급을 회차 수 기준 단계별로 전환.
-- 이전엔 exam='2022_1'만 무료 + 나머지는 구독자 전용이었음(add_written_exam_quiz.sql).
-- make_written_exam_quiz_free.sql(전체 무료 전환)은 초안만 작성되고 실행되지 않은 상태였음 — 이 마이그레이션으로 대체.
--
-- 새 규칙:
--   비로그인(anon)          : exam 오름차순(=연도/회차 순, "2020_1_2" < "2020_3" < ... 텍스트 정렬이 곧 시간순) 기준 앞의 5개 회차만
--   로그인 O + 구독 X       : 앞의 10개 회차까지
--   구독자 / 관리자         : 전체 회차
-- 회차가 나중에 더 추가되어도 마이그레이션을 다시 돌릴 필요 없도록, 몇 번째 회차까지인지를 그때그때
-- distinct exam 목록에서 동적으로 계산한다(하드코딩된 exam 목록 없음).
--
-- Supabase → SQL Editor 에 붙여넣고 Run

CREATE OR REPLACE FUNCTION written_exam_tier_max_exam(p_count int)
RETURNS text
LANGUAGE sql STABLE AS $$
  SELECT exam FROM (
    SELECT DISTINCT exam FROM written_exam_quiz
    WHERE is_active = true
    ORDER BY exam ASC
    LIMIT p_count
  ) t
  ORDER BY exam DESC
  LIMIT 1;
$$;

DROP POLICY IF EXISTS "written_exam_quiz select" ON written_exam_quiz;
CREATE POLICY "written_exam_quiz select" ON written_exam_quiz
  FOR SELECT TO public USING (
    app_is_admin()
    OR (
      is_active = true
      AND (
        app_is_subscribed()
        OR (auth.uid() IS NOT NULL AND exam <= written_exam_tier_max_exam(10))
        OR (auth.uid() IS NULL AND exam <= written_exam_tier_max_exam(5))
      )
    )
  );

-- 쓰기(등록/수정/삭제)는 계속 관리자 전용 (변경 없음)
