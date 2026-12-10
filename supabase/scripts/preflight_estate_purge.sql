-- =====================================================================
-- PREFLIGHT for the estate purge. Read only: changes nothing.
-- =====================================================================
-- Run this in the Supabase SQL editor BEFORE the purge migration.
--
-- It exists because the anon key cannot see past row level security, so
-- from the application side every one of these tables reports zero rows
-- even when it holds data. The SQL editor runs as the service role and
-- sees the truth. Do not decide to purge from the app's view.
-- =====================================================================

-- 1. What the purge will destroy, and how much is in it.
SELECT 'WILL BE DROPPED' AS action, c.relname AS object, n_live_tup AS approx_rows
FROM   pg_stat_user_tables s
JOIN   pg_class c ON c.oid = s.relid
WHERE  c.relname IN ('properties','showcase_properties','saved_properties',
                     'search_alerts','property_views','developments','area_guides')
UNION ALL
SELECT 'COLUMN DROPPED', 'leads.' || column_name, NULL
FROM   information_schema.columns
WHERE  table_schema='public' AND table_name='leads'
  AND  column_name IN ('property_id','valuation_property_type','valuation_bedrooms')
UNION ALL
SELECT 'COLUMN DROPPED', table_name || '.property_id', NULL
FROM   information_schema.columns
WHERE  table_schema='public' AND column_name='property_id'
  AND  table_name IN ('campaign_analytics','social_posts','testimonials')
ORDER BY 1, 2;

-- 2. Exact counts. n_live_tup above is an estimate; these are not.
SELECT 'properties'          AS t, count(*) FROM public.properties
UNION ALL SELECT 'showcase_properties', count(*) FROM public.showcase_properties
UNION ALL SELECT 'saved_properties',    count(*) FROM public.saved_properties
UNION ALL SELECT 'search_alerts',       count(*) FROM public.search_alerts
UNION ALL SELECT 'property_views',      count(*) FROM public.property_views
UNION ALL SELECT 'developments',        count(*) FROM public.developments
UNION ALL SELECT 'area_guides',         count(*) FROM public.area_guides
ORDER BY 1;

-- 3. Leads that reference a property, and the estate lead_type values
--    that the migration will rewrite. If these are non zero, read the
--    mapping in the migration and make sure you agree with it.
SELECT lead_type::text AS lead_type, count(*) AS rows,
       count(*) FILTER (WHERE property_id IS NOT NULL) AS with_property
FROM   public.leads
GROUP  BY 1 ORDER BY 1;

-- 4. Anything still depending on the estate enums. If this returns rows,
--    the migration will stop rather than cascade through them.
SELECT t.typname AS enum_type, c.relname AS used_by_table, a.attname AS column_name
FROM   pg_type t
JOIN   pg_attribute a ON a.atttypid = t.oid
JOIN   pg_class c     ON c.oid = a.attrelid
JOIN   pg_namespace n ON n.oid = c.relnamespace
WHERE  t.typname IN ('property_type','property_status','listing_type','tenure_type','epc_rating')
  AND  n.nspname = 'public' AND a.attnum > 0 AND NOT a.attisdropped
ORDER  BY 1, 2;

-- 5. Storage that will be deleted.
SELECT b.id AS bucket, count(o.id) AS objects
FROM   storage.buckets b
LEFT   JOIN storage.objects o ON o.bucket_id = b.id
WHERE  b.id IN ('development-images','showcase-media')
GROUP  BY b.id;
