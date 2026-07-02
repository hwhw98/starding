// Supabase Database Webhook → Telegram 알림
// users 테이블에 새 행(신규 회원가입) 또는 subscribe_requests 테이블에 새 행(구독 요청)이
// INSERT 될 때 Supabase가 이 함수를 호출한다. (Database Webhooks 설정 필요, README 참고)

const PLAN_LABELS: Record<string, string> = {
  next_exam: "다음 시험(4,900)",
  full_next: "다음시험(4,900)",
  full_after: "다다음시험(7,500)",
};

Deno.serve(async (req) => {
  const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
  const CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID");
  if (!BOT_TOKEN || !CHAT_ID) {
    return new Response("missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID secret", { status: 500 });
  }

  const payload = await req.json();
  const { table, record } = payload;

  let text = "";
  if (table === "users") {
    text = `🆕 새 회원가입\n이름: ${record.name ?? "-"}\n이메일: ${record.email ?? "-"}`;
  } else if (table === "subscribe_requests") {
    const plan = PLAN_LABELS[record.plan] ?? record.plan ?? "-";
    text = `💳 구독 요청 도착\n이름: ${record.name ?? "-"}\n이메일: ${record.email ?? "-"}\n플랜: ${plan}\n입금자명: ${record.depositor_name ?? "-"}`;
  } else {
    return new Response("ignored table", { status: 200 });
  }

  const tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: CHAT_ID, text }),
  });

  if (!tgRes.ok) {
    const errBody = await tgRes.text();
    return new Response(`telegram send failed: ${errBody}`, { status: 502 });
  }

  return new Response("ok", { status: 200 });
});
