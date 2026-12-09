/**
 * Store data access.
 *
 * Reads go through Supabase with the anon key under RLS (active catalogue rows
 * are world-readable). Writes that must not be trusted to the client, such as placing
 * an order, validating a discount or adjusting stock, go through SECURITY
 * DEFINER functions so prices and stock levels are resolved on the server.
 *
 * If the store migration has not been applied yet, catalogue reads fall back to
 * the bundled seed catalogue so `/store` still renders. `source` on the result
 * says which happened, and the admin dashboard surfaces it.
 */

import { db, isMissingStoreSchema } from "./client";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./catalog-seed";
import type {
  Address,
  FulfilmentMethod,
  StoreCategory,
  StoreOrder,
  StoreOrderItem,
  StoreProduct,
  StoreReview,
  StoreSettings,
  VehicleDetails,
} from "./types";

/** Supabase and fetch errors serialise to `{}`, which tells nobody anything. */
function describeError(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  const e = error as { message?: string; code?: string; details?: string } | null;
  if (e && (e.message || e.code)) {
    return [e.code && `[${e.code}]`, e.message, e.details].filter(Boolean).join(" ");
  }
  return String(error);
}

export const DEFAULT_SETTINGS: StoreSettings = {
  id: true,
  currency: "GBP",
  vat_rate: 0.2,
  standard_shipping_pence: 495,
  express_shipping_pence: 995,
  free_shipping_threshold_pence: 15000,
  announcement:
    "Free next-day delivery on orders over £150 · Thatcham-approved fitting nationwide",
  is_checkout_enabled: true,
};

export interface Catalog {
  products: StoreProduct[];
  categories: StoreCategory[];
  settings: StoreSettings;
  /** "database" once the migration is applied and rows exist. */
  source: "database" | "seed";
  /** Set when the fallback kicked in, so the admin can explain why. */
  notice?: string;
}

const PRODUCT_SELECT = `
  *,
  images:store_product_images(*),
  variants:store_product_variants(*)
`;

const normaliseProduct = (row: Record<string, unknown>): StoreProduct => {
  const p = row as unknown as StoreProduct;
  return {
    ...p,
    features: Array.isArray(p.features) ? p.features : [],
    specs: Array.isArray(p.specs) ? p.specs : [],
    in_the_box: Array.isArray(p.in_the_box) ? p.in_the_box : [],
    vehicle_types: p.vehicle_types ?? [],
    connectivity: p.connectivity ?? [],
    tags: p.tags ?? [],
    images: [...(p.images ?? [])].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.display_order - b.display_order
    ),
    variants: [...(p.variants ?? [])]
      .filter((v) => v.is_active)
      .sort((a, b) => a.display_order - b.display_order),
  };
};

const seedCatalog = (notice: string): Catalog => ({
  products: SEED_PRODUCTS,
  categories: SEED_CATEGORIES,
  settings: DEFAULT_SETTINGS,
  source: "seed",
  notice,
});

/**
 * Loads the whole active catalogue. Call it once per page and query it with
 * `queryCatalog`. See the note at the top of `catalog.ts`.
 */
export async function fetchCatalog(): Promise<Catalog> {
  try {
    const [products, categories, settings] = await Promise.all([
      db.from("store_products").select(PRODUCT_SELECT).eq("is_active", true).order("display_order"),
      db.from("store_categories").select("*").eq("is_active", true).order("display_order"),
      db.from("store_settings").select("*").limit(1).maybeSingle(),
    ]);

    if (products.error) {
      if (isMissingStoreSchema(products.error)) {
        return seedCatalog(
          "The store tables do not exist yet. Showing the bundled sample catalogue. Apply supabase/migrations/20261209140000_store_ecommerce_schema.sql to go live."
        );
      }
      throw products.error;
    }

    const rows = (products.data ?? []) as Record<string, unknown>[];
    if (rows.length === 0) {
      return seedCatalog(
        "No products in the database yet. Showing the bundled sample catalogue. Add your first product, or run the seed migration."
      );
    }

    return {
      products: rows.map(normaliseProduct),
      categories: (categories.data ?? []) as StoreCategory[],
      settings: ((settings.data as StoreSettings | null) ?? DEFAULT_SETTINGS),
      source: "database",
    };
  } catch (error) {
    console.error("[store] catalogue load failed, using seed catalogue:", describeError(error));
    return seedCatalog("Could not reach the database. Showing the bundled sample catalogue.");
  }
}

