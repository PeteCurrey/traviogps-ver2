-- =====================================================================
-- Travio Store — seed catalogue
-- =====================================================================
-- GENERATED FILE — do not edit by hand.
-- Source: src/lib/store/catalog-seed.ts
-- Regenerate: node scripts/generate-store-seed.mjs
--
-- Idempotent: re-running updates the seeded rows and leaves anything the
-- team has added through the admin dashboard untouched.
-- =====================================================================

-- Categories ---------------------------------------------------------
INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000010', NULL, 'vehicle-trackers', 'Vehicle Trackers', 'Thatcham-certified tracking for cars, bikes and motorhomes', 'Insurance-approved trackers fitted by our own engineers, backed by a UK control room that answers in seconds, not minutes.', '/assets/fleet-hero-tracking.webp', 'Satellite', 10, TRUE, TRUE, 'Vehicle Trackers | Thatcham S5 & S7 GPS Trackers | Travio', 'Buy Thatcham-approved S5 and S7 GPS vehicle trackers with 24/7 UK monitoring and nationwide mobile fitting included.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000011', 'c0000000-0000-4000-8000-000000000010', 'thatcham-s5-trackers', 'Thatcham S5 Trackers', 'Driver-recognition tracking for high-value vehicles', 'S5 adds driver recognition tags — if the car moves without its tag, the control room acts immediately. Required by most insurers above £50,000.', NULL, NULL, 11, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000012', 'c0000000-0000-4000-8000-000000000010', 'thatcham-s7-trackers', 'Thatcham S7 Trackers', 'Insurance-approved essentials', 'S7 gives you certified tracking and alerting without driver tags — the usual requirement for mainstream and prestige vehicles.', NULL, NULL, 12, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000013', 'c0000000-0000-4000-8000-000000000010', 'self-fit-trackers', 'Self-Fit & Plug-In', 'Protection in under five minutes', 'OBD and battery trackers you fit yourself, with no wiring and no installer visit.', NULL, NULL, 13, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000014', 'c0000000-0000-4000-8000-000000000010', 'motorcycle-trackers', 'Motorcycle Trackers', 'Compact, waterproof, hidden', 'Small-footprint trackers designed for bikes, scooters and quads.', NULL, NULL, 14, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000015', 'c0000000-0000-4000-8000-000000000010', 'motorhome-caravan-trackers', 'Motorhome & Caravan', 'Long-dwell tracking for leisure vehicles', 'Built for vehicles that sit for months and then cross borders.', NULL, NULL, 15, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000016', 'c0000000-0000-4000-8000-000000000010', 'asset-plant-trackers', 'Asset & Plant', 'Years of life on internal batteries', 'Trailers, generators, plant and machinery — no power source needed.', NULL, NULL, 16, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000020', NULL, 'dash-cams', 'Dash Cams', 'Evidence-grade footage, front and rear', '2K and 4K cameras with parking mode, impact detection and cloud upload — the footage insurers accept first time.', '/assets/fleet-hero-dashcam.webp', 'Video', 20, TRUE, TRUE, 'Dash Cams | 2K & 4K Front and Rear Cameras | Travio', 'Front, front-and-rear and 4-channel dash cams with parking mode and cloud footage. Professional fitting available nationwide.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000021', 'c0000000-0000-4000-8000-000000000020', 'front-dash-cams', 'Front Dash Cams', NULL, NULL, NULL, NULL, 21, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000022', 'c0000000-0000-4000-8000-000000000020', 'front-rear-dash-cams', 'Front & Rear Dash Cams', NULL, NULL, NULL, NULL, 22, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000023', 'c0000000-0000-4000-8000-000000000020', 'fleet-camera-systems', 'Fleet Camera Systems', NULL, NULL, NULL, NULL, 23, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000030', NULL, 'fleet-hardware', 'Fleet Hardware', 'Hardware built for vans, HGVs and plant', 'Plug-in and hardwired trackers, driver ID and AI cameras that feed straight into the Travio platform.', '/assets/fleet-cta-banner.webp', 'Truck', 30, TRUE, TRUE, 'Fleet Tracking Hardware | OBD & Hardwired Trackers | Travio', 'Fleet-grade GPS trackers, driver ID readers and camera systems, managed from one Travio platform licence.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000031', 'c0000000-0000-4000-8000-000000000030', 'obd-fleet-trackers', 'OBD Fleet Trackers', NULL, NULL, NULL, NULL, 31, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000032', 'c0000000-0000-4000-8000-000000000030', 'hardwired-fleet-trackers', 'Hardwired Fleet Trackers', NULL, NULL, NULL, NULL, 32, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000033', 'c0000000-0000-4000-8000-000000000030', 'driver-id-sensors', 'Driver ID & Sensors', NULL, NULL, NULL, NULL, 33, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000040', NULL, 'monitoring-plans', 'Monitoring & Plans', 'The control room behind the hardware', '24/7 Thatcham-compliant monitoring, platform licences and data plans. Cancel or move them between vehicles any time.', NULL, 'ShieldCheck', 40, TRUE, TRUE, 'GPS Monitoring Plans & Platform Licences | Travio', '24/7 UK monitoring plans for Thatcham S5 and S7 trackers, plus Travio platform licences for fleets of any size.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000041', 'c0000000-0000-4000-8000-000000000040', 'monitoring-subscriptions', '24/7 Monitoring', NULL, NULL, NULL, NULL, 41, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000042', 'c0000000-0000-4000-8000-000000000040', 'platform-licences', 'Platform Licences', NULL, NULL, NULL, NULL, 42, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000043', 'c0000000-0000-4000-8000-000000000040', 'sim-data-plans', 'SIM & Data Plans', NULL, NULL, NULL, NULL, 43, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000050', NULL, 'accessories', 'Accessories & Spares', 'Fitting kits, mounts and spares', 'Everything needed to fit, re-fit or power your hardware properly.', NULL, 'Cable', 50, TRUE, FALSE, 'Tracker & Dash Cam Accessories | Fitting Kits | Travio', 'Fitting kits, hardwire leads, mounts and spare parts for Travio trackers and dash cams.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000051', 'c0000000-0000-4000-8000-000000000050', 'fitting-kits', 'Fitting Kits & Looms', NULL, NULL, NULL, NULL, 51, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000052', 'c0000000-0000-4000-8000-000000000050', 'mounts-brackets', 'Mounts & Brackets', NULL, NULL, NULL, NULL, 52, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000053', 'c0000000-0000-4000-8000-000000000050', 'power-batteries', 'Power & Batteries', NULL, NULL, NULL, NULL, 53, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000060', NULL, 'installation-services', 'Installation & Services', 'Fitted at your door, usually within 48 hours', 'Mobile installation by Thatcham-trained engineers, vehicle-to-vehicle transfers and health checks.', NULL, 'Wrench', 60, TRUE, FALSE, 'Mobile Tracker Fitting & Installation Services | Travio', 'Book Thatcham-trained mobile fitting, tracker transfers to a new vehicle, and installation health checks.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000061', 'c0000000-0000-4000-8000-000000000060', 'mobile-fitting', 'Mobile Fitting', NULL, NULL, NULL, NULL, 61, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000062', 'c0000000-0000-4000-8000-000000000060', 'transfers-healthchecks', 'Transfers & Health Checks', NULL, NULL, NULL, NULL, 62, TRUE, FALSE, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES ('c0000000-0000-4000-8000-000000000070', NULL, 'bundles', 'Bundles & Offers', 'Tracker and camera packages, priced together', 'Our most popular combinations, cheaper than buying the parts separately.', NULL, 'Package', 70, TRUE, TRUE, 'Tracker & Dash Cam Bundles | Save on Packages | Travio', 'Save on Thatcham tracker and dash cam bundles with monitoring and fitting included.')
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;


