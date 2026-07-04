-- page_visits 기록이 403으로 막히는 문제: INSERT 권한(RLS) 정책 추가
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE page_visits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "page_visits insert own" ON page_visits;
DROP POLICY IF EXISTS "page_visits select admin" ON page_visits;

-- 로그인한 사용자는 자기 체류시간을 기록할 수 있음
CREATE POLICY "page_visits insert own" ON page_visits
  FOR INSERT TO authenticated WITH CHECK (true);

-- 관리자만 전체 기록 조회 가능 (활동통계 대시보드용)
CREATE POLICY "page_visits select admin" ON page_visits
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true)
  );
