-- 읽기 전용 진단: users 테이블에 걸린 트리거와 그 함수 소스를 확인.
-- (is_subscribed/subscription_start/subscription_end 업데이트가 service_role로도 씹히는 문제 원인 파악용)
SELECT
  t.tgname AS trigger_name,
  t.tgenabled AS enabled,
  pg_get_triggerdef(t.oid) AS trigger_def,
  p.prosrc AS function_source
FROM pg_trigger t
JOIN pg_proc p ON p.oid = t.tgfoid
WHERE t.tgrelid = 'public.users'::regclass
  AND NOT t.tgisinternal;
