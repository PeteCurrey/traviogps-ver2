-- =====================================================================
-- Purge the inherited estate-agency schema
-- =====================================================================
-- The database came from a previous estate-agency project. Travio sells
-- fleet GPS tracking, so every property concept is removed and the lead
-- type enum is re-pointed at the words this business actually uses.
--
-- DESTRUCTIVE. Before running:
--   1. Take a backup (Supabase Dashboard > Database > Backups).
--   2. Run supabase/scripts/preflight_estate_purge.sql and read it.
--   3. If the preflight shows rows you want to keep, export them first.
--
-- The guard in section 0 will refuse to run while the estate tables hold
-- data, unless you explicitly override it. That is deliberate: the
-- application cannot see past row level security, so nobody can tell
-- from the site whether these tables are empty.
--
-- To override after you have taken a backup:
--   SET LOCAL travio.confirm_purge = 'yes';
-- in the same transaction, immediately before running this file.
--
-- This migration does NOT add the fleet lead columns. That is
-- 20261209160000_fleet_lead_fields.sql, which runs after it.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0. Guard: refuse to silently destroy populated tables
-- ---------------------------------------------------------------------
DO $$
DECLARE
  total   bigint := 0;
  n       bigint;
  tbl     text;
  tables  text[] := ARRAY['properties','showcase_properties','saved_properties',
                          'search_alerts','property_views','developments','area_guides'];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    IF to_regclass('public.' || tbl) IS NOT NULL THEN
      EXECUTE format('SELECT count(*) FROM public.%I', tbl) INTO n;
      total := total + n;
    END IF;
  END LOOP;

  IF total > 0 AND coalesce(current_setting('travio.confirm_purge', true), '') <> 'yes' THEN
    RAISE EXCEPTION
      'Estate tables still hold % row(s). Back them up, then re-run with: SET LOCAL travio.confirm_purge = ''yes'';', total;
  END IF;

  RAISE NOTICE 'Estate purge proceeding. Rows in dropped tables: %', total;
END $$;

-- ---------------------------------------------------------------------
-- 1. Preserve what visitor_sessions was recording
-- ---------------------------------------------------------------------
-- pages_viewed already exists on this database, so the old column is
-- folded into it rather than thrown away.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='visitor_sessions'
               AND column_name='properties_viewed')
  AND EXISTS (SELECT 1 FROM information_schema.columns
             WHERE table_schema='public' AND table_name='visitor_sessions'
               AND column_name='pages_viewed')
  THEN
    UPDATE public.visitor_sessions
       SET pages_viewed = coalesce(pages_viewed, '[]'::jsonb) || coalesce(properties_viewed, '[]'::jsonb)
     WHERE properties_viewed IS NOT NULL
       AND jsonb_typeof(properties_viewed) = 'array';
  END IF;
END $$;

ALTER TABLE public.visitor_sessions DROP COLUMN IF EXISTS properties_viewed;
ALTER TABLE public.visitor_sessions
  ADD COLUMN IF NOT EXISTS pages_viewed JSONB NOT NULL DEFAULT '[]'::jsonb;

-- ---------------------------------------------------------------------
-- 2. Re-point the lead_type enum before the estate tables disappear
-- ---------------------------------------------------------------------
-- Done first so the mapping can still be reasoned about while the
-- property data is present. 'valuation' and 'viewing' are estate words;
-- a fleet buyer asks for a quote or a demo.
-- Guarded so a re-run is a no-op rather than an error: if 'quote' is
-- already a member, this work has been done.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_enum e
    JOIN pg_type t ON t.oid = e.enumtypid
    WHERE t.typname = 'lead_type' AND e.enumlabel = 'quote'
  ) THEN
    RAISE NOTICE 'lead_type already re-pointed; skipping.';
    RETURN;
  END IF;

  EXECUTE 'ALTER TYPE public.lead_type RENAME TO lead_type_old';
  EXECUTE $ddl$CREATE TYPE public.lead_type AS ENUM ('enquiry', 'quote', 'demo', 'general')$ddl$;
  EXECUTE $ddl$
    ALTER TABLE public.leads
      ALTER COLUMN lead_type DROP DEFAULT,
      ALTER COLUMN lead_type TYPE public.lead_type
        USING (
          CASE lead_type::text
            WHEN 'valuation' THEN 'quote'
            WHEN 'viewing'   THEN 'demo'
            ELSE lead_type::text
          END
        )::public.lead_type,
      ALTER COLUMN lead_type SET DEFAULT 'enquiry'
  $ddl$;
  EXECUTE 'DROP TYPE public.lead_type_old';
