-- 로그인/로그아웃 기록 테이블
-- Supabase → SQL Editor 에 붙여넣고 Run

CREATE TABLE IF NOT EXISTS login_history (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event text NOT NULL CHECK (event IN ('login', 'logout')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS login_history_user_id_idx ON login_history(user_id);
CREATE INDEX IF NOT EXISTS login_history_created_at_idx ON login_history(created_at);

ALTER TABLE login_history ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "login_history insert own" ON login_history;
DROP POLICY IF EXISTS "login_history select admin" ON login_history;

-- 로그인한 사용자는 이벤트를 기록할 수 있음 (user_id는 앱에서 이미 확정된 본인 프로필 id를 그대로 사용)
CREATE POLICY "login_history insert own" ON login_history
  FOR INSERT TO authenticated WITH CHECK (true);

-- 관리자만 전체 기록 조회 가능
CREATE POLICY "login_history select admin" ON login_history
  FOR SELECT TO authenticated USING (
    EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true)
  );
