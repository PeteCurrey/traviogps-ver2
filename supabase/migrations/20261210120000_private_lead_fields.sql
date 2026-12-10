-- Private vehicle lead fields.
--
-- The homepage and the quote form now lead with private owners: supercars,
-- prestige SUVs, motorhomes, motorcycles. The form asks what the vehicle is,
-- roughly what it is worth, whether it has keyless entry, where it sleeps and
-- whether a tracker is already fitted. Those five answers are what decide
-- which Thatcham level an insurer will want, so they are the ones worth
-- filtering and reporting on.
--
-- Until this runs, every one of them goes into leads.message as a readable
-- summary. Nothing is lost today; it simply cannot be queried. After this
-- runs, src/lib/leads.ts writes them to these columns automatically, with no
-- code change needed: it tries the typed columns first and only falls back to
-- the summary when the database rejects them.
--
-- Partly a restoration. The original staged purge migration added
-- keyless_entry, overnight_storage and existing_tracker alongside a
-- vehicle_type enum of supercar | luxury-suv | motorhome | caravan |
-- motorcycle | classic-car. That migration was rewritten for the fleet
-- pivot and those columns went with it. They come back here, but as text
-- rather than an enum, because the form offers banded labels that marketing
-- will reword ("Supercar or prestige car", "£50,000 to £100,000"). An enum
-- would turn every copy change into a migration, and these values are
-- descriptive rather than referential.
--
-- Additive and non-destructive: no column is dropped or altered, so applying
-- it cannot lose existing leads.

ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS vehicle_category       text,
  ADD COLUMN IF NOT EXISTS vehicle_value_band     text,
  ADD COLUMN IF NOT EXISTS keyless_entry          text,
  ADD COLUMN IF NOT EXISTS overnight_storage      text,
  ADD COLUMN IF NOT EXISTS existing_tracker       text,
  ADD COLUMN IF NOT EXISTS vehicle_postcode       text,
  ADD COLUMN IF NOT EXISTS preferred_contact_time text;

COMMENT ON COLUMN public.leads.vehicle_category
  IS 'What the owner drives, as the quote form words it, e.g. "Supercar or prestige car". Text rather than an enum because these are marketing labels.';
COMMENT ON COLUMN public.leads.vehicle_value_band
  IS 'Banded, e.g. "£50,000 to £100,000". Banded rather than numeric because the form asks for a range, and because an exact value on a theft-protection enquiry is data we have no need to hold.';
COMMENT ON COLUMN public.leads.keyless_entry
  IS 'Yes | No | Not sure. With value band, this is what pushes a vehicle from Thatcham S7 to S5.';
COMMENT ON COLUMN public.leads.overnight_storage
  IS 'Where the vehicle sleeps, e.g. "Locked garage". Affects both the risk and what the install involves.';
COMMENT ON COLUMN public.leads.vehicle_postcode
  IS 'Postcode where the vehicle is kept, for routing an installing engineer. Not a full address: the form does not ask for one and nothing here needs it.';
COMMENT ON COLUMN public.leads.preferred_contact_time
  IS 'Morning | Afternoon | Any time. Shared by the private and fleet forms, which is why it sits here rather than in the fleet migration.';

-- The admin list segments private enquiries from fleet ones by source, then
-- orders by date. Mirrors leads_source_created_idx from the fleet migration.
CREATE INDEX IF NOT EXISTS leads_vehicle_category_idx
  ON public.leads (vehicle_category)
  WHERE vehicle_category IS NOT NULL;
