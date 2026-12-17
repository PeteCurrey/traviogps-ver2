-- =====================================================================
-- Restore the standard Supabase role grants on the public schema
-- =====================================================================
-- Symptom this fixes, seen from the application as a 401:
--
--   {"code":"42501","message":"permission denied for table store_products",
--    "hint":"Grant the required privileges to the current role with:
--            GRANT SELECT ON public.store_products TO anon;"}
--
-- Measured after the first full push: all 34 tables in public had RLS
-- enabled and NOT ONE had a grant to anon or authenticated. The whole
-- database was unreachable from the site, every table, not only the new
-- ones.
--
-- Why it happened: a hosted Supabase project is created with default
-- privileges that hand anon, authenticated and service_role their
-- grants on anything later created in public. Pushing migrations over a
-- direct Postgres connection does not go through that setup, so the
-- tables arrived owned by the connecting role and granted to nobody.
--
-- Why granting broadly is the right answer rather than a dangerous one:
-- in Supabase the grant is not the security boundary, row level
-- security is. Every policy in this repository is written on that
-- assumption, so withholding grants does not harden anything; it just
-- breaks the client while leaving the policies untested. All 34 tables
-- have RLS enabled, so a table with no policy still denies everyone,
-- and the staff-only tables stay staff-only through is_staff().
--
-- The ALTER DEFAULT PRIVILEGES lines matter as much as the grants: they
-- stop the next migration reintroducing the same problem.
-- =====================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL ON ALL TABLES    IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES  IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
