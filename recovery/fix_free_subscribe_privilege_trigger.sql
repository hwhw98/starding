-- 문제: trg_protect_user_privilege_columns 트리거가 is_admin()이 아닌 모든 세션의
-- is_subscribed/subscription_start/subscription_end 등 권한 컬럼 UPDATE를 조용히 OLD 값으로
-- 되돌리고 있음 (권한 상승 방지용 보안 트리거 — 의도는 맞으나, 로그인한 일반 사용자가
-- 스스로 구독을 켜야 하는 "선착순 무료구독" 기능까지 함께 막아버림).
-- service_role 키로도 막히는 이유: 이 트리거는 RLS가 아니라 테이블 트리거라 role bypass와 무관하고,
-- is_admin()이 세션의 auth.uid() 기준으로 판단하기 때문.
--
-- 해결: 트리거에 세션 로컬 우회 플래그(app.bypass_privilege_protection)를 추가하고,
-- 무료구독 처리 전체(정원 체크·중복신청 체크·활성화)를 SECURITY DEFINER 함수 하나로 묶어
-- 그 안에서만 우회 플래그를 켠 채로 구독을 활성화한다. 정원 체크는 advisory lock으로 직렬화해
-- 동시 신청으로 인한 초과도 막는다.

CREATE OR REPLACE FUNCTION protect_user_privilege_columns()
RETURNS trigger
LANGUAGE plpgsql
AS $$
begin
  if is_admin() or current_setting('app.bypass_privilege_protection', true) = 'on' then
    return new;
  end if;
  if TG_OP = 'INSERT' then
    new.is_admin := false;
    new.is_subscribed := false;
    new.subscription_start := null;
    new.subscription_end := null;
    new.coding_end := null;
    new.referred_payback_used := false;
    new.referred_payback_used_at := null;
  else
    new.is_admin := old.is_admin;
    new.is_subscribed := old.is_subscribed;
    new.subscription_start := old.subscription_start;
    new.subscription_end := old.subscription_end;
    new.coding_end := old.coding_end;
    new.referred_payback_used := old.referred_payback_used;
    new.referred_payback_used_at := old.referred_payback_used_at;
    new.auth_id := old.auth_id;
  end if;
  return new;
end;
$$;

-- 선착순 무료구독을 서버에서 원자적으로 처리.
-- p_phone은 클라이언트에서 형식 검증된 값을 그대로 받되, 정원/중복/구독 만료일 계산은
-- 전부 서버에서 다시 계산해 신뢰한다 (클라이언트가 임의의 만료일을 보낼 수 없도록).
CREATE OR REPLACE FUNCTION claim_free_subscription(p_phone text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
declare
  v_user_id uuid;
  v_name text;
  v_email text;
  v_count int;
  v_exam_date date;
  v_sub_end date;
begin
  select id, name, email into v_user_id, v_name, v_email from users where auth_id = auth.uid();
  if v_user_id is null then
    return jsonb_build_object('success', false, 'reason', 'no_user');
  end if;

  -- 동시 신청 직렬화 (정원 50명 초과 방지)
  perform pg_advisory_xact_lock(hashtext('free_first50_subscribe'));

  if exists (select 1 from subscribe_requests where user_id = v_user_id and plan = 'free_first50') then
    return jsonb_build_object('success', false, 'reason', 'already');
  end if;

  select count(*) into v_count from subscribe_requests where plan = 'free_first50';
  if v_count >= 50 then
    return jsonb_build_object('success', false, 'reason', 'cap');
  end if;

  select exam_date into v_exam_date
  from exam_schedule
  where cert = '정처기' and is_active = true and exam_date >= current_date
  order by exam_date desc
  limit 1;

  if v_exam_date is null then
    return jsonb_build_object('success', false, 'reason', 'no_exam_date');
  end if;

  v_sub_end := v_exam_date + interval '1 day';

  update users set phone = p_phone where id = v_user_id;

  insert into subscribe_requests (user_id, name, email, plan, depositor_name, status)
  values (v_user_id, v_name, v_email, 'free_first50', '무료이벤트', 'confirmed');

  perform set_config('app.bypass_privilege_protection', 'on', true);
  update users set
    is_subscribed = true,
    subscription_start = current_date,
    subscription_end = v_sub_end
  where id = v_user_id;

  return jsonb_build_object('success', true, 'subscription_end', v_sub_end);
end;
$$;

grant execute on function claim_free_subscription(text) to authenticated;
