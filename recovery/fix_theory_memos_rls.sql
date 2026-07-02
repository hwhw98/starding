-- 메모장 저장 안 되는 문제: theory_memos 에 본인 메모 저장/조회 권한(RLS) 설정
-- Supabase → SQL Editor 에 붙여넣고 Run

-- 1) (권장) 한 유저당 메모 1개 보장. 이미 있으면 자동 무시.
DO $$ BEGIN
  ALTER TABLE theory_memos ADD CONSTRAINT theory_memos_user_id_key UNIQUE (user_id);
EXCEPTION WHEN duplicate_object THEN NULL; WHEN duplicate_table THEN NULL;
END $$;

-- 2) RLS 켜기
ALTER TABLE theory_memos ENABLE ROW LEVEL SECURITY;

-- 3) 본인(user_id = 로그인 유저) 것만 select/insert/update 허용
DROP POLICY IF EXISTS "theory_memos own select" ON theory_memos;
DROP POLICY IF EXISTS "theory_memos own insert" ON theory_memos;
DROP POLICY IF EXISTS "theory_memos own update" ON theory_memos;

CREATE POLICY "theory_memos own select" ON theory_memos
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "theory_memos own insert" ON theory_memos
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "theory_memos own update" ON theory_memos
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
