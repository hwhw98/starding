// Supabase Database Webhook → Telegram 알림
// users 테이블에 새 행(신규 회원가입) 또는 subscribe_requests 테이블에 새 행(구독 요청)이
// INSERT 될 때 Supabase가 이 함수를 호출한다. (Database Webhooks 설정 필요, README 참고)

const PLAN_LABELS: Record<string, string> = {
  next_exam: "다음 시험(4,900)",
  full_next: "다음시험(4,900)",
  full_after: "다다음시험(7,500)",
};

// referral_email 로 users 테이블에서 추천친구 계정을 찾아 페이백 이력까지 조회
// (SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 는 Edge Function에 자동으로 주입되는 값)
async function lookupReferral(email: string): Promise<string> {
  const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
  const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!SUPABASE_URL || !SERVICE_ROLE_KEY) return "추천친구 조회 불가 (서버 설정 누락)";

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/users?email=eq.${encodeURIComponent(email)}&select=id,referred_payback_used,referred_payback_used_at`,
    { headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}` } },
  );
  if (!res.ok) return "추천친구 조회 실패";

  const rows = await res.json();
  const friend = rows[0];
  if (!friend) return "존재안함";

  if (friend.referred_payback_used) {
    const dateStr = friend.referred_payback_used_at
      ? new Date(friend.referred_payback_used_at).toLocaleDateString("ko-KR")
      : "-";
    return `존재 / 추천페이백 받은이력 있음 (지급일: ${dateStr})`;
  }
  return "존재 / 추천페이백 이력없음 (지급 대상 가능)";
}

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

    if (record.referral_email) {
      const referralStatus = await lookupReferral(record.referral_email);
      text += `\n\n👥 추천친구: ${record.referral_email}\n상태: ${referralStatus}`;
    }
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
