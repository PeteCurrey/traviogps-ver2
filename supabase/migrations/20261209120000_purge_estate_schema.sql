-- =====================================================================
-- Purge the legacy estate-agency schema and re-shape it for GPS tracking
-- =====================================================================
-- The database was inherited from a previous estate-agency project
-- ("Dales and Peaks"). Travio sells Thatcham-certified GPS trackers, so
-- every property/listing concept is dropped and the lead capture tables
-- are re-shaped around vehicles.
--
-- DESTRUCTIVE: this drops tables and columns. Take a backup of the
-- Supabase project before applying.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. Drop estate-only tables (children first)
-- ---------------------------------------------------------------------
DROP TABLE IF EXISTS public.showcase_properties CASCADE;
DROP TABLE IF EXISTS public.saved_properties    CASCADE;
DROP TABLE IF EXISTS public.search_alerts       CASCADE;
DROP TABLE IF EXISTS public.property_views      CASCADE;
DROP TABLE IF EXISTS public.developments        CASCADE;
DROP TABLE IF EXISTS public.area_guides         CASCADE;
DROP TABLE IF EXISTS public.properties          CASCADE;

-- ---------------------------------------------------------------------
-- 2. Drop property foreign keys left on surviving tables
-- ---------------------------------------------------------------------
ALTER TABLE public.campaign_analytics DROP COLUMN IF EXISTS property_id;
ALTER TABLE public.social_posts       DROP COLUMN IF EXISTS property_id;
ALTER TABLE public.testimonials       DROP COLUMN IF EXISTS property_id;

-- visitor_sessions tracked which property listings were viewed
ALTER TABLE public.visitor_sessions DROP COLUMN IF EXISTS properties_viewed;
ALTER TABLE public.visitor_sessions
  ADD COLUMN IF NOT EXISTS pages_viewed JSONB NOT NULL DEFAULT '[]'::jsonb;

-- ---------------------------------------------------------------------
-- 3. Re-shape leads: valuation/property fields -> vehicle fields
-- ---------------------------------------------------------------------
DROP INDEX IF EXISTS public.idx_leads_property;

ALTER TABLE public.leads DROP COLUMN IF EXISTS property_id;
ALTER TABLE public.leads DROP COLUMN IF EXISTS valuation_property_type;
ALTER TABLE public.leads DROP COLUMN IF EXISTS valuation_bedrooms;

-- The address a tracker gets installed at (we install at the customer's door)
ALTER TABLE public.leads RENAME COLUMN valuation_address  TO installation_address;
ALTER TABLE public.leads RENAME COLUMN valuation_postcode TO installation_postcode;

-- Vehicle detail captured by the /get-quote wizard
CREATE TYPE public.vehicle_type AS ENUM (
  'supercar',
  'luxury-suv',
  'motorhome',
  'caravan',
  'motorcycle',
  'classic-car',
  'other'
);

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS vehicle_type            public.vehicle_type,
  ADD COLUMN IF NOT EXISTS vehicle_make            TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_model           TEXT,
  ADD COLUMN IF NOT EXISTS vehicle_year            INTEGER,
  ADD COLUMN IF NOT EXISTS vehicle_value           INTEGER,
  ADD COLUMN IF NOT EXISTS keyless_entry           TEXT,
  ADD COLUMN IF NOT EXISTS overnight_storage       TEXT,
  ADD COLUMN IF NOT EXISTS existing_tracker        TEXT,
  ADD COLUMN IF NOT EXISTS preferred_contact_time  TEXT;

CREATE INDEX IF NOT EXISTS idx_leads_vehicle_type ON public.leads(vehicle_type);

-- ---------------------------------------------------------------------
-- 4. Re-shape the lead_type enum ('valuation'/'viewing' are estate terms)
-- ---------------------------------------------------------------------
ALTER TYPE public.lead_type RENAME TO lead_type_old;

CREATE TYPE public.lead_type AS ENUM ('enquiry', 'quote', 'demo', 'general');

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
  ALTER COLUMN lead_type SET DEFAULT 'enquiry';

DROP TYPE public.lead_type_old;

-- ---------------------------------------------------------------------
-- 5. Drop the now-unused estate enums
-- ---------------------------------------------------------------------
DROP TYPE IF EXISTS public.property_type   CASCADE;
DROP TYPE IF EXISTS public.property_status CASCADE;
DROP TYPE IF EXISTS public.listing_type    CASCADE;
DROP TYPE IF EXISTS public.tenure_type     CASCADE;
DROP TYPE IF EXISTS public.epc_rating      CASCADE;

-- ---------------------------------------------------------------------
-- 6. Storage buckets from the estate site
-- ---------------------------------------------------------------------
-- Only 'team-photos' is still used by the app (admin > Team Members).
DROP POLICY IF EXISTS "Showcase media is publicly accessible"    ON storage.objects;
DROP POLICY IF EXISTS "Staff can upload showcase media"          ON storage.objects;
DROP POLICY IF EXISTS "Staff can update showcase media"          ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete showcase media"          ON storage.objects;
DROP POLICY IF EXISTS "Development images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Staff can upload development images"      ON storage.objects;
DROP POLICY IF EXISTS "Staff can update development images"      ON storage.objects;
DROP POLICY IF EXISTS "Staff can delete development images"      ON storage.objects;

DELETE FROM storage.objects WHERE bucket_id IN ('development-images', 'showcase-media');
DELETE FROM storage.buckets WHERE id IN ('development-images', 'showcase-media');
