# 문제 복구용 원본 데이터

관리자 저장 버그(SimpleForm이 key 없이 재사용돼 편집 중 다른 문제로 넘어가면
이전 내용이 다른 id에 저장되던 버그, 현재 수정됨)로 덮어써진 문제를 복구하기 위한 **원본 시드**입니다.

## 출처
DB 마이그레이션 이전 원본 시드 JSON (git 커밋 `4e9b352`, 백업 `b7e8f51`)에서 추출.
- `src/data/theoryQuiz.json`   → theory_quiz
- `src/data/histCodingQuiz.json` → hist_coding_quiz
- `src/data/codingQuiz.json`   → coding_quiz

## 파일 (id로 바로 찾을 수 있게 정리됨)
- `theory_quiz_original.json`      : key = DB의 `chapter_id`  → { exam, title, question, answer, hint }  (255개)
- `hist_coding_quiz_original.json` : key = DB의 `chapter_id`  → { exam, language, title, question, answer, hint }  (123개)
- `coding_quiz_original.json`      : key = `"unit_id-problem_id"` → { unit_id, unit_title, language, level, code, answer }  (198개)

## 매핑
- theory_quiz.chapter_id      == theory_quiz_original.json 의 key
- hist_coding_quiz.chapter_id == hist_coding_quiz_original.json 의 key
- coding_quiz (unit_id, id)   == coding_quiz_original.json 의 "unit_id-id" key

## 주의
- 시드에는 `explanation`(해설) 필드가 **없음** (원본엔 question/answer/hint만 존재). 해설은 마이그레이션 이후 추가된 것.
- 시드는 마이그레이션 이전 상태라, 그 뒤에 **정당하게 수정한 문제**도 원본과 다를 수 있음.
  → "무조건 시드로 덮어쓰기" 금지. 실제 중복/덮어쓰기로 판별된 행만 복구 대상으로 고를 것.

## 확인된 사례
- theory_quiz id **65**: 원래 "RARP(역순 주소 결정 프로토콜)" 문제 → id 73(IPv6)로 덮어써짐.
- theory_quiz id **223 / 228**: 원본 시드에서도 거의 동일한 SQL 문제 → 덮어쓰기가 아니라 시드 자체 중복 가능성.

## 복구 절차
1. 라이브 DB(Supabase)에서 theory_quiz / hist_coding_quiz / coding_quiz 를 CSV/JSON export.
2. export한 현재 데이터에서 question/answer 가 동일한 "중복 의심 행"을 탐지.
3. 각 의심 행의 id를 위 original.json 에서 찾아 "현재 vs 원본" 복구표 작성.
4. 원본과 다르면서 다른 행과 겹치는(=덮어써진) 행만 골라 UPDATE 문/수정안 생성.
5. 최종 복구 대상 목록을 확인받은 뒤 적용.
