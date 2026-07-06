-- <보기> 항목 라벨 스타일 선택 (a,b,c / A,B,C / ㄱ,ㄴ,ㄷ / 가,나,다).
-- 값: 'kr'(ㄱㄴㄷ, 기본) | 'ga'(가나다) | 'abc' | 'ABC'
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS bogi_label_style text;
