-- Fleet lead fields.
--
-- The leads table was shaped for the consumer product: vehicle_make,
-- vehicle_value, keyless_entry, overnight_storage. A fleet enquiry needs
-- company, fleet size, industry and which products the business wants.
--
-- Until this runs, the quote form writes those details into leads.message
-- as a readable summary, so nothing is lost. After it runs, the form can be
-- switched to the typed columns and the admin list can filter on them.
--
-- Additive and non-destructive: no column is dropped or altered, so applying
-- it cannot lose existing leads.

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS company_name         text,
  ADD COLUMN IF NOT EXISTS fleet_size           text,
  ADD COLUMN IF NOT EXISTS industry             text,
  ADD COLUMN IF NOT EXISTS fleet_vehicle_types  text[],
  ADD COLUMN IF NOT EXISTS products_interested  text[],
  ADD COLUMN IF NOT EXISTS current_provider     text;

COMMENT ON COLUMN public.leads.company_name
  IS 'Business name from the fleet quote form.';
COMMENT ON COLUMN public.leads.fleet_size
  IS 'Banded vehicle count, e.g. "6 to 20". Banded rather than numeric because the form asks for a range.';
COMMENT ON COLUMN public.leads.fleet_vehicle_types
  IS 'Vans, HGVs, Cars, Plant & equipment, Trailers. Multi-select, so an array rather than the consumer vehicle_type enum.';

-- Lets the admin leads list filter fleet enquiries without a full scan.
CREATE INDEX IF NOT EXISTS leads_source_created_idx
  ON public.leads (source, created_at DESC);
