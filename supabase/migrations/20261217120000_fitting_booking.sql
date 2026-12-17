-- ============================================================================
-- Installation booking: real engineer capacity, bookable at checkout.
--
-- WHAT THIS REPLACES
--
-- Until now the checkout asked for "preferred fitting days or times" as a free
-- text box and somebody read it later. This gives the customer a date they can
-- actually hold, and gives the office a capacity figure it can plan against.
--
-- HOW AVAILABILITY IS WORKED OUT
--
--   capacity for (area, date, window)
--     = override for that exact date, if one exists
--     = otherwise the weekly rule for that weekday
--     = zero if neither exists
--   minus bookings already held
--   and nothing at all on a blackout date
--
-- Weekly rules cover the ordinary week. Overrides cover a specific date, both
-- to add capacity and to cut it. Blackouts close a date outright.
--
-- WHY A FUNCTION RATHER THAN A VIEW
--
-- The storefront has to know how many slots are free, which means counting
-- bookings. Bookings carry customer names, addresses and vehicles, so the
-- table is staff-only and must stay that way. `fitting_availability` is
-- SECURITY DEFINER: it returns counts and never rows, so an anonymous visitor
-- can see that Thursday afternoon has two slots left without being able to see
-- who holds the other ones.
--
-- WHY BOOKING GOES THROUGH A FUNCTION TOO
--
-- Two people checking out at once would otherwise both be told a slot is free
-- and both take it. `book_fitting_slot` locks the slot, re-checks capacity
-- inside the lock, and refuses rather than overbooking.
--
-- INSURANCE-APPROVED WORK CANNOT BE SELF-FITTED
--
-- Not enforced here, because it is a catalogue rule rather than a schema one,
-- but recorded so the next person knows it is deliberate: a Thatcham S5 or S7
-- installation has to be certified by a Thatcham-recognised engineer for an
-- insurer to accept it. The storefront must not offer self-fit on those
-- products, whatever `fitting_type` says. See src/lib/store/fitting.ts.
-- ============================================================================

