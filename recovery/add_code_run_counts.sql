-- 코드 실행기(starding-backend /run) 서버 사이드 일일 실행 횟수 제한용.
-- 기존엔 프론트(CodeRunner.js)의 localStorage 카운트만 있어서 스토리지 삭제/시크릿 모드로
-- 무제한 우회가 가능했음 — 이 테이블 + RPC로 서버에서 원자적으로 카운트/한도를 강제한다.

create table if not exists code_run_counts (
  user_id uuid not null references users(id) on delete cascade,
  run_date date not null,
  count int not null default 0,
  primary key (user_id, run_date)
);

-- 클라이언트(anon key)는 이 테이블에 직접 접근할 필요가 없음 — 서버(service role)만 사용.
alter table code_run_counts enable row level security;

-- user_id + run_date 행을 잠그고(for update) 원자적으로 증가시킴.
-- 반환값이 음수면 이미 한도(p_limit)에 도달해 증가시키지 않았다는 뜻.
create or replace function increment_code_run_count(p_user_id uuid, p_run_date date, p_limit int)
returns int
language plpgsql
security definer
as $$
declare
  cur int;
begin
  insert into code_run_counts (user_id, run_date, count)
  values (p_user_id, p_run_date, 0)
  on conflict (user_id, run_date) do nothing;

  select count into cur from code_run_counts
  where user_id = p_user_id and run_date = p_run_date
  for update;

  if cur >= p_limit then
    return -1;
  end if;

  update code_run_counts set count = count + 1
  where user_id = p_user_id and run_date = p_run_date;

  return cur + 1;
end;
$$;
