-- add_paid_content_rls_policies.sql 의 "coding_theory select" 정책 버그 수정
-- Supabase → SQL Editor 에 붙여넣고 Run

-- 문제: coding_theory 테이블의 SELECT 정책 안에서 coding_theory 자기 자신을
-- 서브쿼리로 다시 조회하고 있었음. Postgres는 정책 평가 중 같은 테이블을 재조회하면
-- 그 서브쿼리에도 동일한 RLS 정책을 다시 적용하려 하면서
-- "infinite recursion detected in policy for relation coding_theory" 에러를 던짐.
-- 이 에러 때문에 coding_theory 조회 자체가 통째로 실패해서, 원래는 항상 무료여야 할
-- C단원 및 공통이론 1번째 챕터까지 포함해 전체 코딩 개념(C/Java/Python/공통)이
-- 아무한테도 안 보이는 상태가 됨.
--
-- 해결: 자기참조 서브쿼리를 SECURITY DEFINER 헬퍼 함수로 분리.
-- SECURITY DEFINER 함수는 정의자(테이블 소유자) 권한으로 실행되어 RLS 재귀 평가를
-- 피할 수 있음 — 이미 있는 app_is_admin() / app_is_subscribed() 와 동일한 패턴.

CREATE OR REPLACE FUNCTION app_free_common_coding_theory_id()
RETURNS integer
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM coding_theory
  WHERE language = 'common' AND title NOT LIKE '%개요%' AND is_active = true
  ORDER BY display_order LIMIT 1;
$$;

DROP POLICY IF EXISTS "coding_theory select" ON coding_theory;
CREATE POLICY "coding_theory select" ON coding_theory
  FOR SELECT TO public USING (
    app_is_admin()
    OR (is_active = true AND (
      app_has_coding_access()
      OR language = 'c'
      OR id = app_free_common_coding_theory_id()
    ))
  );

-- 적용 후 확인할 것:
--   1) 로그아웃 상태(anon) — C단원 코딩이론 전체 + 공통이론 1번째 챕터만 보여야 함
--   2) 코딩연습 플랜(coding_end) 또는 정식 구독 계정 — Java/Python 포함 전체 코딩이론이 보여야 함
