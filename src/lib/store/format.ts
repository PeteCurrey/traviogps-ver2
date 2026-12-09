import type { CartLine, StoreProduct, SubscriptionInterval } from "./types";

/** Money is always integer pence internally; only format at the edges. */
export function formatPrice(pence: number | null | undefined, opts?: { showFree?: boolean }): string {
  if (pence === null || pence === undefined) return "\u2013";
  if (pence === 0 && opts?.showFree) return "Free";
  const pounds = pence / 100;
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    minimumFractionDigits: pounds % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pounds);
}

export function formatInterval(interval: SubscriptionInterval | null | undefined): string {
  return interval === "month" ? "per month" : "per year";
}

export function discountPercent(price: number, compareAt: number | null | undefined): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export type StockState = "in_stock" | "low_stock" | "out_of_stock" | "made_to_order" | "backorder";

export function stockState(product: Pick<StoreProduct,
  "track_inventory" | "stock_quantity" | "low_stock_threshold" | "allow_backorder">): StockState {
  if (!product.track_inventory) return "made_to_order";
  if (product.stock_quantity <= 0) return product.allow_backorder ? "backorder" : "out_of_stock";
  if (product.stock_quantity <= product.low_stock_threshold) return "low_stock";
  return "in_stock";
}

export function stockLabel(product: Parameters<typeof stockState>[0]): string {
  switch (stockState(product)) {
    case "made_to_order":
      return "Available to order";
    case "out_of_stock":
      return "Out of stock";
    case "backorder":
      return "On backorder";
    case "low_stock":
      return `Only ${product.stock_quantity} left`;
    default:
      return "In stock";
  }
}

export function isPurchasable(product: Parameters<typeof stockState>[0]): boolean {
  return stockState(product) !== "out_of_stock";
}

/** Price shown on a card: the cheapest active variant, or the product price. */
export function displayPrice(product: StoreProduct): number {
  const active = (product.variants ?? []).filter((v) => v.is_active);
  if (active.length === 0) return product.price_pence;
  return Math.min(...active.map((v) => v.price_pence));
}

export function hasPriceRange(product: StoreProduct): boolean {
  const active = (product.variants ?? []).filter((v) => v.is_active);
  if (active.length < 2) return false;
  return new Set(active.map((v) => v.price_pence)).size > 1;
}

export const cartSubtotal = (lines: CartLine[]): number =>
  lines.reduce((sum, l) => sum + l.pricePence * l.quantity, 0);

export const cartCount = (lines: CartLine[]): number =>
  lines.reduce((sum, l) => sum + l.quantity, 0);

/** Total ongoing cost, normalised to a yearly figure for comparison. */
export function cartSubscriptionTotals(lines: CartLine[]): { monthly: number; yearly: number } {
  let monthly = 0;
  let yearly = 0;
  for (const l of lines) {
    const amount = (l.subscriptionPricePence ?? 0) * l.quantity;
    if (!amount) continue;
    if (l.subscriptionInterval === "month") monthly += amount;
    else yearly += amount;
  }
  return { monthly, yearly };
}

export const FITTING_LABELS: Record<string, string> = {
  professional: "Professional fitting",
  "self-fit": "Self-fit",
  "plug-and-play": "Plug & play",
};

export function fittingLabel(value: string | null | undefined): string {
  if (!value) return "\u2013";
  return FITTING_LABELS[value] ?? value;
}
