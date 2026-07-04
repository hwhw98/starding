-- 기출 키워드 없는 소주제(subtitle)의 암기법 제거
-- Supabase → SQL Editor 에 붙여넣고 Run
-- 대상 제외: 04, 05, 06, 10, 12단원은 보류 (아직 검토 안 끝나서 이번엔 건드리지 않음)
-- 판단 기준: theory_content.hist_keywords가 비어있는데(=기출 키워드가 없는데) mnemonic이 채워진 행

-- 1단계: 미리보기 — 공백 처리될 대상 확인 (먼저 이것만 실행해서 확인)
SELECT tc.id, ts.theory_id, ts.title AS section_title, tc.heading, tc.mnemonic
FROM theory_content tc
JOIN theory_section ts ON ts.id = tc.section_id
WHERE ts.theory_id NOT IN ('04', '05', '06', '10', '12')
  AND tc.mnemonic IS NOT NULL AND tc.mnemonic <> ''
  AND (
    tc.hist_keywords IS NULL
    OR tc.hist_keywords::text = ''
    OR tc.hist_keywords::text IN ('[]', '{}', 'null', '""')
  )
ORDER BY ts.theory_id, tc.section_id, tc.id;

-- 2단계: 실제 반영 — 위 미리보기 결과를 확인한 뒤에 실행할 것
UPDATE theory_content
SET mnemonic = ''
WHERE id IN (
  SELECT tc.id
  FROM theory_content tc
  JOIN theory_section ts ON ts.id = tc.section_id
  WHERE ts.theory_id NOT IN ('04', '05', '06', '10', '12')
    AND tc.mnemonic IS NOT NULL AND tc.mnemonic <> ''
    AND (
      tc.hist_keywords IS NULL
      OR tc.hist_keywords::text = ''
      OR tc.hist_keywords::text IN ('[]', '{}', 'null', '""')
    )
);
