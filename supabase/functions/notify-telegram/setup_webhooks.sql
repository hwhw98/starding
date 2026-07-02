-- Database Webhooks 대시보드 메뉴를 못 찾을 때 쓰는 대안:
-- Postgres 트리거로 직접 같은 효과를 냄 (users/subscribe_requests에 INSERT 될 때 notify-telegram 함수 호출)
-- Supabase SQL Editor에 그대로 붙여넣고 Run 하면 됨.

create extension if not exists pg_net;

-- 1) 신규 회원가입(users INSERT) 알림
create or replace function notify_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  perform net.http_post(
    url := 'https://rudjuoczjqadasgzogzk.supabase.co/functions/v1/notify-telegram',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer sb_publishable_EOIgmtPmvtEvTtgiiufqPQ_LNGN6oUT'
    ),
    body := jsonb_build_object('table', 'users', 'record', to_jsonb(NEW))
  );
  return NEW;
end;
$$;

drop trigger if exists trg_notify_new_user on users;
create trigger trg_notify_new_user
after insert on users
for each row execute function notify_new_user();

-- 2) 구독요청(subscribe_requests INSERT) 알림
create or replace function notify_new_subscribe_request()
returns trigger
language plpgsql
security definer
as $$
begin
  perform net.http_post(
    url := 'https://rudjuoczjqadasgzogzk.supabase.co/functions/v1/notify-telegram',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer sb_publishable_EOIgmtPmvtEvTtgiiufqPQ_LNGN6oUT'
    ),
    body := jsonb_build_object('table', 'subscribe_requests', 'record', to_jsonb(NEW))
  );
  return NEW;
end;
$$;

drop trigger if exists trg_notify_subscribe_request on subscribe_requests;
create trigger trg_notify_subscribe_request
after insert on subscribe_requests
for each row execute function notify_new_subscribe_request();
