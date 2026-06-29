-- description, sub를 theory_section에서 제거하고 theory_content로 이동
ALTER TABLE theory_section DROP COLUMN IF EXISTS description;
ALTER TABLE theory_section DROP COLUMN IF EXISTS sub;

ALTER TABLE theory_content ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
ALTER TABLE theory_content ADD COLUMN IF NOT EXISTS sub TEXT DEFAULT '';
ALTER TABLE theory_content ADD COLUMN IF NOT EXISTS content_type TEXT DEFAULT 'text' CHECK (content_type IN ('text', 'ordered'));
