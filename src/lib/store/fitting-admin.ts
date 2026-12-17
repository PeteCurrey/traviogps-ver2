/**
 * Staff-side access to the fitting diary.
 *
 * Everything here runs as a signed-in staff user and is gated by the
 * "Staff manage fitting_*" RLS policies from the fitting migration. The
 * storefront half of this feature lives in `./fitting.ts` and deliberately
 * cannot reach any of it: a customer may count free slots through the
 * `fitting_availability` function, but never read a booking.
 *
 * One rule worth stating because the UI depends on it: a cancelled booking
 * still occupies a row but frees its slot, which is why every count here
 * filters on `status <> 'cancelled'` exactly as the availability function
 * does. If the two ever disagree the diary will promise slots the booking
 * function then refuses, so they are kept deliberately identical.
 */

import { db, isMissingStoreSchema } from "./client";
import type { FittingArea, FittingWindow } from "./fitting";

export class FittingSchemaMissingError extends Error {
  constructor() {
    super(
      "The fitting diary tables have not been created yet. Apply supabase/migrations/20261217120000_fitting_booking.sql to your Supabase project."
    );
    this.name = "FittingSchemaMissingError";
  }
}

function assertOk(error: unknown) {
  if (!error) return;
  if (isMissingStoreSchema(error)) throw new FittingSchemaMissingError();
  throw error;
}

export type BookingStatus =
  | "held"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no_access";

/** The statuses that still occupy an engineer's slot. Mirrors the SQL. */
export const ACTIVE_STATUSES: BookingStatus[] = [
  "held",
  "confirmed",
  "completed",
  "no_access",
];

export const BOOKING_STATUS_OPTIONS: { value: BookingStatus; label: string }[] = [
  { value: "held", label: "Held" },
  { value: "confirmed", label: "Confirmed" },
  { value: "completed", label: "Completed" },
  { value: "no_access", label: "No access" },
  { value: "cancelled", label: "Cancelled" },
];

