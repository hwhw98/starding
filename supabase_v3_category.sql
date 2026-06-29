-- category TEXT → section_id FK로 교체
ALTER TABLE theory_quiz ADD COLUMN section_id INT REFERENCES theory_section(id) ON DELETE SET NULL;
CREATE INDEX idx_theory_quiz_section ON theory_quiz(section_id);
ALTER TABLE theory_quiz DROP COLUMN IF EXISTS category;

-- theory_section에 describe, sub 추가
ALTER TABLE theory_section ADD COLUMN description TEXT DEFAULT '';
ALTER TABLE theory_section ADD COLUMN sub TEXT DEFAULT '';

-- 해설 컬럼 추가
ALTER TABLE theory_quiz ADD COLUMN explanation TEXT DEFAULT '';
ALTER TABLE coding_quiz ADD COLUMN explanation TEXT DEFAULT '';
ALTER TABLE hist_coding_quiz ADD COLUMN explanation TEXT DEFAULT '';
