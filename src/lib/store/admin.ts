/**
 * Admin-side store data access. Every call here runs as a signed-in staff user
 * and is gated by the "Staff manage ..." RLS policies.
 */

import { db, isMissingStoreSchema } from "./client";
import type {
  InventoryMovement,
  StoreCategory,
  StoreDiscountCode,
  StoreOrder,
  StoreOrderItem,
  StoreProduct,
  StoreProductImage,
  StoreProductVariant,
  StoreReview,
  StoreSettings,
  OrderStatus,
  PaymentStatus,
} from "./types";
import { DEFAULT_SETTINGS } from "./queries";

export class StoreSchemaMissingError extends Error {
  constructor() {
    super(
      "The store tables have not been created yet. Apply supabase/migrations/20261209140000_store_ecommerce_schema.sql to your Supabase project."
    );
    this.name = "StoreSchemaMissingError";
  }
}

function assertOk(error: unknown) {
  if (!error) return;
  if (isMissingStoreSchema(error)) throw new StoreSchemaMissingError();
  throw error;
}

// ---------------------------------------------------------------- products

export async function adminListProducts(): Promise<StoreProduct[]> {
  const { data, error } = await db
    .from("store_products")
    .select(
      `*, images:store_product_images(*), variants:store_product_variants(*),
       category:store_categories(id, slug, name, parent_id)`
    )
    .order("display_order");
  assertOk(error);
  return (data ?? []) as StoreProduct[];
}

export async function adminGetProduct(id: string): Promise<StoreProduct | null> {
  const { data, error } = await db
    .from("store_products")
    .select(`*, images:store_product_images(*), variants:store_product_variants(*)`)
    .eq("id", id)
    .maybeSingle();
  assertOk(error);
  return (data as StoreProduct) ?? null;
}

/** Columns the product editor owns. Anything else is left to the database. */
const PRODUCT_FIELDS = [
  "slug",
  "name",
  "subtitle",
  "brand",
  "sku",
  "category_id",
  "short_description",
  "description",
  "features",
  "specs",
  "in_the_box",
  "price_pence",
  "compare_at_price_pence",
  "cost_pence",
  "subscription_required",
  "subscription_price_pence",
  "subscription_interval",
  "installation_required",
  "installation_price_pence",
  "thatcham_category",
  "fitting_type",
  "vehicle_types",
  "connectivity",
  "tags",
  "badge",
  "track_inventory",
  "stock_quantity",
  "low_stock_threshold",
  "allow_backorder",
  "weight_grams",
  "is_active",
  "is_featured",
  "is_new",
  "display_order",
  "seo_title",
  "seo_description",
] as const;

const pickProductFields = (input: Partial<StoreProduct>) => {
  const out: Record<string, unknown> = {};
  for (const key of PRODUCT_FIELDS) {
    if (key in input) out[key] = (input as Record<string, unknown>)[key] ?? null;
  }
  // Required columns must not be nulled out by an empty form field.
  if (out.price_pence == null) out.price_pence = 0;
  if (out.features == null) out.features = [];
  if (out.specs == null) out.specs = [];
  if (out.in_the_box == null) out.in_the_box = [];
  if (out.vehicle_types == null) out.vehicle_types = [];
  if (out.connectivity == null) out.connectivity = [];
  if (out.tags == null) out.tags = [];
  if (out.track_inventory == null) out.track_inventory = true;
  if (out.stock_quantity == null) out.stock_quantity = 0;
  if (out.low_stock_threshold == null) out.low_stock_threshold = 5;
  return out;
};

export async function adminSaveProduct(input: Partial<StoreProduct>): Promise<StoreProduct> {
  const payload = pickProductFields(input);
  if (input.id) {
    const { data, error } = await db
      .from("store_products")
      .update(payload)
      .eq("id", input.id)
      .select()
      .single();
    assertOk(error);
    return data as StoreProduct;
  }
  const { data, error } = await db.from("store_products").insert(payload).select().single();
  assertOk(error);
  return data as StoreProduct;
}

export async function adminDeleteProduct(id: string): Promise<void> {
  const { error } = await db.from("store_products").delete().eq("id", id);
  assertOk(error);
}

export async function adminSetProductFlags(
  id: string,
  flags: Partial<Pick<StoreProduct, "is_active" | "is_featured" | "is_new">>
): Promise<void> {
  const { error } = await db.from("store_products").update(flags).eq("id", id);
  assertOk(error);
}

// ------------------------------------------------------------------ images

