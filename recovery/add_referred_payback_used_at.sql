-- 추천친구 페이백을 "언제 지급했는지" 기록하기 위한 컬럼 + 자동 기록 트리거
-- referred_payback_used 가 false → true 로 바뀌는 순간의 시각을 referred_payback_used_at 에 자동으로 찍음
-- (관리자 화면에서 다시 못 바꾸게 막는 건 앱 쪽에서 처리 — 여기선 날짜 기록만)

ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_payback_used_at timestamptz;

CREATE OR REPLACE FUNCTION set_referred_payback_used_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF (OLD.referred_payback_used IS DISTINCT FROM true) AND NEW.referred_payback_used = true THEN
    NEW.referred_payback_used_at := now();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_referred_payback_used_at ON users;
CREATE TRIGGER trg_set_referred_payback_used_at
BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION set_referred_payback_used_at();
