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

### 2단계: 소주제별 실제 콘텐츠 확인
```bash
source .env && curl -s \
  "${REACT_APP_SUPABASE_URL}/rest/v1/theory_content?select=section_id,heading,body,keywords&order=section_id,display_order" \
  -H "apikey: ${REACT_APP_SUPABASE_SERVICE_KEY}" \
  -H "Authorization: Bearer ${REACT_APP_SUPABASE_SERVICE_KEY}" | python3 -c "
import json,sys
d=json.load(sys.stdin)
for r in d:
  sid=r['section_id']
  if sid and START<=sid<=END:  # 해당 단원 section_id 범위
    print(f'[s{sid}] {r.get(\"heading\",\"\")} | {(r.get(\"body\",\"\") or \"\")[:150]}')" 
```

### 3단계: 문제 수 결정 기준
- 소주제의 **핵심 개념 수** 기준으로 결정 (글자 수가 아님)
- 개념 1~2개: 3문제
- 개념 3~4개: 4문제  
- 개념 5개 이상: 5~6문제
- 목표: 해당 소주제의 모든 핵심 개념을 최소 1문제로 커버

### 4단계: 문제 작성 규칙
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
