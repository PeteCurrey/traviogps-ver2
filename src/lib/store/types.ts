/**
 * Store domain types.
 *
 * These mirror the tables created in
 * `supabase/migrations/20261209140000_store_ecommerce_schema.sql`.
 * They live here rather than in the generated `integrations/supabase/types.ts`
 * so that regenerating that file never clobbers the store, and so the store
 * can be reasoned about on its own.
 *
 * All money is integer pence (GBP), VAT inclusive.
 */

export type SubscriptionInterval = "month" | "year";
export type FittingType = "professional" | "self-fit" | "plug-and-play";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "processing"
  | "awaiting_fitting"
  | "shipped"
  | "completed"
  | "cancelled"
  | "refunded";

export type PaymentStatus =
  | "unpaid"
  | "authorised"
  | "paid"
  | "partially_refunded"
  | "refunded"
  | "failed";

export type FulfilmentMethod = "delivery" | "mobile_fitting" | "workshop_fitting";
export type DiscountKind = "percent" | "fixed" | "free_shipping";

export interface SpecRow {
  label: string;
  value: string;
}

export interface StoreCategory {
  id: string;
  parent_id: string | null;
  slug: string;
  name: string;
  headline: string | null;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  display_order: number;
  is_active: boolean;
  is_featured: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface StoreProductImage {
  id: string;
  product_id: string;
  url: string;
  alt: string | null;
  display_order: number;
  is_primary: boolean;
}

export interface StoreProductVariant {
  id: string;
  product_id: string;
  name: string;
  option_label: string | null;
  sku: string | null;
  price_pence: number;
  compare_at_price_pence: number | null;
  stock_quantity: number;
  track_inventory: boolean;
  display_order: number;
  is_active: boolean;
}

export interface StoreProduct {
  id: string;
  slug: string;
  name: string;
  subtitle: string | null;
  brand: string | null;
  sku: string | null;
  category_id: string | null;

  short_description: string | null;
  description: string | null;
  features: string[];
  specs: SpecRow[];
  in_the_box: string[];

  price_pence: number;
  compare_at_price_pence: number | null;
  cost_pence: number | null;

  subscription_required: boolean;
  subscription_price_pence: number | null;
  subscription_interval: SubscriptionInterval | null;

  installation_required: boolean;
  installation_price_pence: number | null;

  thatcham_category: string | null;
  fitting_type: FittingType | null;
  vehicle_types: string[];
  connectivity: string[];
  tags: string[];
  badge: string | null;

  track_inventory: boolean;
  stock_quantity: number;
  low_stock_threshold: number;
  allow_backorder: boolean;
  weight_grams: number | null;

  rating: number | null;
  review_count: number;

  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  display_order: number;

  seo_title: string | null;
  seo_description: string | null;
  created_at?: string;
  updated_at?: string;

  /** Joined in by the data layer. */
  images?: StoreProductImage[];
  variants?: StoreProductVariant[];
  category?: Pick<StoreCategory, "id" | "slug" | "name" | "parent_id"> | null;
}

export interface StoreReview {
  id: string;
  product_id: string;
  author_name: string;
  author_vehicle: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified: boolean;
  is_published: boolean;
  created_at: string;
}

export interface StoreDiscountCode {
  id: string;
  code: string;
  description: string | null;
  kind: DiscountKind;
  value: number;
  min_subtotal_pence: number;
  usage_limit: number | null;
  times_used: number;
  starts_at: string | null;
  ends_at: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface Address {
  line1?: string;
  line2?: string;
  city?: string;
  county?: string;
  postcode?: string;
  country?: string;
}

export interface VehicleDetails {
  registration?: string;
  make?: string;
  model?: string;
  year?: string;
  notes?: string;
}

export interface StoreOrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  name: string;
  variant_name: string | null;
  sku: string | null;
  image_url: string | null;
  unit_price_pence: number;
  quantity: number;
  line_total_pence: number;
  meta: Record<string, unknown>;
  created_at: string;
}

export interface StoreOrder {
  id: string;
  order_number: string;
  user_id: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string | null;
  payment_reference: string | null;

  customer_name: string;
  email: string;
  phone: string | null;
  billing_address: Address;
  shipping_address: Address;
  vehicle_details: VehicleDetails;

  fulfilment_method: FulfilmentMethod;
  fitting_preference: string | null;

  items_subtotal_pence: number;
  shipping_pence: number;
  discount_pence: number;
  total_pence: number;
  vat_pence: number;
  currency: string;
  discount_code: string | null;

  customer_note: string | null;
  internal_note: string | null;
  tracking_number: string | null;
  carrier: string | null;

  placed_at: string;
  paid_at: string | null;
  shipped_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;

  items?: StoreOrderItem[];
}

export interface StoreSettings {
  id: boolean;
  currency: string;
  vat_rate: number;
  standard_shipping_pence: number;
  express_shipping_pence: number;
  free_shipping_threshold_pence: number;
  announcement: string | null;
  is_checkout_enabled: boolean;
}

export interface InventoryMovement {
  id: string;
  product_id: string | null;
  variant_id: string | null;
  delta: number;
  reason: "manual" | "order" | "restock" | "return" | "damaged" | "correction" | "cancellation";
  order_id: string | null;
  note: string | null;
  created_by: string | null;
  created_at: string;
}

/** A line in the basket, as held in localStorage. */
export interface CartLine {
  productId: string;
  variantId: string | null;
  slug: string;
  name: string;
  variantName: string | null;
  pricePence: number;
  imageUrl: string | null;
  quantity: number;
  /** Shown in the basket so customers see the ongoing cost up front. */
  subscriptionPricePence?: number | null;
  subscriptionInterval?: SubscriptionInterval | null;
  requiresInstallation?: boolean;
  /**
   * Carried on the line so the checkout can apply the self-fit rule without
   * re-fetching the catalogue. A line stored before these were added reads as
   * undefined, which `canSelfFit` treats as professional: the cautious way
   * round, since the cost of wrongly offering self-fit on an insurance-approved
   * tracker is a customer whose claim is refused.
   */
  thatchamCategory?: string | null;
  fittingType?: FittingType | null;
  maxQuantity?: number | null;
}