END $$;

-- ---------------------------------------------------------------------
-- 3. Strip estate columns from leads
-- ---------------------------------------------------------------------
DROP INDEX IF EXISTS public.idx_leads_property;

ALTER TABLE public.leads
  DROP COLUMN IF EXISTS property_id,
  DROP COLUMN IF EXISTS valuation_property_type,
  DROP COLUMN IF EXISTS valuation_bedrooms,
  DROP COLUMN IF EXISTS valuation_address,
  DROP COLUMN IF EXISTS valuation_postcode;

-- ---------------------------------------------------------------------
-- 4. Strip property references from the surviving tables
-- ---------------------------------------------------------------------
ALTER TABLE public.campaign_analytics DROP COLUMN IF EXISTS property_id;
ALTER TABLE public.social_posts       DROP COLUMN IF EXISTS property_id;
ALTER TABLE public.testimonials       DROP COLUMN IF EXISTS property_id;

-- ---------------------------------------------------------------------
-- 5. Drop the estate tables, children first
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS public.showcase_properties CASCADE;
DROP TABLE IF EXISTS public.saved_properties    CASCADE;
DROP TABLE IF EXISTS public.search_alerts       CASCADE;
DROP TABLE IF EXISTS public.property_views      CASCADE;
DROP TABLE IF EXISTS public.developments        CASCADE;
DROP TABLE IF EXISTS public.area_guides         CASCADE;
DROP TABLE IF EXISTS public.properties          CASCADE;

-- ---------------------------------------------------------------------
-- 6. Drop the estate enums
-- ---------------------------------------------------------------------
-- Intentionally NOT cascaded. If something still depends on one of these,
-- this migration should stop and show you, rather than quietly dropping
-- a column you did not know about. The preflight's query 4 lists them.
DROP TYPE IF EXISTS public.property_type;
DROP TYPE IF EXISTS public.property_status;
DROP TYPE IF EXISTS public.listing_type;
DROP TYPE IF EXISTS public.tenure_type;
DROP TYPE IF EXISTS public.epc_rating;

-- ---------------------------------------------------------------------
-- 7. Estate storage buckets
-- ---------------------------------------------------------------------
-- team-photos is still used by admin > Team Members and is left alone.
DROP POLICY IF EXISTS "Showcase media is publicly accessible"      ON storage.objects;
DROP POLICY IF EXISTS "Staff can upload showcase media"            ON storage.objects;
DROP POLICY IF EXISTS "Staff can update showcase media"            ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete showcase media"            ON storage.objects;
DROP POLICY IF EXISTS "Development images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Staff can upload development images"        ON storage.objects;
DROP POLICY IF EXISTS "Staff can update development images"        ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete development images"        ON storage.objects;

-- Hosted Supabase refuses direct writes to the storage schema:
--
--   ERROR: Direct deletion from storage tables is not allowed.
--          Use the Storage API instead. (SQLSTATE 42501)
--
-- That is a platform restriction, not something a migration can be given
-- rights for, and it stopped this whole file from applying. The policies
-- above drop cleanly, so the estate buckets end up unreachable either
-- way; what survives is the objects themselves, costing storage and
-- nothing else. Emptying them is a dashboard job, so the migration says
-- so and carries on rather than failing the purge over it.
DO $$
BEGIN
  DELETE FROM storage.objects WHERE bucket_id IN ('development-images', 'showcase-media');
  DELETE FROM storage.buckets WHERE id        IN ('development-images', 'showcase-media');
  RAISE NOTICE 'Estate storage buckets removed.';
EXCEPTION
  WHEN insufficient_privilege THEN
    RAISE NOTICE 'Could not remove the estate storage buckets from SQL (hosted Supabase blocks it). Delete the development-images and showcase-media buckets by hand in Dashboard > Storage. Their policies have been dropped, so nothing can reach them meanwhile.';
END $$;