export async function adminAddProductImage(
  productId: string,
  url: string,
  alt: string | null,
  isPrimary: boolean,
  displayOrder: number
): Promise<StoreProductImage> {
  const { data, error } = await db
    .from("store_product_images")
    .insert({
      product_id: productId,
      url,
      alt,
      is_primary: isPrimary,
      display_order: displayOrder,
    })
    .select()
    .single();
  assertOk(error);
  return data as StoreProductImage;
}

export async function adminDeleteProductImage(id: string): Promise<void> {
  const { error } = await db.from("store_product_images").delete().eq("id", id);
  assertOk(error);
}

export async function adminSetPrimaryImage(productId: string, imageId: string): Promise<void> {
  await db.from("store_product_images").update({ is_primary: false }).eq("product_id", productId);
  const { error } = await db.from("store_product_images").update({ is_primary: true }).eq("id", imageId);
  assertOk(error);
}

/** Uploads to the public `store-products` bucket and returns the public URL. */
export async function adminUploadProductImage(file: File, productSlug: string): Promise<string> {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${productSlug || "product"}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await db.storage.from("store-products").upload(path, file, {
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
  const { data } = db.storage.from("store-products").getPublicUrl(path);
  return data.publicUrl as string;
}

// ---------------------------------------------------------------- variants

export async function adminSaveVariant(
  productId: string,
  variant: Partial<StoreProductVariant>
): Promise<StoreProductVariant> {
  const payload = {
    product_id: productId,
    name: variant.name ?? "Option",
    option_label: variant.option_label ?? null,
    sku: variant.sku ?? null,
    price_pence: variant.price_pence ?? 0,
    compare_at_price_pence: variant.compare_at_price_pence ?? null,
    stock_quantity: variant.stock_quantity ?? 0,
    track_inventory: variant.track_inventory ?? true,
    display_order: variant.display_order ?? 0,
    is_active: variant.is_active ?? true,
  };
  if (variant.id) {
    const { data, error } = await db
      .from("store_product_variants")
      .update(payload)
      .eq("id", variant.id)
      .select()
      .single();
    assertOk(error);
    return data as StoreProductVariant;
  }
  const { data, error } = await db.from("store_product_variants").insert(payload).select().single();
  assertOk(error);
  return data as StoreProductVariant;
}

export async function adminDeleteVariant(id: string): Promise<void> {
  const { error } = await db.from("store_product_variants").delete().eq("id", id);
  assertOk(error);
}

// -------------------------------------------------------------- categories

export async function adminListCategories(): Promise<StoreCategory[]> {
  const { data, error } = await db.from("store_categories").select("*").order("display_order");
  assertOk(error);
  return (data ?? []) as StoreCategory[];
}

export async function adminSaveCategory(input: Partial<StoreCategory>): Promise<StoreCategory> {
  const payload = {
    parent_id: input.parent_id || null,
    slug: input.slug,
    name: input.name,
    headline: input.headline || null,
    description: input.description || null,
    image_url: input.image_url || null,
    icon: input.icon || null,
    display_order: input.display_order ?? 0,
    is_active: input.is_active ?? true,
    is_featured: input.is_featured ?? false,
    seo_title: input.seo_title || null,
    seo_description: input.seo_description || null,
  };
  if (input.id) {
    const { data, error } = await db
      .from("store_categories")
      .update(payload)
      .eq("id", input.id)
      .select()
      .single();
    assertOk(error);
    return data as StoreCategory;
  }
  const { data, error } = await db.from("store_categories").insert(payload).select().single();
  assertOk(error);
  return data as StoreCategory;
}

export async function adminDeleteCategory(id: string): Promise<void> {
  const { error } = await db.from("store_categories").delete().eq("id", id);
  assertOk(error);
}

// ------------------------------------------------------------------ orders

export interface OrderFilters {
  status?: OrderStatus | "all";
  paymentStatus?: PaymentStatus | "all";
  search?: string;
}

export async function adminListOrders(filters: OrderFilters = {}): Promise<StoreOrder[]> {
  let query = db
    .from("store_orders")
    .select("*, items:store_order_items(*)")
    .order("placed_at", { ascending: false })
    .limit(500);

  if (filters.status && filters.status !== "all") query = query.eq("status", filters.status);
  if (filters.paymentStatus && filters.paymentStatus !== "all")
    query = query.eq("payment_status", filters.paymentStatus);
  if (filters.search?.trim()) {
    const term = `%${filters.search.trim()}%`;
    query = query.or(
      `order_number.ilike.${term},email.ilike.${term},customer_name.ilike.${term}`
    );
  }

  const { data, error } = await query;
  assertOk(error);
  return (data ?? []) as StoreOrder[];
}

export async function adminGetOrder(id: string): Promise<StoreOrder | null> {
  const { data, error } = await db
    .from("store_orders")
    .select("*, items:store_order_items(*)")
    .eq("id", id)
    .maybeSingle();
  assertOk(error);
  return (data as StoreOrder) ?? null;
}

export async function adminUpdateOrder(
  id: string,
  patch: Partial<
    Pick<
      StoreOrder,
      | "status"
      | "payment_status"
      | "payment_method"
      | "payment_reference"
      | "internal_note"
      | "tracking_number"
      | "carrier"
      | "fitting_preference"
    >
  >
): Promise<void> {
  const stamped: Record<string, unknown> = { ...patch };
  if (patch.payment_status === "paid") stamped.paid_at = new Date().toISOString();
  if (patch.status === "shipped") stamped.shipped_at = new Date().toISOString();
  if (patch.status === "completed") stamped.completed_at = new Date().toISOString();

  const { error } = await db.from("store_orders").update(stamped).eq("id", id);
  assertOk(error);
}

/**
 * Cancelling an order puts its stock back and records why, so the movement
 * ledger always explains the current stock level.
 */
export async function adminCancelOrder(order: StoreOrder, restock: boolean): Promise<void> {
  await adminUpdateOrder(order.id, { status: "cancelled" });
  if (!restock) return;
  for (const item of order.items ?? []) {
    if (!item.product_id) continue;
    await db.rpc("store_adjust_stock", {
      p_product_id: item.product_id,
      p_variant_id: item.variant_id,
      p_delta: item.quantity,
      p_reason: "cancellation",
      p_note: `Order ${order.order_number} cancelled`,
    });
  }
}

// --------------------------------------------------------------- inventory

export async function adminAdjustStock(input: {
  productId: string;
  variantId?: string | null;
  delta: number;
  reason?: InventoryMovement["reason"];
  note?: string;
}): Promise<{ ok: boolean; error?: string; stock_quantity?: number }> {
  const { data, error } = await db.rpc("store_adjust_stock", {
    p_product_id: input.productId,
    p_variant_id: input.variantId ?? null,
    p_delta: input.delta,
    p_reason: input.reason ?? "manual",
    p_note: input.note ?? null,
  });
  if (error) {
    if (isMissingStoreSchema(error)) throw new StoreSchemaMissingError();
    return { ok: false, error: error.message };
  }
  return data as { ok: boolean; error?: string; stock_quantity?: number };
}

export async function adminListMovements(limit = 100): Promise<InventoryMovement[]> {
  const { data, error } = await db
    .from("store_inventory_movements")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  assertOk(error);
  return (data ?? []) as InventoryMovement[];
}

// --------------------------------------------------------------- discounts

export async function adminListDiscounts(): Promise<StoreDiscountCode[]> {
  const { data, error } = await db
    .from("store_discount_codes")
    .select("*")
    .order("created_at", { ascending: false });
  assertOk(error);
  return (data ?? []) as StoreDiscountCode[];
}

export async function adminSaveDiscount(input: Partial<StoreDiscountCode>): Promise<StoreDiscountCode> {
  const payload = {
    code: (input.code ?? "").trim().toUpperCase(),
    description: input.description || null,
    kind: input.kind ?? "percent",
    value: input.value ?? 0,
    min_subtotal_pence: input.min_subtotal_pence ?? 0,
    usage_limit: input.usage_limit ?? null,
    starts_at: input.starts_at || null,
    ends_at: input.ends_at || null,
    is_active: input.is_active ?? true,
  };
  if (input.id) {
    const { data, error } = await db
      .from("store_discount_codes")
      .update(payload)
      .eq("id", input.id)
      .select()
      .single();
    assertOk(error);
    return data as StoreDiscountCode;
  }
  const { data, error } = await db.from("store_discount_codes").insert(payload).select().single();
  assertOk(error);
  return data as StoreDiscountCode;
}

export async function adminDeleteDiscount(id: string): Promise<void> {
  const { error } = await db.from("store_discount_codes").delete().eq("id", id);
  assertOk(error);
}

// ----------------------------------------------------------------- reviews

export async function adminListReviews(): Promise<StoreReview[]> {
  const { data, error } = await db
    .from("store_reviews")
    .select("*")
    .order("created_at", { ascending: false });
  assertOk(error);
  return (data ?? []) as StoreReview[];
}

export async function adminSetReviewPublished(id: string, isPublished: boolean): Promise<void> {
  const { error } = await db.from("store_reviews").update({ is_published: isPublished }).eq("id", id);
  assertOk(error);
}

export async function adminDeleteReview(id: string): Promise<void> {
  const { error } = await db.from("store_reviews").delete().eq("id", id);
  assertOk(error);
}

// ---------------------------------------------------------------- settings

export async function adminGetSettings(): Promise<StoreSettings> {
  const { data, error } = await db.from("store_settings").select("*").limit(1).maybeSingle();
  assertOk(error);
  return (data as StoreSettings) ?? DEFAULT_SETTINGS;
}

export async function adminSaveSettings(input: Partial<StoreSettings>): Promise<void> {
  const payload = {
    id: true,
    currency: input.currency ?? "GBP",
    vat_rate: input.vat_rate ?? 0.2,
    standard_shipping_pence: input.standard_shipping_pence ?? 495,
    express_shipping_pence: input.express_shipping_pence ?? 995,
    free_shipping_threshold_pence: input.free_shipping_threshold_pence ?? 15000,
    announcement: input.announcement ?? null,
    is_checkout_enabled: input.is_checkout_enabled ?? true,
  };
  const { error } = await db.from("store_settings").upsert(payload, { onConflict: "id" });
  assertOk(error);
}

// --------------------------------------------------------------- dashboard

export interface StoreStats {
  revenuePence: number;
  revenue30dPence: number;
  orderCount: number;
  orderCount30d: number;
  averageOrderPence: number;
  unfulfilledCount: number;
  unpaidCount: number;
  productCount: number;
  activeProductCount: number;
  outOfStockCount: number;
  lowStockCount: number;
  stockValuePence: number;
  pendingReviewCount: number;
  revenueByDay: { date: string; revenuePence: number; orders: number }[];
  topProducts: { name: string; quantity: number; revenuePence: number }[];
  recentOrders: StoreOrder[];
}

const PAID_STATUSES = new Set(["paid", "partially_refunded", "authorised"]);

export async function adminLoadStats(): Promise<StoreStats> {
  const [orders, products, reviews] = await Promise.all([
    adminListOrders(),
    adminListProducts(),
    adminListReviews().catch(() => [] as StoreReview[]),
  ]);

  const now = Date.now();
  const cutoff30 = now - 30 * 24 * 60 * 60 * 1000;
  const counted = orders.filter((o) => o.status !== "cancelled");
  const paid = counted.filter((o) => PAID_STATUSES.has(o.payment_status));

  const revenuePence = paid.reduce((s, o) => s + o.total_pence, 0);
  const recent = paid.filter((o) => new Date(o.placed_at).getTime() >= cutoff30);
  const revenue30dPence = recent.reduce((s, o) => s + o.total_pence, 0);

  const byDay = new Map<string, { revenuePence: number; orders: number }>();
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(now - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    byDay.set(d, { revenuePence: 0, orders: 0 });
  }
  for (const o of recent) {
    const key = o.placed_at.slice(0, 10);
    const row = byDay.get(key);
    if (row) {
      row.revenuePence += o.total_pence;
      row.orders += 1;
    }
  }

  const productTotals = new Map<string, { quantity: number; revenuePence: number }>();
  for (const o of paid) {
    for (const item of o.items ?? []) {
      const row = productTotals.get(item.name) ?? { quantity: 0, revenuePence: 0 };
      row.quantity += item.quantity;
      row.revenuePence += item.line_total_pence;
      productTotals.set(item.name, row);
    }
  }

  const tracked = products.filter((p) => p.track_inventory);

  return {
    revenuePence,
    revenue30dPence,
    orderCount: counted.length,
    orderCount30d: counted.filter((o) => new Date(o.placed_at).getTime() >= cutoff30).length,
    averageOrderPence: paid.length ? Math.round(revenuePence / paid.length) : 0,
    unfulfilledCount: counted.filter((o) =>
      ["pending", "confirmed", "processing", "awaiting_fitting"].includes(o.status)
    ).length,
    unpaidCount: counted.filter((o) => o.payment_status === "unpaid").length,
    productCount: products.length,
    activeProductCount: products.filter((p) => p.is_active).length,
    outOfStockCount: tracked.filter((p) => p.stock_quantity <= 0).length,
    lowStockCount: tracked.filter(
      (p) => p.stock_quantity > 0 && p.stock_quantity <= p.low_stock_threshold
    ).length,
    stockValuePence: tracked.reduce((s, p) => s + p.stock_quantity * (p.cost_pence ?? 0), 0),
    pendingReviewCount: reviews.filter((r) => !r.is_published).length,
    revenueByDay: [...byDay.entries()].map(([date, v]) => ({ date, ...v })),
    topProducts: [...productTotals.entries()]
      .map(([name, v]) => ({ name, ...v }))
      .sort((a, b) => b.revenuePence - a.revenuePence)
      .slice(0, 8),
    recentOrders: orders.slice(0, 8),
  };
}

export type { StoreOrderItem };
