-- 문제 이미지 업로드용 Supabase Storage 버킷 + 정책.
-- 관리자 화면에서 이미지를 올리면 이 버킷에 저장되고, 공개 URL이 DB의 image 칼럼에 그대로 들어간다.
-- (기존 public/images/{theoryQuiz,hist} 정적 파일과 달리 git commit/배포 없이 로컬·Vercel 양쪽에서 바로 보임)
-- app_is_admin() 함수는 add_paid_content_rls_policies.sql에서 먼저 생성되어 있어야 함.
-- Supabase → SQL Editor 에 붙여넣고 Run

insert into storage.buckets (id, name, public)
values ('quiz-images', 'quiz-images', true)
on conflict (id) do nothing;

drop policy if exists "quiz-images admin write" on storage.objects;
create policy "quiz-images admin write" on storage.objects
  for all to authenticated
  using (bucket_id = 'quiz-images' and app_is_admin())
  with check (bucket_id = 'quiz-images' and app_is_admin());

drop policy if exists "quiz-images public read" on storage.objects;
create policy "quiz-images public read" on storage.objects
  for select to public
  using (bucket_id = 'quiz-images');
