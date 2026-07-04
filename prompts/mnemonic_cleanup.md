# 암기법(mnemonic) 정리 프롬프트

## 목적
`theory_content.mnemonic`(소주제 subtitle의 암기법)을 **기출 키워드(hist_keywords) 위주로** 정리한다.
핵심 원칙: **기출에 나온 subtitle에만 암기법을 남기고, 기출과 무관한 암기법은 없앤다.**

## 대상 단원 (실행할 때 지정)
- **단원은 사용자가 그때그때 지정한다.** (예: "07단원", "07, 08, 09단원")
- 지정받은 theory_id만 처리하고, 지정 안 된 단원은 절대 건드리지 않는다.
- theory_id는 문자열 2자리 ('01' ~ '12')

## DB 구조
```sql
theory_content (
  id serial PRIMARY KEY,
  section_id integer,      -- theory_section.id 참조
  heading text,            -- subtitle (큰 제목)
  body text,               -- 본문
  mnemonic text,           -- 암기법 (이 필드를 정리)
  keywords jsonb,          -- 일반 키워드
  hist_keywords jsonb,     -- 기출 키워드 (비어있으면 = 기출에 안 나온 개념)
  is_active boolean,
  display_order integer
)
theory_section (id, theory_id, title, ...)
```
- `hist_keywords` 빈 값 판정: NULL / '' / '[]' / '{}' / 'null' / '""' 이면 비어있음

## 실행 순서

### 1단계: 지정 단원의 현재 상태 조회 (기출키워드 + 암기법 같이 봐야 함)
```bash
source .env && curl -s \
  "${REACT_APP_SUPABASE_URL}/rest/v1/theory_content?select=id,section_id,heading,body,mnemonic,hist_keywords&order=section_id,display_order" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}" | python3 -c "
import json,sys
d=json.load(sys.stdin)
for r in d:
  sid=r['section_id']
  if sid and START<=sid<=END:  # 지정 단원 section_id 범위
    hk = r.get('hist_keywords') or []
    print(f'[id {r[\"id\"]}] 기출:{hk} | 암기법:{r.get(\"mnemonic\") or \"\"} | {r.get(\"heading\",\"\")} | {(r.get(\"body\",\"\") or \"\")[:120]}')"
```
- 단원별 section_id 범위는 `prompts/concept_quiz_generator.md`의 표 또는 theory_section 조회로 확인

### 2단계: 제거 (기계적 — 판단 불필요)
기출 키워드가 **없는데** 암기법이 **있는** 행 → 암기법 공백 처리.
- 참고 SQL: `recovery/remove_mnemonic_without_hist_keywords.sql`
  (그 스크립트의 단원 필터를 이번에 지정받은 단원만 대상으로 하도록 바꿔서 실행)

### 3단계: 부여/유지 판단 (기출키워드 있는 subtitle 위주)
기출 키워드가 **있는** subtitle을 우선 대상으로, 아래 기준으로 판단:

| 상황 | 처리 |
|------|------|
| hist_keywords 없음 + 암기법 있음 | **제거** (2단계에서 자동) |
| hist_keywords 있음 + 나열/두문자로 외울 만함 | 암기법 **유지/추가** |
| hist_keywords 있음 + 단순 정의·설명뿐 | 암기법 불필요 → **빼기** |
| 애매함 | **빼기** (덜어내는 게 목적) |

- 억지로 만들지 말 것. 기출 키워드들이 자연스럽게 두문자/문장으로 엮이는 경우만 부여.
- 기존 암기법이 있어도 그 subtitle이 기출과 무관해 보이면 뺀다.

### 부여/수정 반영 (판단 결과)
```bash
source .env && curl -s -X PATCH \
  "${REACT_APP_SUPABASE_URL}/rest/v1/theory_content?id=eq.ID" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Content-Type: application/json" \
  -d '{"mnemonic": "..."}'
```

## 주의사항
- RLS 때문에 anon key로는 접근 안 됨 → service key 사용
- **적용 전 반드시 대상 목록을 사람이 확인**하고 나서 UPDATE/PATCH 실행
- 사용자가 지정한 단원 외에는 절대 건드리지 말 것
