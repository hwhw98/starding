-- ============================================
-- 1. 이론 테이블 (theory.json → theory)
-- ============================================
CREATE TABLE theory (
  id TEXT PRIMARY KEY,           -- "01", "02", ...
  title TEXT NOT NULL,           -- "요구사항 확인"
  sections JSONB NOT NULL,       -- sections 배열 그대로 저장
  display_order INT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 2. 이론 퀴즈 테이블 (theoryQuiz.json → theory_quiz)
-- ============================================
CREATE TABLE theory_quiz (
  id SERIAL PRIMARY KEY,
  theory_id TEXT REFERENCES theory(id) ON DELETE SET NULL,
  chapter_id INT NOT NULL,       -- 원본 chapter.id
  exam TEXT NOT NULL,            -- "2020_1"
  category TEXT DEFAULT '',      -- "sw-eng", "db", "network" 등
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  hint TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 3. 코딩 이론 테이블 (coding_theory.json → coding_theory)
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
-- 4. 코딩 퀴즈 테이블 (codingQuiz.json → coding_quiz)
-- ============================================
CREATE TABLE coding_quiz (
  id SERIAL PRIMARY KEY,
  coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL,
  unit_id INT NOT NULL,
  unit_title TEXT NOT NULL,      -- "C 입출력"
  language TEXT NOT NULL,        -- "c", "java", "python"
  level TEXT DEFAULT '',
  code TEXT NOT NULL,
  answer TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 5. 기출 코딩 퀴즈 (histCodingQuiz.json → hist_coding_quiz)
-- ============================================
CREATE TABLE hist_coding_quiz (
  id SERIAL PRIMARY KEY,
  coding_theory_id INT REFERENCES coding_theory(id) ON DELETE SET NULL,
  chapter_id INT NOT NULL,
  exam TEXT NOT NULL,            -- "2020_1"
  language TEXT NOT NULL,        -- "c", "java", "python"
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  hint TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- 6. 사용자 테이블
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
-- 7. 학습 진도 테이블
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
-- 8. 풀이 기록 테이블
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
-- 9. 오답 노트 테이블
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
CREATE INDEX idx_theory_quiz_theory ON theory_quiz(theory_id);
CREATE INDEX idx_coding_quiz_theory ON coding_quiz(coding_theory_id);
CREATE INDEX idx_hist_coding_quiz_theory ON hist_coding_quiz(coding_theory_id);
CREATE INDEX idx_solve_hist_user ON solve_hist(user_id);
CREATE INDEX idx_solve_hist_solved_at ON solve_hist(solved_at);
CREATE INDEX idx_wrong_notes_user ON wrong_notes(user_id);
CREATE INDEX idx_study_progress_user ON study_progress(user_id);

-- ============================================
-- updated_at 자동 갱신 트리거
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_theory_updated BEFORE UPDATE ON theory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_theory_quiz_updated BEFORE UPDATE ON theory_quiz
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_coding_theory_updated BEFORE UPDATE ON coding_theory
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_coding_quiz_updated BEFORE UPDATE ON coding_quiz
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER tr_users_updated BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- RLS (Row Level Security) 정책
-- ============================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE solve_hist ENABLE ROW LEVEL SECURITY;
ALTER TABLE wrong_notes ENABLE ROW LEVEL SECURITY;

-- 콘텐츠 테이블은 누구나 읽기 가능
ALTER TABLE theory ENABLE ROW LEVEL SECURITY;
ALTER TABLE theory_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_theory ENABLE ROW LEVEL SECURITY;
ALTER TABLE coding_quiz ENABLE ROW LEVEL SECURITY;
ALTER TABLE hist_coding_quiz ENABLE ROW LEVEL SECURITY;

CREATE POLICY "콘텐츠 누구나 읽기" ON theory FOR SELECT USING (true);
CREATE POLICY "콘텐츠 누구나 읽기" ON theory_quiz FOR SELECT USING (true);
CREATE POLICY "콘텐츠 누구나 읽기" ON coding_theory FOR SELECT USING (true);
CREATE POLICY "콘텐츠 누구나 읽기" ON coding_quiz FOR SELECT USING (true);
CREATE POLICY "콘텐츠 누구나 읽기" ON hist_coding_quiz FOR SELECT USING (true);

-- 사용자 본인 데이터만 접근
CREATE POLICY "본인 데이터 읽기" ON users FOR SELECT
  USING (auth_id = auth.uid());
CREATE POLICY "본인 데이터 수정" ON users FOR UPDATE
  USING (auth_id = auth.uid());

CREATE POLICY "본인 진도 읽기" ON study_progress FOR SELECT
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));
CREATE POLICY "본인 진도 쓰기" ON study_progress FOR ALL
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "본인 풀이기록" ON solve_hist FOR ALL
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

CREATE POLICY "본인 오답노트" ON wrong_notes FOR ALL
  USING (user_id IN (SELECT id FROM users WHERE auth_id = auth.uid()));

-- 관리자 콘텐츠 수정 권한
CREATE POLICY "관리자 콘텐츠 수정" ON theory FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "관리자 콘텐츠 수정" ON theory_quiz FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "관리자 콘텐츠 수정" ON coding_theory FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "관리자 콘텐츠 수정" ON coding_quiz FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
CREATE POLICY "관리자 콘텐츠 수정" ON hist_coding_quiz FOR ALL
  USING (EXISTS (SELECT 1 FROM users WHERE auth_id = auth.uid() AND is_admin = true));
