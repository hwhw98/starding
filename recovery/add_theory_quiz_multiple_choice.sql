-- 이론 퀴즈 문제유형: 주관식(subjective, 기본) / 객관식(multiple_choice).
-- choices: 선택지 배열 [{text, correct}] (JSON) — correct=true인 항목이 학습 화면 채점 기준.
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS question_type text;
ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS choices jsonb;
