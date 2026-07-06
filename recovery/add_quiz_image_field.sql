-- 이론 기출(theory_quiz)/코딩 기출(hist_coding_quiz) 문제에 이미지 연결 기능 추가.
-- image 컬럼엔 public/images/{theoryQuiz|hist}/파일명.png 형태의 경로 문자열 저장.
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS image text;
ALTER TABLE hist_coding_quiz ADD COLUMN IF NOT EXISTS image text;
