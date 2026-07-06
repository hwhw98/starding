-- 중복 개념을 04단원으로 통합 (디자인 패턴 / 럼바우 분석기법).
-- 두 주제 모두 01단원과 04단원에 중복 존재 → 더 잘 정리된 04단원 버전으로 통합하고
-- 01단원 중복을 제거한다. 01단원 기출(theory_quiz)은 건드리지 않고 01단원에 그대로 둔다.
-- 기출키워드(hist_keywords)는 04단원 쪽으로 보존.
-- Supabase → SQL Editor 에 붙여넣고 Run

BEGIN;

-- ============================================================
-- (A) 디자인 패턴: 04단원(sec47)로 통합, 01단원 (14) 섹션(sec14) 제거
--     04단원 sec47은 이미 완성본이라 그대로 두고, 01단원 중복만 정리한다.
-- ============================================================

-- A1. 싱글톤 표기 통일: 04단원 생성 패턴 본문/키워드 (#183)
UPDATE theory_content
SET body = replace(body, '/4. 싱글톤(Singleton):', '/4. Singleton:'),
    keywords = '["팩토리 메소드","프로토타입","빌더","Singleton","추상 팩토리"]'::jsonb
WHERE id = 183;

-- A2. 기출키워드 보존: 01단원 sec14가 갖고 있던 hist_keywords를 04단원 sec47 대응 본문으로 복사
UPDATE theory_content SET hist_keywords = '["Bridge"]'::jsonb WHERE id = 184;                          -- 구조 패턴
UPDATE theory_content
SET hist_keywords = '["Command","Interpreter","Memento","Observer","Visitor"]'::jsonb
WHERE id = 185;                                                                                        -- 행위 패턴

-- A3. 01단원 기출 2개(#211,257)는 01단원에 그대로 유지하되,
--     삭제되는 섹션(sec14)과의 연결만 해제 (다른 기출들처럼 섹션 미지정 상태로 01단원에 남음)
UPDATE theory_quiz SET section_id = NULL WHERE id IN (211, 257);

-- A4. 연습문제(개념) 4개는 04단원 sec47로 이동
--     ※ #256≈#380, #257≈#381, #258≈#382 로 sec47 기존 연습문제와 겹침 → 관리자 화면에서 수동 정리 권장
--       (#255 "GoF 3분류"는 sec47에 없는 고유 문제라 유지)
UPDATE concept_quiz SET section_id = 47 WHERE id IN (255, 256, 257, 258);

-- A5. 01단원 (14) 디자인 패턴 섹션 본문(57~62)과 섹션 자체 삭제
DELETE FROM theory_content WHERE section_id = 14;
DELETE FROM theory_section WHERE id = 14;

-- ============================================================
-- (B) 럼바우 분석기법: 01단원 sec8의 중복 본문(#597)을
--     04단원 "(5) 객체 지향 분석 및 설계"(sec43)로 이동.
--     #597이 기출키워드를 갖고 있어 통째로 옮기면 자동 보존됨.
--     ※ 04단원 #168(럼바우)과 내용이 겹침 → 관리자 화면에서 수동 병합 권장
--       (#597엔 "객동기" 암기법이, #168엔 더 정돈된 서술이 있어 둘 다 남겨 비교 후 정리)
-- ============================================================
UPDATE theory_content
SET section_id = 43,
    display_order = (SELECT COALESCE(MAX(display_order),0)+1 FROM theory_content WHERE section_id = 43)
WHERE id = 597;

COMMIT;