-- ---------------------------------------------------------------- areas
CREATE TABLE IF NOT EXISTS public.fitting_areas (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug               TEXT NOT NULL UNIQUE,
  name               TEXT NOT NULL,
  -- Outward code prefixes this area covers, e.g. {'SW','SE','KT','TW'}.
  -- Matched against the start of the customer's outward code, longest first,
  -- so 'SW1' can be carved out of 'SW' if it ever needs to be.
  postcode_prefixes  TEXT[] NOT NULL DEFAULT '{}',
  -- Earliest a booking may be taken, counted in days from today.
  lead_time_days     INTEGER NOT NULL DEFAULT 2 CHECK (lead_time_days >= 0),
  -- How far ahead the calendar opens.
  booking_horizon_days INTEGER NOT NULL DEFAULT 60 CHECK (booking_horizon_days > 0),
  notes              TEXT,
  is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.fitting_areas IS
  'Geographic areas the mobile fitting team covers, by outward postcode prefix.';
COMMENT ON COLUMN public.fitting_areas.lead_time_days IS
  'Earliest bookable date, in days from today. Protects the engineers'' diary.';

-- ------------------------------------------------------- weekly capacity
CREATE TABLE IF NOT EXISTS public.fitting_capacity_rules (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area_id     UUID NOT NULL REFERENCES public.fitting_areas(id) ON DELETE CASCADE,
  -- 0 = Sunday, matching PostgreSQL's EXTRACT(DOW).
  weekday     SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  window_code TEXT NOT NULL CHECK (window_code IN ('am', 'pm')),
  slots       INTEGER NOT NULL DEFAULT 0 CHECK (slots >= 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (area_id, weekday, window_code)
);

COMMENT ON TABLE public.fitting_capacity_rules IS
  'The ordinary week: how many fittings each area can take per weekday and window.';

-- ---------------------------------------------------- per-date overrides
CREATE TABLE IF NOT EXISTS public.fitting_capacity_overrides (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area_id     UUID NOT NULL REFERENCES public.fitting_areas(id) ON DELETE CASCADE,
  on_date     DATE NOT NULL,
  window_code TEXT NOT NULL CHECK (window_code IN ('am', 'pm')),
  slots       INTEGER NOT NULL CHECK (slots >= 0),
  reason      TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (area_id, on_date, window_code)
);

COMMENT ON TABLE public.fitting_capacity_overrides IS
  'Capacity for one specific date and window, winning over the weekly rule. Use for extra Saturdays and for short-staffed days alike.';

-- ------------------------------------------------------------ blackouts
CREATE TABLE IF NOT EXISTS public.fitting_blackouts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- NULL means every area: bank holidays, shutdown weeks.
  area_id    UUID REFERENCES public.fitting_areas(id) ON DELETE CASCADE,
  on_date    DATE NOT NULL,
  reason     TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS fitting_blackouts_area_date_idx
  ON public.fitting_blackouts (COALESCE(area_id, '00000000-0000-0000-0000-000000000000'::uuid), on_date);

COMMENT ON TABLE public.fitting_blackouts IS
  'Dates on which no fitting happens. A NULL area_id closes the date everywhere.';

-- ------------------------------------------------------------- bookings
CREATE TABLE IF NOT EXISTS public.fitting_bookings (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  area_id       UUID NOT NULL REFERENCES public.fitting_areas(id) ON DELETE RESTRICT,
  order_id      UUID REFERENCES public.store_orders(id) ON DELETE SET NULL,
  on_date       DATE NOT NULL,
  window_code   TEXT NOT NULL CHECK (window_code IN ('am', 'pm')),
  status        TEXT NOT NULL DEFAULT 'held'
                CHECK (status IN ('held', 'confirmed', 'completed', 'cancelled', 'no_access')),

  -- Snapshot of who and where, so the engineer's list stands up even if the
  -- order is later edited.
  customer_name TEXT,
  phone         TEXT,
  email         TEXT,
  address       JSONB NOT NULL DEFAULT '{}'::jsonb,
  postcode      TEXT,
  vehicle       JSONB NOT NULL DEFAULT '{}'::jsonb,
  products      TEXT,
  notes         TEXT,

  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Cancelled bookings must not hold a slot, so they are excluded from the count.
CREATE INDEX IF NOT EXISTS fitting_bookings_slot_idx
  ON public.fitting_bookings (area_id, on_date, window_code)
  WHERE status <> 'cancelled';

CREATE INDEX IF NOT EXISTS fitting_bookings_date_idx
  ON public.fitting_bookings (on_date);

COMMENT ON TABLE public.fitting_bookings IS
  'A held installation slot. Staff only: carries customer name, address and vehicle.';

-- --------------------------------------------- orders carry their booking
ALTER TABLE public.store_orders
  ADD COLUMN IF NOT EXISTS fitting_area_id    UUID REFERENCES public.fitting_areas(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS fitting_date       DATE,
  ADD COLUMN IF NOT EXISTS fitting_window     TEXT,
  ADD COLUMN IF NOT EXISTS fitting_booking_id UUID REFERENCES public.fitting_bookings(id) ON DELETE SET NULL;

COMMENT ON COLUMN public.store_orders.fitting_window IS
  'am or pm. Left free text rather than constrained, so a future all-day or evening window needs no migration.';

-- ------------------------------------------------------------ updated_at
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'fitting_areas', 'fitting_capacity_rules',
    'fitting_capacity_overrides', 'fitting_bookings'
  ] LOOP
    EXECUTE format(
      'DROP TRIGGER IF EXISTS trg_%s_touch ON public.%I', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%s_touch BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.store_touch_updated_at()', t, t);
  END LOOP;
END $$;

-- ================================================================ security
ALTER TABLE public.fitting_areas              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitting_capacity_rules     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitting_capacity_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitting_blackouts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fitting_bookings           ENABLE ROW LEVEL SECURITY;

-- Coverage and capacity hold no personal data, and the checkout needs them to
-- tell a visitor whether we come to their postcode at all.
DROP POLICY IF EXISTS "Active areas are public" ON public.fitting_areas;
CREATE POLICY "Active areas are public" ON public.fitting_areas
  FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Blackouts are public" ON public.fitting_blackouts;
CREATE POLICY "Blackouts are public" ON public.fitting_blackouts
  FOR SELECT USING (TRUE);

-- Bookings are not public, and there is deliberately no customer read policy:
-- a customer sees their slot on their own order, which they already read
-- through store_orders.
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'fitting_areas', 'fitting_capacity_rules',
    'fitting_capacity_overrides', 'fitting_blackouts', 'fitting_bookings'
  ] LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Staff manage %s" ON public.%I', t, t);
    EXECUTE format(
      'CREATE POLICY "Staff manage %s" ON public.%I
         FOR ALL USING (public.is_staff(auth.uid()))
         WITH CHECK (public.is_staff(auth.uid()))', t, t);
  END LOOP;
END $$;

-- ============================================================= availability
CREATE OR REPLACE FUNCTION public.fitting_availability(
  p_area_id UUID,
  p_from    DATE,
  p_to      DATE
)
RETURNS TABLE (
  on_date     DATE,
  window_code TEXT,
  slots_total INTEGER,
  slots_free  INTEGER
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH days AS (
    SELECT d::date AS on_date
    FROM generate_series(p_from, p_to, interval '1 day') AS d
  ),
  windows AS (SELECT unnest(ARRAY['am', 'pm']) AS window_code),
  grid AS (
    SELECT days.on_date, windows.window_code
    FROM days CROSS JOIN windows
    WHERE NOT EXISTS (
      SELECT 1 FROM fitting_blackouts b
      WHERE b.on_date = days.on_date
        AND (b.area_id IS NULL OR b.area_id = p_area_id)
    )
  ),
  sized AS (
    SELECT
      grid.on_date,
      grid.window_code,
      COALESCE(
        ovr.slots,
        rule.slots,
        0
      ) AS slots_total
    FROM grid
    LEFT JOIN fitting_capacity_overrides ovr
      ON ovr.area_id = p_area_id
     AND ovr.on_date = grid.on_date
     AND ovr.window_code = grid.window_code
    LEFT JOIN fitting_capacity_rules rule
      ON rule.area_id = p_area_id
     AND rule.weekday = EXTRACT(DOW FROM grid.on_date)::smallint
     AND rule.window_code = grid.window_code
  )
  SELECT
    sized.on_date,
    sized.window_code,
    sized.slots_total,
    GREATEST(
      sized.slots_total - (
        SELECT COUNT(*)::int
        FROM fitting_bookings fb
        WHERE fb.area_id = p_area_id
          AND fb.on_date = sized.on_date
          AND fb.window_code = sized.window_code
          AND fb.status <> 'cancelled'
      ),
      0
    ) AS slots_free
  FROM sized
  WHERE sized.slots_total > 0
  ORDER BY sized.on_date, sized.window_code;
$$;

COMMENT ON FUNCTION public.fitting_availability IS
  'Free slots per date and window for one area. SECURITY DEFINER so the public storefront can count bookings without reading them.';

REVOKE ALL ON FUNCTION public.fitting_availability(UUID, DATE, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fitting_availability(UUID, DATE, DATE) TO anon, authenticated;

-- ================================================================= booking
CREATE OR REPLACE FUNCTION public.book_fitting_slot(
  p_area_id       UUID,
  p_date          DATE,
  p_window        TEXT,
  p_customer_name TEXT,
  p_phone         TEXT,
  p_email         TEXT,
  p_address       JSONB,
  p_postcode      TEXT,
  p_vehicle       JSONB,
  p_products      TEXT,
  p_notes         TEXT,
  p_order_id      UUID DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_free      INTEGER;
  v_lead      INTEGER;
  v_horizon   INTEGER;
  v_booking   UUID;
BEGIN
  IF p_window NOT IN ('am', 'pm') THEN
    RAISE EXCEPTION 'Unknown fitting window %', p_window
      USING ERRCODE = 'check_violation';
  END IF;

  SELECT lead_time_days, booking_horizon_days
    INTO v_lead, v_horizon
  FROM fitting_areas
  WHERE id = p_area_id AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'We do not cover that area'
      USING ERRCODE = 'no_data_found';
  END IF;

  IF p_date < CURRENT_DATE + v_lead THEN
    RAISE EXCEPTION 'That date is inside our lead time'
      USING ERRCODE = 'check_violation';
  END IF;

  IF p_date > CURRENT_DATE + v_horizon THEN
    RAISE EXCEPTION 'That date is further ahead than we book'
      USING ERRCODE = 'check_violation';
  END IF;

  -- Serialise everyone trying for this slot. Two checkouts at once would
  -- otherwise both read a free slot and both take it.
  PERFORM pg_advisory_xact_lock(
    hashtext(p_area_id::text || p_date::text || p_window)
  );

  SELECT slots_free INTO v_free
  FROM fitting_availability(p_area_id, p_date, p_date)
  WHERE window_code = p_window;

  IF v_free IS NULL OR v_free < 1 THEN
    RAISE EXCEPTION 'That slot has just been taken'
      USING ERRCODE = 'unique_violation';
  END IF;

  INSERT INTO fitting_bookings (
    area_id, order_id, on_date, window_code, status,
    customer_name, phone, email, address, postcode, vehicle, products, notes
  ) VALUES (
    p_area_id, p_order_id, p_date, p_window, 'held',
    p_customer_name, p_phone, p_email,
    COALESCE(p_address, '{}'::jsonb), p_postcode,
    COALESCE(p_vehicle, '{}'::jsonb), p_products, p_notes
  )
  RETURNING id INTO v_booking;

  RETURN v_booking;
END $$;

COMMENT ON FUNCTION public.book_fitting_slot IS
  'Takes a slot if one is genuinely free, under an advisory lock, and returns the booking id. Raises rather than overbooking.';

REVOKE ALL ON FUNCTION public.book_fitting_slot(UUID, DATE, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, JSONB, TEXT, TEXT, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.book_fitting_slot(UUID, DATE, TEXT, TEXT, TEXT, TEXT, JSONB, TEXT, JSONB, TEXT, TEXT, UUID) TO anon, authenticated;

-- ======================================================== starting coverage
-- Mainland areas with a plain weekly pattern, so the calendar works the day
-- the migration lands. Capacity figures are a starting point for the office to
-- change in the admin, not a claim about how many engineers exist.
INSERT INTO public.fitting_areas (slug, name, postcode_prefixes, lead_time_days, notes)
VALUES
  ('london-south-east', 'London & South East',
   ARRAY['E','EC','N','NW','SE','SW','W','WC','BR','CR','DA','EN','HA','IG','KT','RM','SM','TW','UB','WD','GU','RH','ME','CT','TN','BN','PO','SO','RG','SL','OX','MK','AL','HP','LU','SG','CM','CO','IP','NR','CB','SS','PE'],
   2, 'Our busiest region. Two engineers most days.'),
  ('midlands', 'Midlands',
   ARRAY['B','CV','DY','WS','WV','LE','NN','DE','NG','ST','TF','WR','HR','GL','SY','LN'],
   3, NULL),
  ('north', 'North of England',
   ARRAY['M','OL','BL','BB','PR','FY','L','CH','WA','SK','S','DN','HU','YO','LS','WF','HD','HX','BD','HG','DL','TS','NE','SR','DH','CA','LA'],
   3, NULL),
  ('south-west', 'South West',
   ARRAY['BS','BA','SN','SP','DT','BH','TA','EX','PL','TQ','TR'],
   4, 'Cornwall and west Devon can need a longer lead time.'),
  ('wales', 'Wales',
   ARRAY['CF','NP','SA','LD','LL','SY'],
   4, NULL),
  ('scotland-central', 'Central Scotland',
   ARRAY['G','EH','ML','PA','KY','FK','DD','KA','DG','TD'],
   5, 'Highlands and islands are quoted individually.')
ON CONFLICT (slug) DO NOTHING;

-- Monday to Friday, two in the morning and two in the afternoon, plus Saturday
-- mornings in London.
INSERT INTO public.fitting_capacity_rules (area_id, weekday, window_code, slots)
SELECT a.id, d.weekday, w.window_code,
       CASE WHEN d.weekday = 6 THEN 1 ELSE 2 END
FROM public.fitting_areas a
CROSS JOIN (SELECT generate_series(1, 5) AS weekday) d
CROSS JOIN (SELECT unnest(ARRAY['am','pm']) AS window_code) w
ON CONFLICT (area_id, weekday, window_code) DO NOTHING;

INSERT INTO public.fitting_capacity_rules (area_id, weekday, window_code, slots)
SELECT a.id, 6, 'am', 1
FROM public.fitting_areas a
WHERE a.slug = 'london-south-east'
ON CONFLICT (area_id, weekday, window_code) DO NOTHING;
