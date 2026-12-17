-- TOEIC review: one row per user, word and original sentence.
-- A tombstone prevents an older device's initial import from reviving a deleted item.
create table public.toeic_review_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  review_id text not null check (review_id ~ '^[0-9a-f]{64}$'),
  word text not null check (word ~ '^[a-z]+(-[a-z]+)*$' and char_length(word) <= 100),
  day_index integer not null check (day_index between 0 and 13),
  passage_index integer,
  kind text not null check (kind in ('passage','group')),
  sentence text not null check (char_length(btrim(sentence)) between 1 and 3000),
  created_at_ms bigint not null check (created_at_ms > 0),
  deleted boolean not null default false,
  primary key (user_id, review_id),
  check ((kind = 'group' and passage_index is null) or
         (kind = 'passage' and passage_index is not null and passage_index between 0 and 7))
);
alter table public.toeic_review_items enable row level security;
revoke all on table public.toeic_review_items from public, anon, authenticated;
grant select, insert, update on table public.toeic_review_items to authenticated;
create policy "Users read own TOEIC reviews" on public.toeic_review_items
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "Users insert own TOEIC reviews" on public.toeic_review_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Users update own TOEIC reviews" on public.toeic_review_items
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
