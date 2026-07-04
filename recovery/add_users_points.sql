-- 사용자별 포인트 잔액 컬럼 추가 (추천인 페이백용)
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE users ADD COLUMN IF NOT EXISTS points integer NOT NULL DEFAULT 0;
