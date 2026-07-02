# 신규 가입 / 구독요청 텔레그램 알림 설정

`users` 테이블에 새 행(구글 로그인으로 첫 가입) 또는 `subscribe_requests` 테이블에 새 행(구독 요청)이
생기면 텔레그램으로 알림이 오도록 하는 설정입니다. (기존 로그인은 알림 안 옴 — 최초 가입 시 1번만)

이 저장소 안엔 함수 코드(`index.ts`)만 있고, 아래 단계는 **직접 계정으로 해야 하는 부분**이라 대신 해드릴 수 없어요.
전부 합쳐도 10분 정도면 끝납니다.

## 1. 텔레그램 봇 만들기
1. 텔레그램 앱에서 `@BotFather` 검색 → 대화 시작
2. `/newbot` 입력 → 봇 이름, 아이디(예: `certy_alert_bot`) 순서대로 입력
3. 완료되면 **봇 토큰**이 나옴 (`123456:ABC-DEF...` 형식) — 복사해두기

## 2. 내 chat_id 알아내기
1. 방금 만든 봇을 텔레그램에서 검색해서 아무 메시지나 하나 보내기 (예: "hi")
2. 브라우저에서 아래 주소 접속 (BOT_TOKEN 자리에 위에서 받은 토큰 넣기):
   `https://api.telegram.org/bot<BOT_TOKEN>/getUpdates`
3. 응답 JSON에서 `"chat":{"id":123456789, ...}` 의 숫자가 **chat_id**

## 3. Supabase CLI로 함수 배포
터미널에서 (프로젝트 루트 `c:\succ\webs` 에서):

```bash
npx supabase login
npx supabase link --project-ref <프로젝트-ref>   # Supabase 대시보드 URL의 프로젝트 ref
npx supabase functions deploy notify-telegram
npx supabase secrets set TELEGRAM_BOT_TOKEN=<위에서 받은 봇 토큰>
npx supabase secrets set TELEGRAM_CHAT_ID=<위에서 받은 chat_id>
```

배포되면 함수 URL은 다음과 같은 형태입니다:
`https://<프로젝트-ref>.supabase.co/functions/v1/notify-telegram`

## 4. Database Webhook 2개 연결 (Supabase 대시보드에서, 클릭만)
Supabase 대시보드 → **Database → Webhooks → Create a new hook**

**웹훅 ①: 신규 가입 알림**
- Table: `users`
- Events: `Insert` 만 체크
- Type: HTTP Request → URL: 위 3번에서 나온 함수 URL
- HTTP Headers: `Authorization: Bearer <anon key>` 추가 (Settings → API 에서 anon key 확인)

**웹훅 ②: 구독요청 알림**
- Table: `subscribe_requests`
- Events: `Insert` 만 체크
- Type: HTTP Request → URL: 동일한 함수 URL
- HTTP Headers: 동일하게 Authorization 추가

## 5. 테스트
- 구글 로그인으로 새 계정 하나 만들어보거나, 구독 신청 페이지에서 신청 한 번 넣어보면
  텔레그램 봇 채팅방에 메시지가 옵니다.

## 참고
- 봇 토큰은 만료되지 않으므로 이후 갱신할 필요 없음.
- 기존에 이미 가입된 유저가 재로그인하는 건 `users` 테이블에 새 행이 생기지 않으므로 알림 안 옴 (신규 가입만 알림).
