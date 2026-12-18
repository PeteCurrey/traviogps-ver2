/**
 * Generates the store seed migration from src/lib/store/catalog-seed.ts
 * so the TypeScript catalogue and the SQL seed can never drift apart.
 *
 *   node scripts/generate-store-seed.mjs
 */
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const OUT = join(root, "supabase/migrations/20261209140100_store_seed_catalogue.sql");

// The seed file is plain data with `import type` only, so transpiling it with
// the project's own TypeScript and evaluating the result keeps this script
// honest without adding a build step.
const require = createRequire(import.meta.url);
const ts = require("typescript");

const src = readFileSync(join(root, "src/lib/store/catalog-seed.ts"), "utf8");
const js = ts.transpileModule(src, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const exportsObj = {};
new Function("exports", "require", js)(exportsObj, () => ({}));
const { SEED_CATEGORIES, SEED_PRODUCTS } = exportsObj;

const q = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
  return `'${String(v).replace(/'/g, "''")}'`;
};
const jsonb = (v) => `${q(JSON.stringify(v ?? []))}::jsonb`;
const textArr = (v) =>
  !v || v.length === 0 ? "'{}'::text[]" : `ARRAY[${v.map(q).join(",")}]::text[]`;

const lines = [];
lines.push(`-- =====================================================================
-- Travio Store — seed catalogue
-- =====================================================================
-- GENERATED FILE — do not edit by hand.
-- Source: src/lib/store/catalog-seed.ts
-- Regenerate: node scripts/generate-store-seed.mjs
--
-- Idempotent: re-running updates the seeded rows and leaves anything the
-- team has added through the admin dashboard untouched.
-- =====================================================================
`);

lines.push("-- Categories ---------------------------------------------------------");
for (const c of SEED_CATEGORIES) {
  lines.push(`INSERT INTO public.store_categories
  (id, parent_id, slug, name, headline, description, image_url, icon, display_order, is_active, is_featured, seo_title, seo_description)
VALUES (${[
    q(c.id),
    q(c.parent_id),
    q(c.slug),
    q(c.name),
    q(c.headline),
    q(c.description),
    q(c.image_url),
    q(c.icon),
    c.display_order,
    q(c.is_active),
    q(c.is_featured),
    q(c.seo_title),
    q(c.seo_description),
  ].join(", ")})
ON CONFLICT (id) DO UPDATE SET
  parent_id = EXCLUDED.parent_id, slug = EXCLUDED.slug, name = EXCLUDED.name,
  headline = EXCLUDED.headline, description = EXCLUDED.description,
  image_url = EXCLUDED.image_url, icon = EXCLUDED.icon,
  display_order = EXCLUDED.display_order, seo_title = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description;
`);
}

lines.push("\n-- Products -----------------------------------------------------------");
for (const p of SEED_PRODUCTS) {
  lines.push(`INSERT INTO public.store_products
  (id, slug, name, subtitle, brand, sku, category_id, short_description, description,
   features, specs, in_the_box, price_pence, compare_at_price_pence, cost_pence,
   subscription_required, subscription_price_pence, subscription_interval,
   installation_required, installation_price_pence, thatcham_category, fitting_type,
   vehicle_types, connectivity, tags, badge, track_inventory, stock_quantity,
   low_stock_threshold, allow_backorder, weight_grams, rating, review_count,
   is_active, is_featured, is_new, display_order, seo_title, seo_description)
VALUES (${[
    q(p.id),
    q(p.slug),
    q(p.name),
    q(p.subtitle),
    q(p.brand),
    q(p.sku),
    q(p.category_id),
    q(p.short_description),
    q(p.description),
    jsonb(p.features),
    jsonb(p.specs),
    jsonb(p.in_the_box),
    p.price_pence,
    q(p.compare_at_price_pence),
    q(p.cost_pence),
    q(p.subscription_required),
    q(p.subscription_price_pence),
    q(p.subscription_interval),
    q(p.installation_required),
    q(p.installation_price_pence),
    q(p.thatcham_category),
    q(p.fitting_type),
    textArr(p.vehicle_types),
    textArr(p.connectivity),
    textArr(p.tags),
    q(p.badge),
    q(p.track_inventory),
    p.stock_quantity,
    p.low_stock_threshold,
    q(p.allow_backorder),
    q(p.weight_grams),
    q(p.rating),
    p.review_count,
    q(p.is_active),
    q(p.is_featured),
    q(p.is_new),
    p.display_order,
    q(p.seo_title),
    q(p.seo_description),
  ].join(", ")})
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
`);

  for (const v of p.variants ?? []) {
    lines.push(`INSERT INTO public.store_product_variants
  (id, product_id, name, option_label, sku, price_pence, compare_at_price_pence,
   stock_quantity, track_inventory, display_order, is_active)
VALUES (${[
      q(v.id),
      q(p.id),
      q(v.name),
      q(v.option_label),
      q(v.sku),
      v.price_pence,
      q(v.compare_at_price_pence),
      v.stock_quantity,
      q(v.track_inventory),
      v.display_order,
      q(v.is_active),
    ].join(", ")})
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name, price_pence = EXCLUDED.price_pence,
  compare_at_price_pence = EXCLUDED.compare_at_price_pence,
  track_inventory = EXCLUDED.track_inventory,
  display_order = EXCLUDED.display_order, is_active = EXCLUDED.is_active;
`);
  }
}

lines.push(`
-- Launch discount code -----------------------------------------------
INSERT INTO public.store_discount_codes (code, description, kind, value, min_subtotal_pence, is_active)
VALUES ('TRAVIO10', '10% off your first order', 'percent', 10, 10000, TRUE)
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.store_discount_codes (code, description, kind, value, min_subtotal_pence, is_active)
VALUES ('FREEFIT', 'Free delivery on any order', 'free_shipping', 0, 0, TRUE)
ON CONFLICT (code) DO NOTHING;
`);

writeFileSync(OUT, lines.join("\n"));
console.log(
  `Wrote ${OUT}\n  ${SEED_CATEGORIES.length} categories, ${SEED_PRODUCTS.length} products, ` +
    `${SEED_PRODUCTS.reduce((n, p) => n + (p.variants?.length ?? 0), 0)} variants`
);
