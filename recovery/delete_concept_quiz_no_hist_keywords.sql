-- 기출 키워드 없는 소주제(theory_section)의 확인문제(concept_quiz) 삭제
-- 대상 제외: 04, 05, 06, 10단원은 아직 내용 수정이 안 끝나서 이번엔 건드리지 않음
-- 판단 기준: 그 소주제(section) 안의 theory_content 행들 전부가 hist_keywords가
--           비어있으면(=기출 키워드가 하나도 없으면) "기출 키워드 없는 소주제"로 간주

-- 1단계: 미리보기 — 삭제 대상 소주제 및 딸린 확인문제 개수 확인 (먼저 이것만 실행해서 확인)
SELECT ts.id AS section_id, ts.theory_id, ts.title, count(cq.id) AS concept_quiz_count
FROM theory_section ts
JOIN concept_quiz cq ON cq.section_id = ts.id
WHERE ts.theory_id NOT IN ('04', '05', '06', '10')
  AND NOT EXISTS (
    SELECT 1 FROM theory_content tc
    WHERE tc.section_id = ts.id
      AND tc.hist_keywords IS NOT NULL
      AND tc.hist_keywords::text <> ''
      AND tc.hist_keywords::text NOT IN ('[]', '{}', 'null', '""')
  )
GROUP BY ts.id, ts.theory_id, ts.title
ORDER BY ts.theory_id, ts.id;

-- 2단계: 실제 삭제 — 위 미리보기 결과를 확인한 뒤에 실행할 것
DELETE FROM concept_quiz
WHERE section_id IN (
  SELECT ts.id FROM theory_section ts
  WHERE ts.theory_id NOT IN ('04', '05', '06', '10')
    AND NOT EXISTS (
      SELECT 1 FROM theory_content tc
      WHERE tc.section_id = ts.id
        AND tc.hist_keywords IS NOT NULL
        AND tc.hist_keywords::text <> ''
        AND tc.hist_keywords::text NOT IN ('[]', '{}', 'null', '""')
    )
);