export interface AdminFittingArea extends FittingArea {
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface FittingBooking {
  id: string;
  area_id: string;
  order_id: string | null;
  on_date: string;
  window_code: FittingWindow;
  status: BookingStatus;
  customer_name: string | null;
  phone: string | null;
  email: string | null;
  address: Record<string, unknown>;
  postcode: string | null;
  vehicle: Record<string, unknown>;
  products: string | null;
  notes: string | null;
  created_at?: string;
}

export interface CapacityRule {
  id: string;
  area_id: string;
  weekday: number;
  window_code: FittingWindow;
  slots: number;
}

export interface CapacityOverride {
  id: string;
  area_id: string;
  on_date: string;
  window_code: FittingWindow;
  slots: number;
  reason: string | null;
}

export interface Blackout {
  id: string;
  /** Null means every area: a bank holiday rather than one depot's closure. */
  area_id: string | null;
  on_date: string;
  reason: string | null;
}

export const WEEKDAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// ------------------------------------------------------------------- areas

export async function listAreas(): Promise<AdminFittingArea[]> {
  const { data, error } = await db
    .from("fitting_areas")
    .select("*")
    .order("name");
  assertOk(error);
  return (data ?? []) as AdminFittingArea[];
}

export async function saveArea(
  input: Partial<AdminFittingArea>
): Promise<AdminFittingArea> {
  const row = {
    slug: input.slug,
    name: input.name,
    postcode_prefixes: input.postcode_prefixes ?? [],
    lead_time_days: input.lead_time_days ?? 2,
    booking_horizon_days: input.booking_horizon_days ?? 60,
    notes: input.notes ?? null,
    is_active: input.is_active ?? true,
    updated_at: new Date().toISOString(),
  };

  const query = input.id
    ? db.from("fitting_areas").update(row).eq("id", input.id)
    : db.from("fitting_areas").insert(row);

  const { data, error } = await query.select().single();
  assertOk(error);
  return data as AdminFittingArea;
}

/**
 * Areas are not deleted, only deactivated.
 *
 * A booking references its area with ON DELETE RESTRICT, so deleting one that
 * has ever been used would fail anyway; and an area with past bookings is the
 * record of where an engineer went, which is worth keeping. Deactivating hides
 * it from the storefront's coverage check immediately, which is the thing the
 * person clicking actually wants.
 */
export async function setAreaActive(id: string, isActive: boolean): Promise<void> {
  const { error } = await db
    .from("fitting_areas")
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq("id", id);
  assertOk(error);
}

// ---------------------------------------------------------------- capacity

export async function listRules(areaId: string): Promise<CapacityRule[]> {
  const { data, error } = await db
    .from("fitting_capacity_rules")
    .select("*")
    .eq("area_id", areaId);
  assertOk(error);
  return (data ?? []) as CapacityRule[];
}

/**
 * Set one cell of the weekly grid.
 *
 * Zero is stored rather than deleted so the grid round-trips exactly as the
 * person left it, and because `fitting_availability` treats a missing rule and
 * a zero rule identically.
 */
export async function setRule(
  areaId: string,
  weekday: number,
  window: FittingWindow,
  slots: number
): Promise<void> {
  const { error } = await db.from("fitting_capacity_rules").upsert(
    {
      area_id: areaId,
      weekday,
      window_code: window,
      slots: Math.max(0, Math.round(slots)),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "area_id,weekday,window_code" }
  );
  assertOk(error);
}

export async function listOverrides(
  areaId: string,
  from: string
): Promise<CapacityOverride[]> {
  const { data, error } = await db
    .from("fitting_capacity_overrides")
    .select("*")
    .eq("area_id", areaId)
    .gte("on_date", from)
    .order("on_date");
  assertOk(error);
  return (data ?? []) as CapacityOverride[];
}

export async function saveOverride(input: {
  area_id: string;
  on_date: string;
  window_code: FittingWindow;
  slots: number;
  reason?: string | null;
}): Promise<void> {
  const { error } = await db.from("fitting_capacity_overrides").upsert(
    {
      ...input,
      slots: Math.max(0, Math.round(input.slots)),
      reason: input.reason ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "area_id,on_date,window_code" }
  );
  assertOk(error);
}

export async function deleteOverride(id: string): Promise<void> {
  const { error } = await db.from("fitting_capacity_overrides").delete().eq("id", id);
  assertOk(error);
}

// --------------------------------------------------------------- blackouts

export async function listBlackouts(from: string): Promise<Blackout[]> {
  const { data, error } = await db
    .from("fitting_blackouts")
    .select("*")
    .gte("on_date", from)
    .order("on_date");
  assertOk(error);
  return (data ?? []) as Blackout[];
}

export async function saveBlackout(input: {
  area_id: string | null;
  on_date: string;
  reason?: string | null;
}): Promise<void> {
  const { error } = await db.from("fitting_blackouts").insert({
    area_id: input.area_id,
    on_date: input.on_date,
    reason: input.reason ?? null,
  });
  assertOk(error);
}

export async function deleteBlackout(id: string): Promise<void> {
  const { error } = await db.from("fitting_blackouts").delete().eq("id", id);
  assertOk(error);
}

// ---------------------------------------------------------------- bookings

/** The engineer's list: every booking in a date range, soonest first. */
export async function listBookings(opts: {
  from: string;
  to: string;
  areaId?: string | null;
  includeCancelled?: boolean;
}): Promise<FittingBooking[]> {
  let query = db
    .from("fitting_bookings")
    .select("*")
    .gte("on_date", opts.from)
    .lte("on_date", opts.to)
    .order("on_date")
    .order("window_code");

  if (opts.areaId) query = query.eq("area_id", opts.areaId);
  if (!opts.includeCancelled) query = query.in("status", ACTIVE_STATUSES);

  const { data, error } = await query;
  assertOk(error);
  return (data ?? []) as FittingBooking[];
}

export async function setBookingStatus(
  id: string,
  status: BookingStatus
): Promise<void> {
  const { error } = await db
    .from("fitting_bookings")
    .update({ status, updated_at: new Date().toISOString() })
    .eq("id", id);
  assertOk(error);
}

export async function setBookingNotes(id: string, notes: string): Promise<void> {
  const { error } = await db
    .from("fitting_bookings")
    .update({ notes, updated_at: new Date().toISOString() })
    .eq("id", id);
  assertOk(error);
}

// ------------------------------------------------------------- availability

export interface AvailabilityRow {
  on_date: string;
  window_code: FittingWindow;
  slots_total: number;
  slots_free: number;
}

/**
 * The same view of free capacity the storefront gets, so staff see what a
 * customer would see rather than a separate calculation that might drift.
 */
export async function availability(
  areaId: string,
  from: string,
  to: string
): Promise<AvailabilityRow[]> {
  const { data, error } = await db.rpc("fitting_availability", {
    p_area_id: areaId,
    p_from: from,
    p_to: to,
  });
  assertOk(error);
  return (data ?? []) as AvailabilityRow[];
}

// ------------------------------------------------------------------- dates

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return isoDate(d);
}

export function weekdayOf(iso: string): number {
  return new Date(`${iso}T00:00:00Z`).getUTCDay();
}

export function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
