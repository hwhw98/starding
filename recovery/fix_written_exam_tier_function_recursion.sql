-- tier_written_exam_quiz_access.sql에서 만든 written_exam_tier_max_exam() 함수가
-- SECURITY DEFINER 없이 written_exam_quiz를 조회하다 보니, 그 조회 자체가 다시 같은 테이블의
-- RLS 정책(= 이 함수 호출)을 트리거해서 무한 재귀 → "stack depth limit exceeded" 에러 발생.
-- app_is_admin()/app_is_subscribed()와 동일하게 SECURITY DEFINER로 바꿔서 함수 내부 조회가
-- RLS를 다시 타지 않도록 고정.
-- Supabase → SQL Editor 에 붙여넣고 Run

CREATE OR REPLACE FUNCTION written_exam_tier_max_exam(p_count int)
RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT exam FROM (
    SELECT DISTINCT exam FROM written_exam_quiz
    WHERE is_active = true
    ORDER BY exam ASC
    LIMIT p_count
  ) t
  ORDER BY exam DESC
  LIMIT 1;
$$;
