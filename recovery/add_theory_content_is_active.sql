-- theory_content(소주제 안의 subtitle 항목들)도 개별 활성화/비활성화 가능하게
-- 컬럼 추가, 기본값 true라 기존 데이터는 전부 그대로 활성 상태 유지됨

ALTER TABLE theory_content ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
