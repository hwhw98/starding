-- 선착순 무료 구독 이벤트 신청 시 연락처 저장용 컬럼 추가
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text;
