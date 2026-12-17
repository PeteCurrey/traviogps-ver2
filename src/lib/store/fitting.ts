/**
 * Installation booking: coverage, availability and holding a slot.
 *
 * Mirrors `supabase/migrations/20261217120000_fitting_booking.sql`. Reads go
 * through the anon key: coverage and blackouts are world-readable because the
 * checkout has to answer "do you even come to my postcode?" before anyone has
 * signed in. Counting free slots and taking one both go through SECURITY
 * DEFINER functions, so no visitor can read another customer's booking.
 *
 * Like the rest of the store layer, this degrades rather than breaks: if the
 * migration has not been applied, `coverageFor` reports unknown coverage and
 * the checkout falls back to asking for a preferred date in writing. That way
 * the store keeps taking orders either side of the migration.
 */

import { db } from "./client";
import type { StoreProduct } from "./types";

export type FittingWindow = "am" | "pm";

export interface FittingArea {
  id: string;
  slug: string;
  name: string;
  postcode_prefixes: string[];
  lead_time_days: number;
  booking_horizon_days: number;
  notes: string | null;
}

export interface FittingSlot {
  date: string;
  window: FittingWindow;
  slotsTotal: number;
  slotsFree: number;
}

export const WINDOW_LABELS: Record<FittingWindow, string> = {
  am: "Morning, 8am to 1pm",
  pm: "Afternoon, 12pm to 5pm",
};

/**
 * Whether this product may be fitted by the customer.
 *
 * The catalogue's `fitting_type` says what is physically possible. This says
 * what we are willing to sell, which is not the same thing for an
 * insurance-approved tracker: an insurer accepts a Thatcham S5 or S7
 * installation only with a certificate from a Thatcham-recognised engineer, so
 * a self-fitted one is worth nothing to the customer at the moment they need
 * it most. We therefore never offer self-fit on a product with a
 * `thatcham_category`, whatever its `fitting_type` claims.
 *
 * This is the rule the whole checkout hangs on, so it lives here rather than
 * being re-derived in the UI.
 */
export function canSelfFit(product: Pick<StoreProduct, "thatcham_category" | "fitting_type">): boolean {
  if (product.thatcham_category) return false;
  return product.fitting_type === "self-fit" || product.fitting_type === "plug-and-play";
}

/** Why self-fit is unavailable, for showing next to a disabled option. */
export function selfFitBlockedReason(
  product: Pick<StoreProduct, "thatcham_category" | "fitting_type">
): string | null {
  if (product.thatcham_category) {
    return `Thatcham ${product.thatcham_category} installations must be certified by a recognised engineer. A self-fitted one will not satisfy your insurer.`;
  }
  if (product.fitting_type === "professional") {
    return "This unit is hardwired and concealed, which needs an engineer.";
  }
  return null;
}

/** The outward code: the bit before the space. "sw1a 2aa" becomes "SW1A". */
export function outwardCode(postcode: string): string {
  return postcode.trim().toUpperCase().replace(/\s+/g, " ").split(" ")[0] ?? "";
}

/**
 * The letter prefix of an outward code, which is what areas are listed by.
 * "SW1A" gives "SW", "B15" gives "B".
 */
function areaLetters(outward: string): string {
  const m = outward.match(/^[A-Z]+/);
  return m ? m[0] : "";
}

export type Coverage =
  | { state: "covered"; area: FittingArea }
  | { state: "not-covered"; outward: string }
  | { state: "invalid" }
  /** The booking tables are not there yet. */
  | { state: "unknown" };

/**
 * Which fitting area covers this postcode.
 *
 * Prefixes are matched longest first, so a specific prefix beats a general
 * one: if 'SW1' is ever carved out into its own area, it wins over 'SW'
 * without the general entry having to change.
 */
