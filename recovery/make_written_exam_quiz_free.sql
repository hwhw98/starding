-- 필기기출(written_exam_quiz)을 회차 구분 없이 전체 무료로 전환.
-- 기존엔 exam='2022_1'만 무료였고 나머지는 구독자 전용이었는데, 전 회차를 공개로 바꾼다.
-- 로그인하지 않은 사용자(anon)도 읽을 수 있어야 게스트 체험이 가능하므로 구독/로그인 조건 없이 is_active만 확인.
-- Supabase → SQL Editor 에 붙여넣고 Run

DROP POLICY IF EXISTS "written_exam_quiz select" ON written_exam_quiz;
CREATE POLICY "written_exam_quiz select" ON written_exam_quiz
  FOR SELECT TO public USING (is_active = true);

-- 쓰기(등록/수정/삭제)는 계속 관리자 전용 (변경 없음, admin write 정책은 그대로 둠)
