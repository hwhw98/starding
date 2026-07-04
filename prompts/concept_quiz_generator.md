# 연습문제 생성 프롬프트

## 목적
정처기 이론 단원의 소주제별 연습문제를 생성하여 Supabase `concept_quiz` 테이블에 삽입한다.

## DB 구조
```sql
concept_quiz (
  id serial PRIMARY KEY,
  linked_exam_id integer,  -- 사용 안 함 (nullable)
  section_id integer,      -- theory_section.id 참조
  question text NOT NULL,
  answer text NOT NULL,
  hint text DEFAULT '',
  explanation text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
)
```

## 실행 순서

### 1단계: 해당 단원의 소주제 목록 확인
```bash
source .env && curl -s \
  "${REACT_APP_SUPABASE_URL}/rest/v1/theory_section?select=id,title,theory_id&is_active=eq.true&theory_id=eq.\"XX\"&order=display_order" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}"
```
- XX를 단원번호(01~12)로 교체

### 2단계: 소주제별 실제 콘텐츠 확인 (기출키워드 포함해서 조회할 것)
```bash
source .env && curl -s \
  "${REACT_APP_SUPABASE_URL}/rest/v1/theory_content?select=section_id,heading,body,keywords,hist_keywords&order=section_id,display_order" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}" | python3 -c "
import json,sys
d=json.load(sys.stdin)
for r in d:
  sid=r['section_id']
  if sid and START<=sid<=END:  # 해당 단원 section_id 범위
    hk = r.get('hist_keywords') or []
    print(f'[s{sid}] {r.get(\"heading\",\"\")} | 기출키워드: {hk} | {(r.get(\"body\",\"\") or \"\")[:150]}')" 
```

### 3단계: 문제 수 결정 기준
- **글자 수나 핵심 개념 수가 아니라 기출키워드(hist_keywords) 개수 기준**으로 결정
- 기출키워드가 아예 없는 소주제: 3문제 (설명 위주 콘텐츠라 간단하게만)
- 기출키워드 1~2개: 4문제
- 기출키워드 3~4개: 5문제
- 기출키워드 5개 이상: 6~7문제
- **필수: 소주제에 있는 기출키워드는 하나도 빠짐없이 최소 1문제로 커버할 것** (기출키워드가 곧 실제 시험에 나온 적 있는 핵심 포인트이므로 최우선)
- 기출키워드 외에도, 같은 맥락에서 **기출키워드와 비슷한 성격이라 다음 시험에 나올 법한 개념**(같은 나열 안의 다른 항목, 헷갈리기 쉬운 유사 개념 등)이 있으면 문제로 추가 커버
- 그 외 순수 설명용 콘텐츠(기출키워드와 무관하고 나올 가능성도 낮은 배경 설명)는 위 문제 수에 포함해서 간단한 문제 1개 정도로만 가볍게 다루고, 억지로 문제를 늘리지 않음

### 4단계: 문제 작성 규칙
0. **우선순위**: ① 기출키워드 커버 문제 → ② 기출키워드와 비슷해서 나올 법한 개념 문제 → ③ 그 외 설명 파트 간단 문제, 순서로 작성
1. **기출문제와 다른 각도**로 물어볼 것 (같은 개념, 다른 형태)
2. **문제 유형 다양화**: 
   - 정의형: "~의 의미를 쓰시오"
   - 나열형: "~의 종류 N가지를 쓰시오"
   - 비교형: "A와 B의 차이를 쓰시오"
   - 순서형: "~를 순서대로 쓰시오"  
   - 계산형: "~의 값을 구하시오"
   - 약어형: "~의 풀네임을 쓰시오"
3. **answer**: 실제 정답 (여러 줄이면 \n으로 구분)
4. **explanation**: 왜 그런지 한 줄 부연 (빈 문자열 가능)
5. **hint**: 사용 안 함 (빈 문자열)

### 5단계: JSON 형식
```json
[
  {
    "section_id": 19,
    "question": "ETL의 각 단계를 쓰시오.",
    "answer": "추출(Extract) → 변환(Transform) → 적재(Load)",
    "explanation": "데이터 이관 시 원천에서 추출하여 변환 후 목표 시스템에 적재하는 과정이다."
  }
]
```

### 6단계: 삽입
```bash
source .env && cat questions.json | curl -s -X POST \
  "${REACT_APP_SUPABASE_URL}/rest/v1/concept_quiz" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Content-Type: application/json" \
  -H "Prefer: return=representation" \
  -d @- | python3 -c "import json,sys; d=json.load(sys.stdin); print(f'{len(d)}문제 삽입 완료')"
```

## 단원별 section_id 범위
| 단원 | theory_id | section_id 범위 |
|------|-----------|-----------------|
| 01   | "01"      | 1~18            |
| 02   | "02"      | 19~32           |
| 03   | "03"      | 33~38           |
| 04   | "04"      | 39~50           |
| 05~12 | 확인 필요 | 위 1단계 쿼리로 확인 |

## 참고: 기존 문제 삭제 (특정 단원만)
```bash
source .env && curl -s -X DELETE \
  "${REACT_APP_SUPABASE_URL}/rest/v1/concept_quiz?section_id=gte.START&section_id=lte.END" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}"
```

## 주의사항
- RLS 때문에 anon key로는 접근 안 됨 → service key 사용
- DataContext.js에서 `supabaseAdmin`으로 fetch 중
- section_id는 theory_section 테이블의 실제 id 값 사용
