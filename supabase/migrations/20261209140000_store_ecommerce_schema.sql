-- =====================================================================
-- Travio Store — e-commerce schema
-- =====================================================================
-- Catalogue, inventory, orders, discounts and reviews for the Travio
-- hardware store (/store) and its admin dashboard (/admin/store).
--
-- Conventions
--   * All money is stored in integer pence (GBP). Displayed prices are
--     VAT-inclusive; `vat_pence` on an order records the VAT component.
--   * Public reads go through RLS (active rows only). All writes are
--     staff-only, except order placement which goes through the
--     `store_place_order` SECURITY DEFINER function so that prices and
--     stock are validated on the server, never trusted from the client.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Categories (two levels: department -> sub-category)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_categories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id       UUID REFERENCES public.store_categories(id) ON DELETE CASCADE,
  slug            TEXT NOT NULL UNIQUE,
  name            TEXT NOT NULL,
  headline        TEXT,
  description     TEXT,
  image_url       TEXT,
  icon            TEXT,
  display_order   INTEGER NOT NULL DEFAULT 0,
  is_active       BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured     BOOLEAN NOT NULL DEFAULT FALSE,
  seo_title       TEXT,
  seo_description TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_categories_parent ON public.store_categories(parent_id);
CREATE INDEX IF NOT EXISTS idx_store_categories_active ON public.store_categories(is_active, display_order);