export async function fetchProductBySlug(slug: string): Promise<StoreProduct | null> {
  try {
    const { data, error } = await db
      .from("store_products")
      .select(`${PRODUCT_SELECT}, category:store_categories(id, slug, name, parent_id)`)
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();

    if (error && !isMissingStoreSchema(error)) throw error;
    if (data) return normaliseProduct(data as Record<string, unknown>);
  } catch (error) {
    console.error("[store] product load failed, trying seed catalogue:", describeError(error));
  }

  const seeded = SEED_PRODUCTS.find((p) => p.slug === slug);
  if (!seeded) return null;
  const category = SEED_CATEGORIES.find((c) => c.id === seeded.category_id) ?? null;
  return {
    ...seeded,
    category: category
      ? { id: category.id, slug: category.slug, name: category.name, parent_id: category.parent_id }
      : null,
  };
}

/** Server-side category lookup, used for page metadata. */
export async function fetchCategoryBySlug(slug: string): Promise<StoreCategory | null> {
  try {
    const { data, error } = await db
      .from("store_categories")
      .select("*")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    if (error && !isMissingStoreSchema(error)) throw error;
    if (data) return data as StoreCategory;
  } catch (error) {
    console.error("[store] category load failed, trying seed catalogue:", describeError(error));
  }
  return SEED_CATEGORIES.find((c) => c.slug === slug) ?? null;
}

export async function fetchProductReviews(productId: string): Promise<StoreReview[]> {
  try {
    const { data, error } = await db
      .from("store_reviews")
      .select("*")
      .eq("product_id", productId)
      .eq("is_published", true)
      .order("created_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as StoreReview[];
  } catch {
    return [];
  }
}

/**
 * The newest published reviews across the whole catalogue, for the
 * storefront. Returns an empty list when there are none, and the storefront
 * leaves its proof section out entirely rather than showing placeholders.
 */
export async function fetchLatestReviews(limit = 3): Promise<StoreReview[]> {
  try {
    const { data, error } = await db
      .from("store_reviews")
      .select("*")
      .eq("is_published", true)
      .not("body", "is", null)
      .order("created_at", { ascending: false })
      .limit(limit);
    if (error) throw error;
    return (data ?? []) as StoreReview[];
  } catch {
    return [];
  }
}

export async function submitReview(input: {
  productId: string;
  authorName: string;
  authorVehicle?: string;
  rating: number;
  title?: string;
  body?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const { error } = await db.from("store_reviews").insert({
    product_id: input.productId,
    author_name: input.authorName,
    author_vehicle: input.authorVehicle || null,
    rating: input.rating,
    title: input.title || null,
    body: input.body || null,
    is_published: false,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

export interface DiscountResult {
  valid: boolean;
  reason?: string;
  code?: string;
  kind?: "percent" | "fixed" | "free_shipping";
  value?: number;
  discount_pence?: number;
  description?: string;
}

export async function validateDiscount(code: string, subtotalPence: number): Promise<DiscountResult> {
  const { data, error } = await db.rpc("store_validate_discount", {
    p_code: code,
    p_subtotal_pence: subtotalPence,
  });
  if (error) return { valid: false, reason: "Discount codes are unavailable right now." };
  return (data ?? { valid: false, reason: "That code is not recognised." }) as DiscountResult;
}

export interface PlaceOrderInput {
  customer: { name: string; email: string; phone?: string };
  billing_address: Address;
  shipping_address: Address;
  vehicle_details?: VehicleDetails;
  fulfilment_method: FulfilmentMethod;
  shipping_option?: "standard" | "express";
  fitting_preference?: string;
  discount_code?: string | null;
  customer_note?: string;
  items: { product_id: string; variant_id: string | null; quantity: number }[];
}

export interface PlaceOrderResult {
  ok: boolean;
  error?: string;
  order_number?: string;
  order_id?: string;
  items_subtotal_pence?: number;
  shipping_pence?: number;
  discount_pence?: number;
  vat_pence?: number;
  total_pence?: number;
}

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const { data, error } = await db.rpc("store_place_order", { p_payload: input });
  if (error) {
    console.error("[store] place order failed:", describeError(error));
    return {
      ok: false,
      error: isMissingStoreSchema(error)
        ? "The store is not connected to its database yet, so orders cannot be taken. Apply the store migration to enable checkout."
        : "We could not place that order. Please try again, or call 0330 060 0499.",
    };
  }
  return (data ?? { ok: false, error: "Unexpected response from the server." }) as PlaceOrderResult;
}

export async function lookupOrder(
  orderNumber: string,
  email: string
): Promise<{ ok: boolean; error?: string; order?: StoreOrder; items?: StoreOrderItem[] }> {
  const { data, error } = await db.rpc("store_lookup_order", {
    p_order_number: orderNumber,
    p_email: email,
  });
  if (error) return { ok: false, error: "Order lookup is unavailable right now." };
  return (data ?? { ok: false, error: "No order found for those details." }) as {
    ok: boolean;
    error?: string;
    order?: StoreOrder;
    items?: StoreOrderItem[];
  };
}
