# 보류 단원(04·05·06·10·12) 정리 프롬프트

## 배경
아래 단원들은 아직 이론 내용 수정이 안 끝나서, 다른 단원 정리 작업(암기법 제거 / concept_quiz 정리)에서
**전부 제외**했다. 나중에 이 단원들 내용 수정이 끝나면, 이 프롬프트로 나머지 단원과 동일하게 정리한다.

- **보류 단원: 04, 05, 06, 10, 12** (theory_id 문자열 2자리)
- 실행할 때 이 중 어느 단원을 처리할지 사용자가 지정한다. 지정 안 된 단원은 건드리지 않는다.

## 공통 원칙: 전부 **기출 키워드(hist_keywords) 위주로**
- 기출에 나온 개념(=hist_keywords 있음)이 우선.
- 기출과 무관한 것(=hist_keywords 없음)은 덜어낸다.
- 애매하면 남기지 말고 뺀다.

---

## 작업 A. 암기법(mnemonic) 정리
상세: `prompts/mnemonic_cleanup.md`

1. **제거(기계적)**: hist_keywords 없는데 mnemonic 있는 행 → 암기법 공백 처리
   - 참고 SQL: `recovery/remove_mnemonic_without_hist_keywords.sql`
     (단원 필터를 이번에 처리할 보류 단원으로 바꿔서 실행)
2. **부여/유지(판단)**: hist_keywords 있는 subtitle 위주로, 나열/두문자로 외울 만한 것만 유지·추가.
   단순 정의뿐이거나 애매하면 뺀다.

---

## 작업 B. concept_quiz(확인문제) 추가/삭제
상세: `prompts/concept_quiz_generator.md`

1. **삭제**: 그 소주제(section)의 theory_content가 전부 hist_keywords 비어있으면(=기출 키워드 없음)
   → 그 소주제의 concept_quiz 삭제
   - 참고 SQL: `recovery/delete_concept_quiz_no_hist_keywords.sql`
     (제외 단원 목록을 이번에 처리할 보류 단원 기준으로 맞춰서 실행)
2. **추가/정리**: `concept_quiz_generator.md` 3~4단계 규칙대로 문제 생성
   - **문제 수는 hist_keywords 개수 기준**으로 결정
   - hist_keywords는 하나도 빠짐없이 최소 1문제로 커버
   - 기출키워드와 비슷해서 나올 법한 개념도 커버, 순수 설명은 간단히 1문제 정도

---

## 실행 체크리스트
1. 사용자에게 처리할 단원 확인 (04/05/06/10/12 중)
2. 해당 단원 section_id 범위 확인 (theory_section 조회)
3. 현재 상태 조회 (theory_content: heading, body, mnemonic, hist_keywords / concept_quiz)
4. 작업 A → 작업 B 순으로 대상 목록 **사람 확인 후** 반영
5. 처리한 단원을 이 파일 "보류 단원" 목록에서 제거(완료 표시)

## 주의사항
- RLS 때문에 anon key로는 접근 안 됨 → service key 사용
- 적용 전 반드시 대상 목록을 사람이 확인하고 나서 UPDATE/DELETE/INSERT 실행
- 지정된 보류 단원 외에는 절대 건드리지 말 것
