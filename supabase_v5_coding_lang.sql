ALTER TABLE coding_theory ADD COLUMN IF NOT EXISTS language TEXT DEFAULT 'common';

UPDATE coding_theory SET language = 'c' WHERE id IN (2,3,4,5,6);
UPDATE coding_theory SET language = 'java' WHERE id = 7;
UPDATE coding_theory SET language = 'python' WHERE id = 8;
UPDATE coding_theory SET language = 'common' WHERE id IN (1,9,10,11);