-- Products -----------------------------------------------------------
INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000001', 'travio-s5-pro', 'Travio S5 Pro', 'Thatcham S5 tracking with driver recognition', 'Travio', 'TRV-S5-PRO', 'c0000000-0000-4000-8000-000000000011', 'Our flagship insurance-approved tracker. Two driver tags, remote immobilisation ready, and a UK control room that is already on the phone before you notice the car has gone.', 'The S5 Pro is the tracker we fit to the cars insurers worry about most. It pairs a concealed GPS/GSM unit with two driver recognition tags: if the vehicle moves while the tags are indoors, that is a tow or a relay theft, and our control room treats it as one immediately — police liaison, live position, and remote immobilisation if you have it enabled.

Fitting is included anywhere in mainland UK, usually within 48 hours, and the unit is hidden in a different place on every vehicle so it cannot be found by pattern.', '["Thatcham Category S5 certified — accepted by every major UK insurer","Two driver recognition tags, so a tow is detected instantly","24/7 UK control room with police liaison","Remote immobilisation ready","Battery disconnect and tamper alerts","Nationwide mobile fitting included"]'::jsonb, '[{"label":"Thatcham category","value":"S5"},{"label":"Positioning","value":"GPS, GLONASS, Galileo"},{"label":"Connectivity","value":"Multi-network 4G LTE with 2G fallback"},{"label":"Backup battery","value":"Internal, up to 72 hours"},{"label":"Driver tags","value":"2 included (up to 4 supported)"},{"label":"Update rate","value":"Every 10 seconds in motion"},{"label":"Warranty","value":"3 years"}]'::jsonb, '["S5 Pro tracking unit","2 × driver recognition tags","Vehicle-specific fitting loom","Thatcham certificate for your insurer","Travio app access"]'::jsonb, 69900, 79900, 31000, TRUE, 19900, 'year', TRUE, 0, 'S5', 'professional', ARRAY['Supercars','Luxury SUVs','Prestige cars']::text[], ARRAY['4G LTE','GPS','Bluetooth']::text[], ARRAY['thatcham','s5','insurance approved','driver tags','immobilisation']::text[], 'Best seller', TRUE, 42, 5, FALSE, 180, NULL, 0, TRUE, TRUE, FALSE, 10, 'Travio S5 Pro | Thatcham S5 GPS Tracker with Fitting | Travio', 'Thatcham S5 approved GPS tracker with two driver tags, 24/7 UK monitoring, remote immobilisation and free nationwide fitting. From £699.')
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000001001', 'b0000000-0000-4000-8000-000000000001', '1 year monitoring included', NULL, NULL, 69900, NULL, 42, TRUE, 1, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000001002', 'b0000000-0000-4000-8000-000000000001', '3 years monitoring (save £150)', NULL, NULL, 104900, NULL, 30, TRUE, 2, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000001003', 'b0000000-0000-4000-8000-000000000001', '5 years monitoring (save £350)', NULL, NULL, 134900, NULL, 18, TRUE, 3, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000002', 'travio-s5-essential', 'Travio S5 Essential', 'Insurance-approved S5 without the extras', 'Travio', 'TRV-S5-ESS', 'c0000000-0000-4000-8000-000000000011', 'Everything an insurer asks for in an S5 install — two driver tags, 24/7 monitoring and certified fitting — at the lowest price we can do it properly for.', NULL, '["Thatcham Category S5 certified","Two driver recognition tags","24/7 UK control room","Tow-away and tamper alerts","Mobile fitting included"]'::jsonb, '[{"label":"Thatcham category","value":"S5"},{"label":"Connectivity","value":"4G LTE multi-network"},{"label":"Backup battery","value":"Internal, up to 48 hours"},{"label":"Driver tags","value":"2 included"},{"label":"Warranty","value":"2 years"}]'::jsonb, '["S5 Essential unit","2 × driver tags","Fitting loom","Thatcham certificate"]'::jsonb, 49900, NULL, 22000, TRUE, 14900, 'year', TRUE, 0, 'S5', 'professional', ARRAY['Prestige cars','Luxury SUVs']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['thatcham','s5','insurance approved']::text[], NULL, TRUE, 60, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 20, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000003', 'travio-s7-shield', 'Travio S7 Shield', 'Thatcham S7 tracking and alerting', 'Travio', 'TRV-S7-SHD', 'c0000000-0000-4000-8000-000000000012', 'Certified S7 protection with live tracking, movement alerts and 24/7 monitoring. The usual insurer requirement for vehicles under £50,000.', NULL, '["Thatcham Category S7 certified","Live tracking in the Travio app","Unauthorised movement alerts","Battery tamper detection","Mobile fitting included"]'::jsonb, '[{"label":"Thatcham category","value":"S7"},{"label":"Connectivity","value":"4G LTE multi-network"},{"label":"Backup battery","value":"Internal, up to 24 hours"},{"label":"Update rate","value":"Every 30 seconds in motion"},{"label":"Warranty","value":"2 years"}]'::jsonb, '["S7 Shield unit","Fitting loom","Thatcham certificate"]'::jsonb, 29900, 34900, 12500, TRUE, 9900, 'year', TRUE, 0, 'S7', 'professional', ARRAY['Prestige cars','Vans','Family cars']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['thatcham','s7','insurance approved']::text[], 'Popular', TRUE, 88, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, FALSE, 30, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000004', 'travio-s7-compact', 'Travio S7 Compact', 'The smallest certified unit we fit', 'Travio', 'TRV-S7-CMP', 'c0000000-0000-4000-8000-000000000012', 'A matchbox-sized S7 tracker for vehicles with almost nowhere left to hide one. Same certification, same control room.', NULL, '["Thatcham Category S7 certified","45 × 32 mm footprint","Live tracking and movement alerts","Mobile fitting included"]'::jsonb, '[{"label":"Thatcham category","value":"S7"},{"label":"Dimensions","value":"45 × 32 × 12 mm"},{"label":"Connectivity","value":"4G LTE"},{"label":"Warranty","value":"2 years"}]'::jsonb, '[]'::jsonb, 24900, NULL, 10500, TRUE, 9900, 'year', TRUE, NULL, 'S7', 'professional', ARRAY['Family cars','Motorcycles']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['thatcham','s7','compact']::text[], NULL, TRUE, 54, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 40, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000005', 'travio-go-plug', 'Travio Go Plug-In', 'OBD tracker — live in five minutes', 'Travio', 'TRV-GO-OBD', 'c0000000-0000-4000-8000-000000000013', 'Push it into the OBD port under the dash and you are tracking. No wiring, no installer, no appointment — and it moves between vehicles in seconds.', NULL, '["Fits any OBD-II port (2004 onwards)","No wiring and no installer needed","Live tracking, trip history and geofences","Moves between vehicles in seconds","Driving score and mileage logging for expenses"]'::jsonb, '[{"label":"Fitting","value":"Plug and play, OBD-II"},{"label":"Connectivity","value":"4G LTE, SIM included"},{"label":"Update rate","value":"Every 60 seconds in motion"},{"label":"Thatcham category","value":"Not certified — not for insurance requirements"},{"label":"Warranty","value":"2 years"}]'::jsonb, '["Travio Go unit","Pre-activated data SIM","Quick start card"]'::jsonb, 12900, NULL, 4200, TRUE, 5900, 'year', FALSE, NULL, NULL, 'plug-and-play', ARRAY['Family cars','Vans','Company cars']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['self fit','obd','plug in','no installation']::text[], 'Fit it yourself', TRUE, 140, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, TRUE, 50, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000006', 'travio-mini-battery', 'Travio Mini Battery Tracker', 'Magnetic, waterproof, 90-day battery', 'Travio', 'TRV-MINI-BAT', 'c0000000-0000-4000-8000-000000000013', 'A sealed magnetic tracker you can hide anywhere on a vehicle, trailer or piece of kit. Up to 90 days between charges.', NULL, '["Up to 90 days on a charge","IP67 waterproof, magnetic mount","No fitting at all — place and go","Movement and geofence alerts"]'::jsonb, '[{"label":"Battery life","value":"Up to 90 days (daily reporting)"},{"label":"Ingress rating","value":"IP67"},{"label":"Connectivity","value":"4G LTE, SIM included"},{"label":"Warranty","value":"1 year"}]'::jsonb, '[]'::jsonb, 8900, NULL, 3100, TRUE, 4900, 'year', FALSE, NULL, NULL, 'self-fit', ARRAY['Trailers','Plant','Motorcycles']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['self fit','battery','magnetic','waterproof']::text[], NULL, TRUE, 210, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 60, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000007', 'travio-moto-s7', 'Travio Moto S7', 'Certified protection for bikes', 'Travio', 'TRV-MOTO-S7', 'c0000000-0000-4000-8000-000000000014', 'A potted, vibration-proof S7 tracker built for motorcycles, with lean-angle-aware theft detection that does not false-alarm every time the bike is wheeled.', NULL, '["Thatcham Category S7 certified","Fully potted and vibration-proof","Tilt and movement theft detection","Mobile fitting included"]'::jsonb, '[{"label":"Thatcham category","value":"S7"},{"label":"Ingress rating","value":"IP68, fully potted"},{"label":"Connectivity","value":"4G LTE"},{"label":"Warranty","value":"2 years"}]'::jsonb, '[]'::jsonb, 27900, NULL, 11800, TRUE, 9900, 'year', TRUE, NULL, 'S7', 'professional', ARRAY['Motorcycles']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['motorcycle','thatcham','s7','waterproof']::text[], NULL, TRUE, 36, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 70, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000008', 'travio-tour-s5', 'Travio Tour S5', 'S5 tracking for motorhomes and caravans', 'Travio', 'TRV-TOUR-S5', 'c0000000-0000-4000-8000-000000000015', 'Built for vehicles that sit still for months and then cross three countries in a week. European coverage, long-dwell power management and habitation-area tamper alerts.', NULL, '["Thatcham Category S5 certified","European roaming included","Low-drain mode for months of storage","Habitation door and tamper alerts","Two driver recognition tags"]'::jsonb, '[{"label":"Thatcham category","value":"S5"},{"label":"Coverage","value":"UK and Europe roaming"},{"label":"Storage drain","value":"Under 2 mA in sleep"},{"label":"Warranty","value":"3 years"}]'::jsonb, '[]'::jsonb, 74900, 84900, 33000, TRUE, 21900, 'year', TRUE, NULL, 'S5', 'professional', ARRAY['Motorhomes','Caravans']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['motorhome','caravan','europe','s5','thatcham']::text[], NULL, TRUE, 22, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, FALSE, 80, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000009', 'travio-assetguard', 'Travio AssetGuard', 'Five years of life, no power needed', 'Travio', 'TRV-ASSET-5Y', 'c0000000-0000-4000-8000-000000000016', 'A sealed, self-powered tracker for trailers, generators and plant. Fit it once and forget it for five years.', NULL, '["Up to 5 years on internal batteries","IP68, UV-stable housing","Daily heartbeat plus movement wake-up","Bolt-through or bonded fitting"]'::jsonb, '[{"label":"Battery life","value":"Up to 5 years"},{"label":"Ingress rating","value":"IP68"},{"label":"Reporting","value":"Daily, or on movement"},{"label":"Warranty","value":"2 years"}]'::jsonb, '[]'::jsonb, 19900, NULL, 7400, TRUE, 4900, 'year', FALSE, NULL, NULL, 'self-fit', ARRAY['Trailers','Plant','Machinery']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['asset','plant','trailer','battery']::text[], NULL, TRUE, 95, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 90, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000010', 'travio-vision-2k', 'Travio Vision 2K', 'Front-facing camera with parking guard', 'Travio', 'TRV-CAM-2K', 'c0000000-0000-4000-8000-000000000021', 'A discreet 2K front camera that keeps watching when the engine is off. Impact-triggered clips are locked and uploaded, so nothing gets overwritten.', NULL, '["2K (1440p) recording at 30 fps","Parking mode with impact detection","Locked incident clips, cloud backup","Wide 140° field of view","64 GB card included"]'::jsonb, '[{"label":"Resolution","value":"2560 × 1440 at 30 fps"},{"label":"Field of view","value":"140°"},{"label":"Storage","value":"64 GB microSD included, up to 256 GB"},{"label":"Parking mode","value":"Yes, with hardwire kit"},{"label":"Warranty","value":"2 years"}]'::jsonb, '["Vision 2K camera","Adhesive mount","12 V lead","64 GB microSD card"]'::jsonb, 17900, NULL, 6900, FALSE, NULL, 'year', FALSE, NULL, NULL, 'self-fit', ARRAY['Family cars','Company cars','Vans']::text[], ARRAY['Wi-Fi','Bluetooth']::text[], ARRAY['dash cam','2k','parking mode','front']::text[], NULL, TRUE, 130, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 100, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000011', 'travio-vision-duo-4k', 'Travio Vision Duo 4K', 'Front and rear, 4K and 2K', 'Travio', 'TRV-CAM-DUO4K', 'c0000000-0000-4000-8000-000000000022', '4K forward, 2K rear, and number plates that are actually readable in both. The camera our installers fit to their own cars.', NULL, '["4K front and 2K rear recording","Readable plates up to three cars back","24/7 parking surveillance with buffered pre-impact footage","GPS speed and position overlay","128 GB card included"]'::jsonb, '[{"label":"Front resolution","value":"3840 × 2160 at 30 fps"},{"label":"Rear resolution","value":"2560 × 1440 at 30 fps"},{"label":"Field of view","value":"150° front, 140° rear"},{"label":"Storage","value":"128 GB microSD included"},{"label":"Warranty","value":"3 years"}]'::jsonb, '["4K front camera","2K rear camera","6 m rear link cable","Hardwire kit","128 GB microSD card"]'::jsonb, 29900, 34900, 12900, FALSE, NULL, 'year', FALSE, 9900, NULL, 'professional', ARRAY['Prestige cars','Family cars','Vans']::text[], ARRAY['Wi-Fi','GPS']::text[], ARRAY['dash cam','4k','front and rear','parking mode']::text[], 'Editor''s pick', TRUE, 74, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, FALSE, 110, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000012', 'travio-fleetcam-quad', 'Travio FleetCam Quad', 'Four-channel AI camera system', 'Travio', 'TRV-CAM-QUAD', 'c0000000-0000-4000-8000-000000000023', 'Road, cab, and two side channels with AI driver coaching, feeding straight into the Travio platform alongside your tracking data.', NULL, '["Four camera channels, 1080p each","AI distraction and tailgating detection","Driver-facing channel with privacy controls","Footage requests pulled remotely from the platform","DVS and FORS friendly"]'::jsonb, '[{"label":"Channels","value":"4 (road, cab, 2 × side)"},{"label":"Resolution","value":"1080p per channel"},{"label":"Storage","value":"256 GB on-board, cloud clip upload"},{"label":"Warranty","value":"3 years"}]'::jsonb, '[]'::jsonb, 64900, NULL, 29500, FALSE, NULL, 'year', TRUE, 0, NULL, 'professional', ARRAY['HGV','Vans','Fleet']::text[], ARRAY['4G LTE','Wi-Fi','GPS']::text[], ARRAY['fleet','camera','ai','dvs','multi channel']::text[], NULL, TRUE, 18, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 120, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000013', 'travio-fleet-obd', 'Travio Fleet OBD', 'Plug-in fleet tracker, per vehicle', 'Travio', 'TRV-FLT-OBD', 'c0000000-0000-4000-8000-000000000031', 'The quickest way to get a van fleet live. Drivers plug it in themselves, and it reports engine data as well as position.', NULL, '["Fitted by the driver in under a minute","Engine diagnostics and fuel data","Driver behaviour scoring","Tamper and unplug alerts","Volume pricing from 10 units"]'::jsonb, '[{"label":"Fitting","value":"Plug and play, OBD-II"},{"label":"Connectivity","value":"4G LTE, managed SIM"},{"label":"Update rate","value":"Every 30 seconds in motion"},{"label":"Warranty","value":"Lifetime while subscribed"}]'::jsonb, '[]'::jsonb, 7900, NULL, 2600, TRUE, 1200, 'month', FALSE, NULL, NULL, 'plug-and-play', ARRAY['Vans','Fleet','Company cars']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['fleet','obd','plug in','driver behaviour']::text[], NULL, TRUE, 320, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 130, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000014', 'travio-fleet-hardwired', 'Travio Fleet Hardwired', 'Concealed fleet tracker with ignition sense', 'Travio', 'TRV-FLT-HW', 'c0000000-0000-4000-8000-000000000032', 'For vehicles where the tracker should not be visible or removable: hardwired, ignition-sensed and tamper-alarmed.', NULL, '["Hidden install, no OBD port used","True ignition sense for accurate idling data","Power-cut and tamper alerts","Inputs for PTO, doors and temperature"]'::jsonb, '[{"label":"Fitting","value":"Professional, hardwired"},{"label":"Inputs","value":"3 digital, 1 analogue"},{"label":"Connectivity","value":"4G LTE, managed SIM"},{"label":"Warranty","value":"Lifetime while subscribed"}]'::jsonb, '[]'::jsonb, 11900, NULL, 4100, TRUE, 1200, 'month', TRUE, 4900, NULL, 'professional', ARRAY['Vans','HGV','Plant','Fleet']::text[], ARRAY['4G LTE','GPS']::text[], ARRAY['fleet','hardwired','hidden','ignition sense']::text[], NULL, TRUE, 180, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 140, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000015', 'travio-driver-id-reader', 'Travio Driver ID Reader', 'Know who was driving, not just which van', 'Travio', 'TRV-DRV-ID', 'c0000000-0000-4000-8000-000000000033', 'An RFID reader that ties every trip to a named driver, so behaviour reports and mileage claims stop being guesswork.', NULL, '["RFID fobs, five included","Immobiliser interlock option","Unidentified-driver alerts","Works with any Travio fleet tracker"]'::jsonb, '[{"label":"Fobs included","value":"5"},{"label":"Compatibility","value":"Fleet OBD and Fleet Hardwired"},{"label":"Warranty","value":"2 years"}]'::jsonb, '[]'::jsonb, 5900, NULL, 2100, FALSE, NULL, 'year', TRUE, 3900, NULL, 'professional', ARRAY['Vans','HGV','Fleet']::text[], '{}'::text[], ARRAY['fleet','driver id','rfid','compliance']::text[], NULL, TRUE, 140, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 150, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000016', 's5-monitoring-plan', 'S5 24/7 Monitoring Plan', 'Thatcham-compliant control room cover', 'Travio', 'TRV-PLAN-S5', 'c0000000-0000-4000-8000-000000000041', 'The cover that makes an S5 tracker an S5 tracker: a UK control room watching your vehicle every hour of every day, with police liaison included.', NULL, '["24/7/365 UK-based control room","Police liaison and recovery coordination","Thatcham-compliant escalation procedure","Transfers free of charge to a new vehicle","Cancel at the end of any term"]'::jsonb, '[{"label":"Coverage","value":"UK and Europe"},{"label":"Control room","value":"UK, BS 5979 Cat II"},{"label":"Escalation","value":"Within 60 seconds of a verified alert"}]'::jsonb, '[]'::jsonb, 19900, NULL, 7000, FALSE, NULL, 'year', FALSE, NULL, NULL, NULL, '{}'::text[], '{}'::text[], ARRAY['monitoring','subscription','s5','control room']::text[], NULL, FALSE, 0, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 160, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000016001', 'b0000000-0000-4000-8000-000000000016', '1 year', NULL, NULL, 19900, NULL, 25, FALSE, 1, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000016002', 'b0000000-0000-4000-8000-000000000016', '3 years (save £150)', NULL, NULL, 44700, NULL, 25, FALSE, 2, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000016003', 'b0000000-0000-4000-8000-000000000016', '5 years (save £350)', NULL, NULL, 64900, NULL, 25, FALSE, 3, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000017', 'travio-platform-licence', 'Travio Platform Licence', 'The software behind every unit', 'Travio', 'TRV-PLAN-PLATFORM', 'c0000000-0000-4000-8000-000000000042', 'Per-vehicle access to the Travio platform: live map, trip history, geofences, driver scoring, maintenance reminders and the reports your insurer and auditor ask for.', NULL, '["Live map with 10-second refresh","90 days of trip history as standard, 7 years optional","Geofences, curfews and out-of-hours alerts","Driver scoring and league tables","MOT, service and tax reminders","API and webhooks on Pro"]'::jsonb, '[{"label":"Billing","value":"Per vehicle, per month"},{"label":"Users","value":"Unlimited"},{"label":"Apps","value":"iOS, Android, web"},{"label":"Data retention","value":"90 days (Standard), 7 years (Pro)"}]'::jsonb, '[]'::jsonb, 1200, NULL, NULL, FALSE, NULL, 'month', FALSE, NULL, NULL, NULL, '{}'::text[], '{}'::text[], ARRAY['platform','software','subscription','fleet']::text[], NULL, FALSE, 0, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, FALSE, 170, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000017001', 'b0000000-0000-4000-8000-000000000017', 'Standard — per vehicle / month', NULL, NULL, 1200, NULL, 25, FALSE, 1, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES ('e0000000-0000-4000-8000-000000017002', 'b0000000-0000-4000-8000-000000000017', 'Pro — per vehicle / month', NULL, NULL, 1900, NULL, 25, FALSE, 2, TRUE)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000018', 'travio-universal-fitting-kit', 'Universal Fitting Kit', NULL, 'Travio', 'TRV-ACC-FIT', 'c0000000-0000-4000-8000-000000000051', 'The loom, fuse taps, connectors and fixings our own engineers carry. Everything needed for a clean, reversible install.', NULL, '["Fused power and ignition leads","Mini, micro and standard fuse taps","Loom tape and fixings"]'::jsonb, '[]'::jsonb, '[]'::jsonb, 2900, NULL, 900, FALSE, NULL, 'year', FALSE, NULL, NULL, 'self-fit', '{}'::text[], '{}'::text[], ARRAY['accessory','fitting kit','loom']::text[], NULL, TRUE, 260, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 180, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000019', 'travio-dashcam-hardwire-kit', 'Dash Cam Hardwire Kit', NULL, 'Travio', 'TRV-ACC-HW', 'c0000000-0000-4000-8000-000000000051', 'Unlocks parking mode on any Travio camera, with low-voltage cut-off so you never come back to a flat battery.', NULL, '["Adjustable low-voltage cut-off","Fits mini, micro and standard fuse boxes","3 m lead"]'::jsonb, '[]'::jsonb, '[]'::jsonb, 3400, NULL, 1100, FALSE, NULL, 'year', FALSE, NULL, NULL, 'self-fit', '{}'::text[], '{}'::text[], ARRAY['accessory','dash cam','hardwire','parking mode']::text[], NULL, TRUE, 185, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 190, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000020', 'travio-mount-pack', 'Mount & Bracket Pack', NULL, 'Travio', 'TRV-ACC-MNT', 'c0000000-0000-4000-8000-000000000052', 'Spare adhesive and suction mounts for Travio cameras, plus a replacement bike bracket.', NULL, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 1900, NULL, 600, FALSE, NULL, 'year', FALSE, NULL, NULL, 'self-fit', '{}'::text[], '{}'::text[], ARRAY['accessory','mount','bracket','spare']::text[], NULL, TRUE, 310, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 200, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000021', 'travio-spare-driver-tags', 'Spare Driver Recognition Tags', NULL, 'Travio', 'TRV-ACC-TAG', 'c0000000-0000-4000-8000-000000000053', 'Extra tags for an S5 install — pair up to four, so every driver in the household carries their own.', NULL, '["Pack of two","Pairs to any Travio S5 unit","Two-year coin cell"]'::jsonb, '[]'::jsonb, '[]'::jsonb, 4900, NULL, 1400, FALSE, NULL, 'year', FALSE, NULL, NULL, 'self-fit', '{}'::text[], '{}'::text[], ARRAY['accessory','s5','driver tag','spare']::text[], NULL, TRUE, 120, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 210, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000022', 'travio-mobile-fitting', 'Mobile Fitting — At Your Door', NULL, 'Travio', 'TRV-SVC-FIT', 'c0000000-0000-4000-8000-000000000061', 'A Thatcham-trained engineer comes to your home or office, usually within 48 hours, and fits your hardware properly — concealed, certified and documented.', NULL, '["Nationwide mainland UK coverage","Usually within 48 hours","Thatcham-trained engineers only","Install certificate issued for your insurer","Included free with every S5 and S7 tracker"]'::jsonb, '[{"label":"Typical duration","value":"60–90 minutes"},{"label":"Coverage","value":"Mainland UK"},{"label":"Certificate","value":"Issued same day"}]'::jsonb, '[]'::jsonb, 9900, NULL, 5500, FALSE, NULL, 'year', FALSE, NULL, NULL, 'professional', '{}'::text[], '{}'::text[], ARRAY['service','installation','mobile fitting']::text[], NULL, FALSE, 0, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 220, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000023', 'travio-tracker-transfer', 'Tracker Transfer to a New Vehicle', NULL, 'Travio', 'TRV-SVC-TRF', 'c0000000-0000-4000-8000-000000000062', 'Changing cars? We remove, re-fit and re-certify your tracker on the new vehicle, and update your insurer paperwork.', NULL, '[]'::jsonb, '[]'::jsonb, '[]'::jsonb, 7900, NULL, 4200, FALSE, NULL, 'year', FALSE, NULL, NULL, 'professional', '{}'::text[], '{}'::text[], ARRAY['service','transfer','installation']::text[], NULL, FALSE, 0, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 230, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000024', 'travio-s5-vision-bundle', 'S5 Pro + Vision Duo 4K Bundle', 'Certified tracking and 4K evidence, fitted together', 'Travio', 'TRV-BDL-S5CAM', 'c0000000-0000-4000-8000-000000000070', 'Our most-fitted combination: the S5 Pro tracker and the Vision Duo 4K camera, installed in one visit, with a year of monitoring included.', NULL, '["Travio S5 Pro tracker with two driver tags","Vision Duo 4K front and rear camera","One year of 24/7 monitoring included","Single fitting visit, both devices","Saves £149 against buying separately"]'::jsonb, '[]'::jsonb, '[]'::jsonb, 89900, 104800, 42000, TRUE, 19900, 'year', TRUE, 0, 'S5', 'professional', ARRAY['Supercars','Luxury SUVs','Prestige cars']::text[], ARRAY['4G LTE','GPS','Wi-Fi']::text[], ARRAY['bundle','s5','dash cam','offer','save']::text[], 'Save £149', TRUE, 26, 5, FALSE, NULL, NULL, 0, TRUE, TRUE, FALSE, 240, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;

INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES ('b0000000-0000-4000-8000-000000000025', 'travio-fleet-starter-bundle', 'Fleet Starter — 5 Vehicles', 'Five plug-in trackers and a platform licence', 'Travio', 'TRV-BDL-FLT5', 'c0000000-0000-4000-8000-000000000070', 'Everything a five-van operation needs to go from spreadsheets to live tracking in a week, with the first month of platform licences included.', NULL, '["5 × Travio Fleet OBD trackers","First month of platform licences included","Onboarding call and geofence setup","Driver ID reader for one vehicle"]'::jsonb, '[]'::jsonb, '[]'::jsonb, 44900, 51400, 19000, TRUE, 6000, 'month', FALSE, NULL, NULL, 'plug-and-play', ARRAY['Vans','Fleet']::text[], '{}'::text[], ARRAY['bundle','fleet','offer','starter']::text[], 'Save £65', TRUE, 40, 5, FALSE, NULL, NULL, 0, TRUE, FALSE, FALSE, 250, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug, name = EXCLUDED.name, subtitle = EXCLUDED.subtitle,
  sku = EXCLUDED.sku, category_id = EXCLUDED.category_id,
  short_description = EXCLUDED.short_description, description = EXCLUDED.description,
  features = EXCLUDED.features, specs = EXCLUDED.specs, in_the_box = EXCLUDED.in_the_box,
  price_pence = EXCLUDED.price_pence, compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  cost_pence = EXCLUDED.cost_pence,
  subscription_required = EXCLUDED.subscription_required,
  subscription_price_pence = EXCLUDED.subscription_price_pence,
  subscription_interval = EXCLUDED.subscription_interval,
  installation_required = EXCLUDED.installation_required,
  installation_price_pence = EXCLUDED.installation_price_pence,
  thatcham_category = EXCLUDED.thatcham_category, fitting_type = EXCLUDED.fitting_type,
  vehicle_types = EXCLUDED.vehicle_types, connectivity = EXCLUDED.connectivity,
  tags = EXCLUDED.tags, badge = EXCLUDED.badge,
  track_inventory = EXCLUDED.track_inventory,
  low_stock_threshold = EXCLUDED.low_stock_threshold,
  rating = EXCLUDED.rating, review_count = EXCLUDED.review_count,
  is_featured = EXCLUDED.is_featured, is_new = EXCLUDED.is_new,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;


-- Launch discount code -----------------------------------------------
INSERT INTO public.store_discount_codes (code, description, kind, value, min_subtotal_pence, is_active)
VALUES ('TRAVIO10', '10% off your first order', 'percent', 10, 10000, TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.store_discount_codes (code, description, kind, value, min_subtotal_pence, is_active)
VALUES ('FREEFIT', 'Free delivery on any order', 'free_shipping', 0, 0, TRUE)
ON CONFLICT (code) DO NOTHING;
