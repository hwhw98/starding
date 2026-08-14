-- 진단용: written_exam_quiz에 실제로 걸려 있는 RLS 정책들을 조회.
-- admin+구독 계정인데도 10회차로 잘리는 문제 원인 파악용 — 실행 후 결과를 그대로 공유해주세요.
-- Supabase → SQL Editor 에 붙여넣고 Run (조회만 하는 쿼리라 안전합니다)

SELECT
  policyname,
  permissive,
  roles,
  cmd,
  qual AS using_expression
FROM pg_policies
WHERE tablename = 'written_exam_quiz';
