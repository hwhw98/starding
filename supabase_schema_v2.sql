-- ============================================
-- 기존 테이블 삭제 (의존성 순서)
-- ============================================
DROP TABLE IF EXISTS wrong_notes CASCADE;
DROP TABLE IF EXISTS solve_hist CASCADE;
DROP TABLE IF EXISTS study_progress CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS hist_coding_quiz CASCADE;
DROP TABLE IF EXISTS coding_quiz CASCADE;
DROP TABLE IF EXISTS coding_theory CASCADE;
DROP TABLE IF EXISTS theory_quiz CASCADE;
DROP TABLE IF EXISTS theory_content CASCADE;
DROP TABLE IF EXISTS theory_section CASCADE;
DROP TABLE IF EXISTS theory CASCADE;

DROP FUNCTION IF EXISTS update_updated_at CASCADE;

-- ============================================
-- 1. 이론 단원
-- ============================================
CREATE TABLE theory (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  display_order INT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 2. 이론 섹션 (단원 하위)
-- ============================================
CREATE TABLE theory_section (
  id SERIAL PRIMARY KEY,
  theory_id TEXT NOT NULL REFERENCES theory(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  display_order INT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 3. 이론 콘텐츠 (섹션 하위)
-- ============================================
CREATE TABLE theory_content (
  id SERIAL PRIMARY KEY,
  section_id INT NOT NULL REFERENCES theory_section(id) ON DELETE CASCADE,
  heading TEXT NOT NULL,
  body TEXT DEFAULT '',
  mnemonic TEXT DEFAULT '',
  keywords JSONB DEFAULT '[]',
  display_order INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 4. 이론 퀴즈
-- ============================================
CREATE TABLE theory_quiz (
  id SERIAL PRIMARY KEY,
  theory_id TEXT REFERENCES theory(id) ON DELETE SET NULL,
  chapter_id INT NOT NULL,
  exam TEXT NOT NULL,
  category TEXT DEFAULT '',
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  hint TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 5. 코딩 이론
-- ============================================
CREATE TABLE coding_theory (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  keywords JSONB DEFAULT '[]',
  display_order INT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 6. 코딩 퀴즈
-- ============================================
CREATE TABLE coding_quiz (
  id SERIAL PRIMARY KEY,
  coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL,
  unit_id INT NOT NULL,
  unit_title TEXT NOT NULL,
  language TEXT NOT NULL,
  level TEXT DEFAULT '',
  code TEXT NOT NULL,
  answer TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 7. 기출 코딩 퀴즈
-- ============================================
CREATE TABLE hist_coding_quiz (
  id SERIAL PRIMARY KEY,
  coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL,
  chapter_id INT NOT NULL,
  exam TEXT NOT NULL,
  language TEXT NOT NULL,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  hint TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 8. 사용자
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  is_admin BOOLEAN DEFAULT false,
  is_subscribed BOOLEAN DEFAULT false,
  subs_period TSTZRANGE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 9. 학습 진도
-- ============================================
CREATE TABLE study_progress (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_type TEXT NOT NULL CHECK (course_type IN ('theory', 'coding')),
  completed_percent NUMERIC(5,2) DEFAULT 0,
  last_studied_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, course_type)
);

-- ============================================
-- 10. 풀이 기록
-- ============================================
CREATE TABLE solve_hist (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_type TEXT NOT NULL CHECK (quiz_type IN ('theory', 'coding', 'hist_coding')),
  question_id INT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  selected_answer TEXT,
  solved_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 11. 오답 노트
-- ============================================
CREATE TABLE wrong_notes (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  quiz_type TEXT NOT NULL CHECK (quiz_type IN ('theory', 'coding', 'hist_coding')),
  question_id INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, quiz_type, question_id)
);

-- ============================================
-- 인덱스
-- ============================================
CREATE INDEX idx_theory_section_theory ON theory_section(theory_id);
CREATE INDEX idx_theory_content_section ON theory_content(section_id);
CREATE INDEX idx_theory_quiz_theory ON theory_quiz(theory_id);
CREATE INDEX idx_coding_quiz_theory ON coding_quiz(coding_theory_id);
CREATE INDEX idx_hist_coding_quiz_theory ON hist_coding_quiz(coding_theory_id);
CREATE INDEX idx_solve_hist_user ON solve_hist(user_id);
CREATE INDEX idx_solve_hist_solved_at ON solve_hist(solved_at);
CREATE INDEX idx_wrong_notes_user ON wrong_notes(user_id);
CREATE INDEX idx_study_progress_user ON study_progress(user_id);

-- ============================================
-- updated_at 트리거
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_theory_updated BEFORE UPDATE ON theory FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_section_updated BEFORE UPDATE ON theory_section FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_content_updated BEFORE UPDATE ON theory_content FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_theory_quiz_updated BEFORE UPDATE ON theory_quiz FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_coding_theory_updated BEFORE UPDATE ON coding_theory FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_coding_quiz_updated BEFORE UPDATE ON coding_quiz FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- RLS
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE solve_hist ENABLE ROW LEVEL SECURITY;
ALTER TABLE wrong_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory_section ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_theory ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE hist_coding_quiz ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read_all" ON theory FOR SELECT USING (true);
CREATE POLICY "read_all" ON theory_section FOR SELECT USING (true);
CREATE POLICY "read_all" ON theory_content FOR SELECT USING (true);
CREATE POLICY "read_all" ON theory_quiz FOR SELECT USING (true);
CREATE POLICY "read_all" ON coding_theory FOR SELECT USING (true);
CREATE POLICY "read_all" ON coding_quiz FOR SELECT USING (true);
CREATE POLICY "read_all" ON hist_coding_quiz FOR SELECT USING (true);

CREATE POLICY "own_read" ON users FOR SELECT USING (auth_id = auth.uid());
CREATE POLICY "own_update" ON users FOR UPDATE USING (auth_id = auth.uid());
CREATE POLICY "own_data" ON study_progress FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "own_data" ON solve_hist FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "own_data" ON wrong_notes FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "admin_all" ON theory FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON theory_section FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON theory_content FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON theory_quiz FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON coding_theory FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON coding_quiz FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "admin_all" ON hist_coding_quiz FOR ALL USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
