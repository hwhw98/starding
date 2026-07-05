-- 퀴즈 채점용 "정답 처리칸" 추가 (관리자 화면 전용 필드, 학습 화면엔 노출 안 됨).
-- answer 컬럼은 그대로 사용자에게 보여주는 정답 표시용("정답칸")으로 유지.
-- answer_check_mode: 'multi'(다중, OR — 나열한 답 중 하나만 맞아도 정답)
--                     'sentence'(문장, AND — 나열한 단어를 모두 포함해야 정답)
-- answer_check: 콤마(,)로 구분한 답/단어 목록
-- Supabase → SQL Editor 에 붙여넣고 Run

ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS answer_check_mode text;
ALTER TABLE theory_quiz ADD COLUMN IF NOT EXISTS answer_check text;

ALTER TABLE concept_quiz ADD COLUMN IF NOT EXISTS answer_check_mode text;
ALTER TABLE concept_quiz ADD COLUMN IF NOT EXISTS answer_check text;

ALTER TABLE coding_quiz ADD COLUMN IF NOT EXISTS answer_check_mode text;
ALTER TABLE coding_quiz ADD COLUMN IF NOT EXISTS answer_check text;

ALTER TABLE hist_coding_quiz ADD COLUMN IF NOT EXISTS answer_check_mode text;
ALTER TABLE hist_coding_quiz ADD COLUMN IF NOT EXISTS answer_check text;
