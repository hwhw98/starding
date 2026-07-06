-- 이론 퀴즈 문제의 <보기> 박스를 관리자에서 항목 리스트로 관리.
-- bogi_items: 항목 문자열 배열 (JSON) — 화면에는 ㄱ/ㄴ/ㄷ... 순서대로 자동 라벨 붙여서 표시.
-- bogi_cols: 그리드 열 개수 (관리자가 지정) — 행 수는 항목 개수 ÷ 열 개수로 자동(CSS grid 자동 줄바꿈).
--            예: 4개 항목에 열 2 → 2행 2열, 열 4 → 1행 4열, 열 1 → 4행 1열.
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS bogi_items jsonb;
ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS bogi_cols integer;