-- ---------------------------------------------------------------------
-- Products
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_products (
  id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug                    TEXT NOT NULL UNIQUE,
  name                    TEXT NOT NULL,
  subtitle                TEXT,
  brand                   TEXT DEFAULT 'Travio',
  sku                     TEXT,
  category_id             UUID REFERENCES public.store_categories(id) ON DELETE SET NULL,

  short_description       TEXT,
  description             TEXT,
  features                JSONB NOT NULL DEFAULT '[]'::jsonb,
  specs                   JSONB NOT NULL DEFAULT '[]'::jsonb,
  in_the_box              JSONB NOT NULL DEFAULT '[]'::jsonb,

  price_pence             INTEGER NOT NULL DEFAULT 0 CHECK (price_pence >= 0),
  compare_at_price_pence  INTEGER CHECK (compare_at_price_pence IS NULL OR compare_at_price_pence >= 0),
  cost_pence              INTEGER CHECK (cost_pence IS NULL OR cost_pence >= 0),

  subscription_required   BOOLEAN NOT NULL DEFAULT FALSE,
  subscription_price_pence INTEGER,
  subscription_interval   TEXT DEFAULT 'year' CHECK (subscription_interval IN ('month','year')),

  installation_required   BOOLEAN NOT NULL DEFAULT FALSE,
  installation_price_pence INTEGER,

  -- Facets used by storefront filtering
  thatcham_category       TEXT,          -- 'S5' | 'S7' | 'Not certified'
  fitting_type            TEXT,          -- 'professional' | 'self-fit' | 'plug-and-play'
  vehicle_types           TEXT[] NOT NULL DEFAULT '{}',
  connectivity            TEXT[] NOT NULL DEFAULT '{}',
  tags                    TEXT[] NOT NULL DEFAULT '{}',
  badge                   TEXT,

  -- Inventory
  track_inventory         BOOLEAN NOT NULL DEFAULT TRUE,
  stock_quantity          INTEGER NOT NULL DEFAULT 0,
  low_stock_threshold     INTEGER NOT NULL DEFAULT 5,
  allow_backorder         BOOLEAN NOT NULL DEFAULT FALSE,
  weight_grams            INTEGER,

  rating                  NUMERIC(2,1),
  review_count            INTEGER NOT NULL DEFAULT 0,

  is_active               BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured             BOOLEAN NOT NULL DEFAULT FALSE,
  is_new                  BOOLEAN NOT NULL DEFAULT FALSE,
  display_order           INTEGER NOT NULL DEFAULT 0,

  seo_title               TEXT,
  seo_description         TEXT,
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_products_category ON public.store_products(category_id);
CREATE INDEX IF NOT EXISTS idx_store_products_active   ON public.store_products(is_active, display_order);
CREATE INDEX IF NOT EXISTS idx_store_products_featured ON public.store_products(is_featured) WHERE is_featured;
CREATE INDEX IF NOT EXISTS idx_store_products_tags     ON public.store_products USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_store_products_vehicles ON public.store_products USING GIN(vehicle_types);

-- Full-text search across name/subtitle/description/brand/tags.
--
-- The expression cannot be written inline. Postgres requires every
-- function in an index expression to be IMMUTABLE, and array_to_string
-- is only STABLE:
--
--   ERROR: functions in index expression must be marked IMMUTABLE
--
-- It is marked conservatively, because in general an array's text
-- output can depend on type output functions. For a text[] joined on a
-- constant delimiter the result is in fact fixed, so the standard
-- remedy is to state that in a wrapper and index the wrapper. Keeping
-- it as a named function also means the storefront's search and this
-- index can never drift apart, which an inline copy invites.
CREATE OR REPLACE FUNCTION public.store_product_search_vector(
  p_name              TEXT,
  p_subtitle          TEXT,
  p_short_description TEXT,
  p_brand             TEXT,
  p_tags              TEXT[]
) RETURNS tsvector
LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT to_tsvector('english',
    coalesce(p_name,'')              || ' ' ||
    coalesce(p_subtitle,'')          || ' ' ||
    coalesce(p_short_description,'') || ' ' ||
    coalesce(p_brand,'')             || ' ' ||
    coalesce(array_to_string(p_tags,' '),''));
$$;

CREATE INDEX IF NOT EXISTS idx_store_products_search ON public.store_products
  USING GIN (public.store_product_search_vector(
    name, subtitle, short_description, brand, tags));

-- ---------------------------------------------------------------------
-- Product images
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_product_images (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID NOT NULL REFERENCES public.store_products(id) ON DELETE CASCADE,
  url           TEXT NOT NULL,
  alt           TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_primary    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_product_images_product ON public.store_product_images(product_id, display_order);

-- ---------------------------------------------------------------------
-- Variants (e.g. 1-year / 3-year monitoring, hardwired vs plug-in)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_product_variants (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id             UUID NOT NULL REFERENCES public.store_products(id) ON DELETE CASCADE,
  name                   TEXT NOT NULL,
  option_label           TEXT,
  sku                    TEXT,
  price_pence            INTEGER NOT NULL DEFAULT 0 CHECK (price_pence >= 0),
  compare_at_price_pence INTEGER,
  stock_quantity         INTEGER NOT NULL DEFAULT 0,
  track_inventory        BOOLEAN NOT NULL DEFAULT TRUE,
  display_order          INTEGER NOT NULL DEFAULT 0,
  is_active              BOOLEAN NOT NULL DEFAULT TRUE,
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_variants_product ON public.store_product_variants(product_id, display_order);

-- ---------------------------------------------------------------------
-- Discount codes
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_discount_codes (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code               TEXT NOT NULL UNIQUE,
  description        TEXT,
  kind               TEXT NOT NULL DEFAULT 'percent' CHECK (kind IN ('percent','fixed','free_shipping')),
  value              INTEGER NOT NULL DEFAULT 0,   -- percent (0-100) or pence
  min_subtotal_pence INTEGER NOT NULL DEFAULT 0,
  usage_limit        INTEGER,
  times_used         INTEGER NOT NULL DEFAULT 0,
  starts_at          TIMESTAMPTZ,
  ends_at            TIMESTAMPTZ,
  is_active          BOOLEAN NOT NULL DEFAULT TRUE,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- Orders
-- ---------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.store_order_number_seq START WITH 1041 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS public.store_orders (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number         TEXT NOT NULL UNIQUE,
  user_id              UUID REFERENCES auth.users(id) ON DELETE SET NULL,

  status               TEXT NOT NULL DEFAULT 'pending'
                       CHECK (status IN ('pending','confirmed','processing','awaiting_fitting','shipped','completed','cancelled','refunded')),
  payment_status       TEXT NOT NULL DEFAULT 'unpaid'
                       CHECK (payment_status IN ('unpaid','authorised','paid','partially_refunded','refunded','failed')),
  payment_method       TEXT,
  payment_reference    TEXT,

  customer_name        TEXT NOT NULL,
  email                TEXT NOT NULL,
  phone                TEXT,
  billing_address      JSONB NOT NULL DEFAULT '{}'::jsonb,
  shipping_address     JSONB NOT NULL DEFAULT '{}'::jsonb,
  vehicle_details      JSONB NOT NULL DEFAULT '{}'::jsonb,

  fulfilment_method    TEXT NOT NULL DEFAULT 'delivery'
                       CHECK (fulfilment_method IN ('delivery','mobile_fitting','workshop_fitting')),
  fitting_preference   TEXT,

  items_subtotal_pence INTEGER NOT NULL DEFAULT 0,
  shipping_pence       INTEGER NOT NULL DEFAULT 0,
  discount_pence       INTEGER NOT NULL DEFAULT 0,
  total_pence          INTEGER NOT NULL DEFAULT 0,
  vat_pence            INTEGER NOT NULL DEFAULT 0,
  currency             TEXT NOT NULL DEFAULT 'GBP',
  discount_code        TEXT,

  customer_note        TEXT,
  internal_note        TEXT,
  tracking_number      TEXT,
  carrier              TEXT,

  placed_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at              TIMESTAMPTZ,
  shipped_at           TIMESTAMPTZ,
  completed_at         TIMESTAMPTZ,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_orders_status ON public.store_orders(status, placed_at DESC);
CREATE INDEX IF NOT EXISTS idx_store_orders_email  ON public.store_orders(lower(email));
CREATE INDEX IF NOT EXISTS idx_store_orders_placed ON public.store_orders(placed_at DESC);

CREATE TABLE IF NOT EXISTS public.store_order_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id         UUID NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  product_id       UUID REFERENCES public.store_products(id) ON DELETE SET NULL,
  variant_id       UUID REFERENCES public.store_product_variants(id) ON DELETE SET NULL,
  name             TEXT NOT NULL,
  variant_name     TEXT,
  sku              TEXT,
  image_url        TEXT,
  unit_price_pence INTEGER NOT NULL DEFAULT 0,
  quantity         INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  line_total_pence INTEGER NOT NULL DEFAULT 0,
  meta             JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_order_items_order ON public.store_order_items(order_id);

-- ---------------------------------------------------------------------
-- Inventory movements (audit trail for every stock change)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_inventory_movements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID REFERENCES public.store_products(id) ON DELETE CASCADE,
  variant_id  UUID REFERENCES public.store_product_variants(id) ON DELETE CASCADE,
  delta       INTEGER NOT NULL,
  reason      TEXT NOT NULL DEFAULT 'manual'
              CHECK (reason IN ('manual','order','restock','return','damaged','correction','cancellation')),
  order_id    UUID REFERENCES public.store_orders(id) ON DELETE SET NULL,
  note        TEXT,
  created_by  UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_movements_product ON public.store_inventory_movements(product_id, created_at DESC);

-- ---------------------------------------------------------------------
-- Reviews
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_reviews (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id     UUID NOT NULL REFERENCES public.store_products(id) ON DELETE CASCADE,
  author_name    TEXT NOT NULL,
  author_vehicle TEXT,
  rating         INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  title          TEXT,
  body           TEXT,
  is_verified    BOOLEAN NOT NULL DEFAULT FALSE,
  is_published   BOOLEAN NOT NULL DEFAULT FALSE,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_store_reviews_product ON public.store_reviews(product_id, created_at DESC);

-- ---------------------------------------------------------------------
-- Store settings (single row)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.store_settings (
  id                            BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (id),
  currency                      TEXT NOT NULL DEFAULT 'GBP',
  vat_rate                      NUMERIC(4,3) NOT NULL DEFAULT 0.200,
  standard_shipping_pence       INTEGER NOT NULL DEFAULT 495,
  express_shipping_pence        INTEGER NOT NULL DEFAULT 995,
  free_shipping_threshold_pence INTEGER NOT NULL DEFAULT 15000,
  announcement                  TEXT DEFAULT 'Free next-day delivery on orders over £150 · Thatcham-approved fitting nationwide',
  is_checkout_enabled           BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at                    TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO public.store_settings (id) VALUES (TRUE) ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.store_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['store_categories','store_products','store_product_variants',
                           'store_discount_codes','store_orders','store_settings']
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%s_touch ON public.%I', t, t);
    EXECUTE format(
      'CREATE TRIGGER trg_%s_touch BEFORE UPDATE ON public.%I
       FOR EACH ROW EXECUTE FUNCTION public.store_touch_updated_at()', t, t);
  END LOOP;
END $$;

-- =====================================================================
-- Row level security
-- =====================================================================
ALTER TABLE public.store_categories          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_products            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_product_images      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_product_variants    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_discount_codes      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_orders              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_order_items         ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_reviews             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.store_settings            ENABLE ROW LEVEL SECURITY;

-- Public catalogue reads -----------------------------------------------
DROP POLICY IF EXISTS "Active categories are public" ON public.store_categories;
CREATE POLICY "Active categories are public" ON public.store_categories
  FOR SELECT USING (is_active);

DROP POLICY IF EXISTS "Active products are public" ON public.store_products;
CREATE POLICY "Active products are public" ON public.store_products
  FOR SELECT USING (is_active);

DROP POLICY IF EXISTS "Product images are public" ON public.store_product_images;
CREATE POLICY "Product images are public" ON public.store_product_images
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.store_products p WHERE p.id = product_id AND p.is_active)
  );

DROP POLICY IF EXISTS "Active variants are public" ON public.store_product_variants;
CREATE POLICY "Active variants are public" ON public.store_product_variants
  FOR SELECT USING (
    is_active AND EXISTS (SELECT 1 FROM public.store_products p WHERE p.id = product_id AND p.is_active)
  );

DROP POLICY IF EXISTS "Published reviews are public" ON public.store_reviews;
CREATE POLICY "Published reviews are public" ON public.store_reviews
  FOR SELECT USING (is_published);

DROP POLICY IF EXISTS "Store settings are public" ON public.store_settings;
CREATE POLICY "Store settings are public" ON public.store_settings
  FOR SELECT USING (TRUE);

-- Staff manage everything ---------------------------------------------
DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['store_categories','store_products','store_product_images',
                           'store_product_variants','store_discount_codes','store_orders',
                           'store_order_items','store_inventory_movements','store_reviews',
                           'store_settings']
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Staff manage %s" ON public.%I', t, t);
    EXECUTE format(
      'CREATE POLICY "Staff manage %s" ON public.%I
         FOR ALL USING (public.is_staff(auth.uid())) WITH CHECK (public.is_staff(auth.uid()))', t, t);
  END LOOP;
END $$;

-- Customers may read their own orders when signed in -------------------
DROP POLICY IF EXISTS "Customers read own orders" ON public.store_orders;
CREATE POLICY "Customers read own orders" ON public.store_orders
  FOR SELECT USING (user_id IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "Customers read own order items" ON public.store_order_items;
CREATE POLICY "Customers read own order items" ON public.store_order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM public.store_orders o
            WHERE o.id = order_id AND o.user_id IS NOT NULL AND o.user_id = auth.uid())
  );

-- Anyone may submit a review; it stays unpublished until staff approve it
DROP POLICY IF EXISTS "Anyone can submit a review" ON public.store_reviews;
CREATE POLICY "Anyone can submit a review" ON public.store_reviews
  FOR INSERT WITH CHECK (is_published = FALSE);

-- =====================================================================
-- Discount validation
-- =====================================================================
CREATE OR REPLACE FUNCTION public.store_validate_discount(p_code TEXT, p_subtotal_pence INTEGER)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  d public.store_discount_codes;
  v_amount INTEGER := 0;
BEGIN
  SELECT * INTO d FROM public.store_discount_codes
   WHERE lower(code) = lower(trim(p_code)) AND is_active
   LIMIT 1;

  IF d.id IS NULL THEN
    RETURN jsonb_build_object('valid', FALSE, 'reason', 'That code is not recognised.');
  END IF;
  IF d.starts_at IS NOT NULL AND now() < d.starts_at THEN
    RETURN jsonb_build_object('valid', FALSE, 'reason', 'That code is not active yet.');
  END IF;
  IF d.ends_at IS NOT NULL AND now() > d.ends_at THEN
    RETURN jsonb_build_object('valid', FALSE, 'reason', 'That code has expired.');
  END IF;
  IF d.usage_limit IS NOT NULL AND d.times_used >= d.usage_limit THEN
    RETURN jsonb_build_object('valid', FALSE, 'reason', 'That code has reached its usage limit.');
  END IF;
  IF p_subtotal_pence < d.min_subtotal_pence THEN
    RETURN jsonb_build_object('valid', FALSE, 'reason',
      format('Spend at least £%s to use this code.', round(d.min_subtotal_pence / 100.0, 2)));
  END IF;

  IF d.kind = 'percent' THEN
    v_amount := floor(p_subtotal_pence * least(d.value, 100) / 100.0);
  ELSIF d.kind = 'fixed' THEN
    v_amount := least(d.value, p_subtotal_pence);
  ELSE
    v_amount := 0;  -- free_shipping is applied to the shipping line
  END IF;

  RETURN jsonb_build_object(
    'valid', TRUE,
    'code', d.code,
    'kind', d.kind,
    'value', d.value,
    'discount_pence', v_amount,
    'description', d.description
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_validate_discount(TEXT, INTEGER) TO anon, authenticated;

-- =====================================================================
-- Order placement — prices and stock are resolved server-side
-- =====================================================================
-- p_payload shape:
-- {
--   "customer": { "name", "email", "phone" },
--   "billing_address": {...}, "shipping_address": {...},
--   "vehicle_details": {...},
--   "fulfilment_method": "delivery" | "mobile_fitting" | "workshop_fitting",
--   "shipping_option": "standard" | "express",
--   "discount_code": "SAVE10" | null,
--   "customer_note": "...",
--   "items": [ { "product_id": uuid, "variant_id": uuid|null, "quantity": int } ]
-- }
CREATE OR REPLACE FUNCTION public.store_place_order(p_payload JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  s                public.store_settings;
  v_order_id       UUID;
  v_order_number   TEXT;
  v_item           JSONB;
  v_product        public.store_products;
  v_variant        public.store_product_variants;
  v_qty            INTEGER;
  v_unit           INTEGER;
  v_subtotal       INTEGER := 0;
  v_shipping       INTEGER := 0;
  v_discount       INTEGER := 0;
  v_total          INTEGER := 0;
  v_vat            INTEGER := 0;
  v_discount_info  JSONB;
  v_image          TEXT;
  v_email          TEXT;
  v_name           TEXT;
  v_available      INTEGER;
BEGIN
  SELECT * INTO s FROM public.store_settings WHERE id LIMIT 1;

  IF NOT coalesce(s.is_checkout_enabled, TRUE) THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Checkout is temporarily unavailable.');
  END IF;

  v_email := nullif(trim(p_payload #>> '{customer,email}'), '');
  v_name  := nullif(trim(p_payload #>> '{customer,name}'), '');

  IF v_email IS NULL OR v_name IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'A name and email address are required.');
  END IF;
  IF jsonb_array_length(coalesce(p_payload -> 'items', '[]'::jsonb)) = 0 THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Your basket is empty.');
  END IF;

  v_order_number := 'TRV-' || nextval('public.store_order_number_seq')::TEXT;

  INSERT INTO public.store_orders (
    order_number, user_id, customer_name, email, phone,
    billing_address, shipping_address, vehicle_details,
    fulfilment_method, fitting_preference, customer_note, currency
  ) VALUES (
    v_order_number,
    auth.uid(),
    v_name,
    v_email,
    nullif(trim(p_payload #>> '{customer,phone}'), ''),
    coalesce(p_payload -> 'billing_address', '{}'::jsonb),
    coalesce(p_payload -> 'shipping_address', '{}'::jsonb),
    coalesce(p_payload -> 'vehicle_details', '{}'::jsonb),
    coalesce(nullif(p_payload ->> 'fulfilment_method', ''), 'delivery'),
    nullif(p_payload ->> 'fitting_preference', ''),
    nullif(p_payload ->> 'customer_note', ''),
    coalesce(s.currency, 'GBP')
  )
  RETURNING id INTO v_order_id;

  -- Lines ------------------------------------------------------------
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_payload -> 'items')
  LOOP
    v_qty := greatest(coalesce((v_item ->> 'quantity')::INTEGER, 1), 1);

    SELECT * INTO v_product FROM public.store_products
     WHERE id = (v_item ->> 'product_id')::UUID AND is_active
     FOR UPDATE;

    IF v_product.id IS NULL THEN
      RAISE EXCEPTION 'One of the items in your basket is no longer available.';
    END IF;

    v_variant := NULL;
    IF nullif(v_item ->> 'variant_id', '') IS NOT NULL THEN
      SELECT * INTO v_variant FROM public.store_product_variants
       WHERE id = (v_item ->> 'variant_id')::UUID AND product_id = v_product.id AND is_active
       FOR UPDATE;
      IF v_variant.id IS NULL THEN
        RAISE EXCEPTION 'The selected option for "%" is no longer available.', v_product.name;
      END IF;
    END IF;

    v_unit := coalesce(v_variant.price_pence, v_product.price_pence);

    -- Stock check
    IF v_variant.id IS NOT NULL THEN
      IF v_variant.track_inventory THEN
        v_available := v_variant.stock_quantity;
      ELSE
        v_available := NULL;
      END IF;
    ELSIF v_product.track_inventory THEN
      v_available := v_product.stock_quantity;
    ELSE
      v_available := NULL;
    END IF;

    IF v_available IS NOT NULL AND v_available < v_qty AND NOT v_product.allow_backorder THEN
      RAISE EXCEPTION 'Only % left in stock for "%".', greatest(v_available, 0), v_product.name;
    END IF;

    SELECT url INTO v_image FROM public.store_product_images
     WHERE product_id = v_product.id
     ORDER BY is_primary DESC, display_order ASC LIMIT 1;

    INSERT INTO public.store_order_items (
      order_id, product_id, variant_id, name, variant_name, sku, image_url,
      unit_price_pence, quantity, line_total_pence
    ) VALUES (
      v_order_id, v_product.id, v_variant.id, v_product.name, v_variant.name,
      coalesce(v_variant.sku, v_product.sku), v_image,
      v_unit, v_qty, v_unit * v_qty
    );

    v_subtotal := v_subtotal + (v_unit * v_qty);

    -- Decrement stock + audit trail
    IF v_variant.id IS NOT NULL AND v_variant.track_inventory THEN
      UPDATE public.store_product_variants
         SET stock_quantity = stock_quantity - v_qty
       WHERE id = v_variant.id;
    ELSIF v_product.track_inventory THEN
      UPDATE public.store_products
         SET stock_quantity = stock_quantity - v_qty
       WHERE id = v_product.id;
    END IF;

    IF coalesce(v_variant.track_inventory, v_product.track_inventory) THEN
      INSERT INTO public.store_inventory_movements (product_id, variant_id, delta, reason, order_id, note)
      VALUES (v_product.id, v_variant.id, -v_qty, 'order', v_order_id, v_order_number);
    END IF;
  END LOOP;

  -- Shipping ---------------------------------------------------------
  IF coalesce(p_payload ->> 'fulfilment_method', 'delivery') <> 'delivery' THEN
    v_shipping := 0;                                   -- fitted at the vehicle
  ELSIF v_subtotal >= s.free_shipping_threshold_pence THEN
    v_shipping := 0;
  ELSIF p_payload ->> 'shipping_option' = 'express' THEN
    v_shipping := s.express_shipping_pence;
  ELSE
    v_shipping := s.standard_shipping_pence;
  END IF;

  -- Discount ---------------------------------------------------------
  IF nullif(p_payload ->> 'discount_code', '') IS NOT NULL THEN
    v_discount_info := public.store_validate_discount(p_payload ->> 'discount_code', v_subtotal);
    IF (v_discount_info ->> 'valid')::BOOLEAN THEN
      v_discount := coalesce((v_discount_info ->> 'discount_pence')::INTEGER, 0);
      IF v_discount_info ->> 'kind' = 'free_shipping' THEN
        v_shipping := 0;
      END IF;
      UPDATE public.store_discount_codes
         SET times_used = times_used + 1
       WHERE lower(code) = lower(v_discount_info ->> 'code');
    END IF;
  END IF;

  v_total := greatest(v_subtotal - v_discount, 0) + v_shipping;
  -- Displayed prices include VAT, so back the VAT component out of the total.
  v_vat := round(v_total * s.vat_rate / (1 + s.vat_rate));

  UPDATE public.store_orders
     SET items_subtotal_pence = v_subtotal,
         shipping_pence       = v_shipping,
         discount_pence       = v_discount,
         total_pence          = v_total,
         vat_pence            = v_vat,
         discount_code        = CASE WHEN v_discount > 0 OR (v_discount_info ->> 'kind') = 'free_shipping'
                                     THEN v_discount_info ->> 'code' END
   WHERE id = v_order_id;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'order_number', v_order_number,
    'order_id', v_order_id,
    'items_subtotal_pence', v_subtotal,
    'shipping_pence', v_shipping,
    'discount_pence', v_discount,
    'vat_pence', v_vat,
    'total_pence', v_total
  );
EXCEPTION
  WHEN OTHERS THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', SQLERRM);
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_place_order(JSONB) TO anon, authenticated;

-- =====================================================================
-- Order lookup by order number + email (no blanket SELECT on orders)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.store_lookup_order(p_order_number TEXT, p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  o public.store_orders;
BEGIN
  SELECT * INTO o FROM public.store_orders
   WHERE upper(order_number) = upper(trim(p_order_number))
     AND lower(email) = lower(trim(p_email))
   LIMIT 1;

  IF o.id IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'No order found for those details.');
  END IF;

  RETURN jsonb_build_object(
    'ok', TRUE,
    'order', to_jsonb(o) - 'internal_note' - 'user_id',
    'items', coalesce((SELECT jsonb_agg(to_jsonb(i) ORDER BY i.created_at)
                         FROM public.store_order_items i WHERE i.order_id = o.id), '[]'::jsonb)
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_lookup_order(TEXT, TEXT) TO anon, authenticated;

-- =====================================================================
-- Staff stock adjustment (keeps the audit trail honest)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.store_adjust_stock(
  p_product_id UUID,
  p_variant_id UUID,
  p_delta      INTEGER,
  p_reason     TEXT DEFAULT 'manual',
  p_note       TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE v_new INTEGER;
BEGIN
  IF NOT public.is_staff(auth.uid()) THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Not authorised.');
  END IF;

  IF p_variant_id IS NOT NULL THEN
    UPDATE public.store_product_variants
       SET stock_quantity = greatest(stock_quantity + p_delta, 0)
     WHERE id = p_variant_id
    RETURNING stock_quantity INTO v_new;
  ELSE
    UPDATE public.store_products
       SET stock_quantity = greatest(stock_quantity + p_delta, 0)
     WHERE id = p_product_id
    RETURNING stock_quantity INTO v_new;
  END IF;

  IF v_new IS NULL THEN
    RETURN jsonb_build_object('ok', FALSE, 'error', 'Product not found.');
  END IF;

  INSERT INTO public.store_inventory_movements (product_id, variant_id, delta, reason, note, created_by)
  VALUES (p_product_id, p_variant_id, p_delta, coalesce(p_reason, 'manual'), p_note, auth.uid());

  RETURN jsonb_build_object('ok', TRUE, 'stock_quantity', v_new);
END;
$$;

GRANT EXECUTE ON FUNCTION public.store_adjust_stock(UUID, UUID, INTEGER, TEXT, TEXT) TO authenticated;

-- =====================================================================
-- Product media bucket
-- =====================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('store-products', 'store-products', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Store product images are publicly readable" ON storage.objects;
CREATE POLICY "Store product images are publicly readable" ON storage.objects
  FOR SELECT USING (bucket_id = 'store-products');

DROP POLICY IF EXISTS "Staff upload store product images" ON storage.objects;
CREATE POLICY "Staff upload store product images" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'store-products' AND public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Staff update store product images" ON storage.objects;
CREATE POLICY "Staff update store product images" ON storage.objects
  FOR UPDATE USING (bucket_id = 'store-products' AND public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "Staff delete store product images" ON storage.objects;
CREATE POLICY "Staff delete store product images" ON storage.objects
  FOR DELETE USING (bucket_id = 'store-products' AND public.is_staff(auth.uid()));
