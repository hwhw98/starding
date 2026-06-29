-- ============================================
-- FK 추가: theory_quiz → theory
-- ============================================
ALTER TABLE theory_quiz
  ADD COLUMN theory_id TEXT REFERENCES theory(id) ON DELETE SET NULL;

CREATE INDEX idx_theory_quiz_theory ON theory_quiz(theory_id);

-- ============================================
-- FK 추가: coding_quiz → coding_theory
-- ============================================
ALTER TABLE coding_quiz
  ADD COLUMN coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL;

CREATE INDEX idx_coding_quiz_theory ON coding_quiz(coding_theory_id);

-- ============================================
-- FK 추가: hist_coding_quiz → coding_theory
-- ============================================
ALTER TABLE hist_coding_quiz
  ADD COLUMN coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL;

CREATE INDEX idx_hist_coding_quiz_theory ON hist_coding_quiz(coding_theory_id);