export async function coverageFor(postcode: string): Promise<Coverage> {
  const outward = outwardCode(postcode);
  if (!/^[A-Z]{1,2}\d/.test(outward)) return { state: "invalid" };

  const { data, error } = await db
    .from("fitting_areas")
    .select("id, slug, name, postcode_prefixes, lead_time_days, booking_horizon_days, notes")
    .eq("is_active", true);

  if (error) return { state: "unknown" };

  const letters = areaLetters(outward);
  const areas = (data ?? []) as FittingArea[];

  let best: FittingArea | null = null;
  let bestLength = -1;
  for (const area of areas) {
    for (const prefix of area.postcode_prefixes ?? []) {
      const p = prefix.toUpperCase();
      // Match against the outward code for a specific prefix like 'SW1', and
      // against the letters alone for an area prefix like 'SW'.
      const hit = /\d/.test(p) ? outward.startsWith(p) : letters === p;
      if (hit && p.length > bestLength) {
        best = area;
        bestLength = p.length;
      }
    }
  }

  return best ? { state: "covered", area: best } : { state: "not-covered", outward };
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * Bookable slots for an area, from the end of its lead time to its horizon.
 * Returns only slots with at least one place free, so the calendar never
 * offers a date that would then be refused.
 */
export async function availableSlots(area: FittingArea): Promise<FittingSlot[]> {
  const from = new Date();
  from.setDate(from.getDate() + area.lead_time_days);
  const to = new Date();
  to.setDate(to.getDate() + area.booking_horizon_days);

  const { data, error } = await db.rpc("fitting_availability", {
    p_area_id: area.id,
    p_from: isoDate(from),
    p_to: isoDate(to),
  });

  if (error || !data) return [];

  return (data as Array<Record<string, unknown>>)
    .map((row) => ({
      date: String(row.on_date),
      window: String(row.window_code) as FittingWindow,
      slotsTotal: Number(row.slots_total ?? 0),
      slotsFree: Number(row.slots_free ?? 0),
    }))
    .filter((s) => s.slotsFree > 0);
}

export interface BookingRequest {
  areaId: string;
  date: string;
  window: FittingWindow;
  customerName: string;
  phone: string;
  email: string;
  address: Record<string, unknown>;
  postcode: string;
  vehicle: Record<string, unknown>;
  products: string;
  notes?: string;
  orderId?: string | null;
}

/**
 * One shape rather than a discriminated union, deliberately.
 *
 * tsconfig.app.json sets `strict: false`, which turns off strictNullChecks,
 * and without it TypeScript will not narrow a union on a boolean literal
 * discriminant: `if (!result.booked)` leaves the type as the whole union and
 * every field access is an error. A string discriminant still narrows, which
 * is why `Coverage` above is a union and this is not.
 */
export interface BookingResult {
  booked: boolean;
  /** Set when booked. */
  bookingId?: string;
  /** Set when not booked: what to tell the customer. */
  reason?: string;
  /** Set when not booked because somebody else took the slot first. */
  slotTaken?: boolean;
}

/**
 * Hold a slot.
 *
 * The database decides, not this function: capacity is re-checked inside an
 * advisory lock, so a slot that two people reach at once goes to one of them
 * and the other is told plainly rather than being quietly overbooked.
 */
export async function bookSlot(req: BookingRequest): Promise<BookingResult> {
  const { data, error } = await db.rpc("book_fitting_slot", {
    p_area_id: req.areaId,
    p_date: req.date,
    p_window: req.window,
    p_customer_name: req.customerName,
    p_phone: req.phone,
    p_email: req.email,
    p_address: req.address,
    p_postcode: req.postcode,
    p_vehicle: req.vehicle,
    p_products: req.products,
    p_notes: req.notes ?? null,
    p_order_id: req.orderId ?? null,
  });

  if (error) {
    const taken = error.code === "23505" || /just been taken/i.test(error.message ?? "");
    return {
      booked: false,
      slotTaken: taken,
      reason: taken
        ? "That slot was taken while you were filling this in. Please pick another."
        : error.message || "We could not hold that slot.",
    };
  }

  return { booked: true, bookingId: String(data) };
}

/** Group slots by date, for rendering a calendar. */
export function byDate(slots: FittingSlot[]): Map<string, FittingSlot[]> {
  const map = new Map<string, FittingSlot[]>();
  for (const slot of slots) {
    const list = map.get(slot.date) ?? [];
    list.push(slot);
    map.set(slot.date, list);
  }
  return map;
}
