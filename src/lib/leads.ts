/**
 * Writing and reading fleet leads across two different databases.
 *
 * The leads table is mid-migration. Production today still carries the estate
 * columns (property_id, valuation_address) and a lead_type enum of
 * enquiry | general | valuation | viewing. Two migrations change that:
 *
 *   20261209120000_purge_estate_schema.sql  drops the estate columns and
 *                                           re-points lead_type to
 *                                           enquiry | quote | demo | general
 *   20261209160000_fleet_lead_fields.sql    adds the typed fleet columns
 *
 * Neither has been applied. Rather than ship code that only works after they
 * are, or only before, every write here tries the richer shape first and falls
 * back when the database rejects it. The forms therefore keep working today,
 * and start storing typed fleet data the moment the migrations land, with no
 * code change and no deploy to co-ordinate.
 *
 * The fallback is not a silent downgrade: the same answers are written into
 * leads.message as a readable summary, so an enquiry taken before the
 * migration holds the same information, just not in queryable columns.
 */

import { supabase } from "@/integrations/supabase/client";

/**
 * What an enquiry collects, independent of what the database can store.
 *
 * Two audiences share one table. A private owner is asked what they drive,
 * what it is worth and where it sleeps; a business is asked how many
 * vehicles it runs and in what industry. `kind` says which set applies, and
 * only the fields for that kind are summarised.
 */
export interface LeadInput {
  kind: "private" | "fleet";
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** Which form this came from, e.g. "private-quote-form". */
  source: string;
  /** What the person wants. Mapped to whichever enum label the database has. */
  intent?: "quote" | "demo" | "enquiry" | "general";
  contactTime?: string;
  /** Anything the person typed themselves. Kept above the generated summary. */
  notes?: string;

  // Private owner
  vehicleType?: string;
  vehicleValue?: string;
  keylessEntry?: string;
  overnightStorage?: string;
  existingTracker?: string;
  postcode?: string;

  // Business fleet
  company?: string;
  fleetSize?: string;
  industry?: string;
  vehicleTypes?: string[];
  products?: string[];
  currentProvider?: string;
}

/** Kept so existing fleet callers read naturally. */
export type FleetLeadInput = LeadInput;

/**
 * lead_type labels that exist on production right now.
 *
 * The purge migration maps valuation to quote and viewing to demo, so after it
 * runs these are gone. Both sets are listed because a lead written today
 * carries the old label and the admin list still has to render it.
 */
export const LEGACY_LEAD_TYPES = ["enquiry", "general", "valuation", "viewing"] as const;

/** lead_type labels the purge migration leaves behind. */
export const FLEET_LEAD_TYPES = ["enquiry", "quote", "demo", "general"] as const;

/**
 * The label to try first, and what to use if the database has not been
 * migrated. "enquiry" is in both sets, so it is always a safe landing place.
 */
const INTENT_FALLBACK = "enquiry";

/** The lead_status enum. Unchanged by either migration. */
export const LEAD_STATUSES = ["new", "contacted", "qualified", "converted", "closed"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Columns the leads table has in every version of the schema. */
export const LEAD_BASE_COLUMNS =
  "id, first_name, last_name, email, phone, lead_type, status, source, message, notes, created_at, updated_at, contacted_at, assigned_to";

/** Columns 20261209160000_fleet_lead_fields.sql adds. */
export const LEAD_FLEET_COLUMNS =
  "company_name, fleet_size, industry, fleet_vehicle_types, products_interested, current_provider";

/** Columns 20261210120000_private_lead_fields.sql adds. */
export const LEAD_PRIVATE_COLUMNS =
  "vehicle_category, vehicle_value_band, keyless_entry, overnight_storage, existing_tracker, vehicle_postcode, preferred_contact_time";

/** The typed fleet fields, as they come back once the migration has run. */
export interface LeadFleetFields {
  company_name?: string | null;
  fleet_size?: string | null;
  industry?: string | null;
  fleet_vehicle_types?: string[] | null;
  products_interested?: string[] | null;
  current_provider?: string | null;
}

/** The typed private-owner fields, once that migration has run. */
export interface LeadPrivateFields {
  vehicle_category?: string | null;
  vehicle_value_band?: string | null;
  keyless_entry?: string | null;
  overnight_storage?: string | null;
  existing_tracker?: string | null;
  vehicle_postcode?: string | null;
  preferred_contact_time?: string | null;
}

/**
 * Whether an error means "this database does not have that column or value",
 * as opposed to a network failure or a permission problem.
 *
 * Only these are worth retrying in a simpler shape. Anything else is a real
 * failure and has to reach the caller, so a form never reports success for an
 * enquiry that was not saved.
 *
 *   PGRST204  PostgREST: column not found in the schema cache
 *   42703     Postgres: undefined column
 *   22P02     Postgres: invalid input value for enum
 */
function isSchemaMismatch(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  if (code === "PGRST204" || code === "42703" || code === "22P02") return true;
  const message = (error.message ?? "").toLowerCase();
  return (
    message.includes("could not find") ||
    message.includes("does not exist") ||
    message.includes("invalid input value for enum")
  );
}

/**
 * The answers as a readable block, for the message column.
 *
 * This is where a private owner's answers live in full, because the only
 * typed columns that exist are the fleet ones. Nothing is dropped; it is
 * just not yet queryable. A private_lead_fields migration is the follow-up.
 */
function summarise(input: LeadInput): string {
  const lines: string[] = [];
  if (input.notes?.trim()) {
    lines.push(input.notes.trim(), "");
  }

  const heading =
    input.intent === "demo"
      ? "Demo request"
      : input.kind === "private"
        ? "Private vehicle quote enquiry"
        : "Fleet quote enquiry";
  lines.push(heading);

  const field = (label: string, value?: string | string[]) => {
    const text = Array.isArray(value) ? value.join(", ") : value;
    if (text?.trim()) lines.push(`${label}: ${text.trim()}`);
  };

  if (input.kind === "private") {
    field("Vehicle", input.vehicleType);
    field("Approximate value", input.vehicleValue);
    field("Keyless entry", input.keylessEntry);
    field("Kept overnight", input.overnightStorage);
    field("Existing tracker", input.existingTracker);
    field("Postcode", input.postcode);
  } else {
    field("Company", input.company);
    field("Fleet size", input.fleetSize ? `${input.fleetSize} vehicles` : undefined);
    field("Industry", input.industry);
    field("Vehicle types", input.vehicleTypes);
    field("Interested in", input.products);
    field("Current tracking", input.currentProvider);
  }

  field("Best time to call", input.contactTime);
  return lines.join("\n");
}

/** The contact fields and summary, which every version of the table accepts. */
function baseRow(input: LeadInput, leadType: string) {
  return {
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    source: input.source,
    lead_type: leadType,
    message: summarise(input),
  };
}

/**
 * The typed fleet columns, written only where they exist and only for a
 * fleet enquiry. A private enquiry has nothing to put in them, so it skips
 * them entirely rather than writing a row of nulls.
 */
function fleetRow(input: LeadInput) {
  return {
    company_name: input.company?.trim() || null,
    fleet_size: input.fleetSize || null,
    industry: input.industry || null,
    fleet_vehicle_types: input.vehicleTypes?.length ? input.vehicleTypes : null,
    products_interested: input.products?.length ? input.products : null,
    current_provider: input.currentProvider || null,
  };
}

/**
 * The typed private-owner columns. The postcode is where the vehicle is
 * kept, so an installing engineer can be routed; the form asks for nothing
 * more precise and nothing here needs it.
 */
function privateRow(input: LeadInput) {
  return {
    vehicle_category: input.vehicleType || null,
    vehicle_value_band: input.vehicleValue || null,
    keyless_entry: input.keylessEntry || null,
    overnight_storage: input.overnightStorage || null,
    existing_tracker: input.existingTracker || null,
    vehicle_postcode: input.postcode?.trim().toUpperCase() || null,
  };
}

/** Asked by both forms, so it lives outside either kind's row. */
function contactRow(input: LeadInput) {
  return { preferred_contact_time: input.contactTime || null };
}

export interface SubmitResult {
  /** True only once a row is actually in the table. */
  saved: boolean;
  /** Which shape the row was written in, for logs and for the admin list. */
  shape: "fleet" | "base" | "none";
  /** The error to report, when nothing was saved. */
  error?: string;
}

/**
 * Write a fleet enquiry, in the richest shape this database accepts.
 *
 * Tries the typed fleet columns with the intended lead_type; on a schema
 * mismatch, retries with contact fields and the summary alone. Returns
 * saved: false on any other error, so the caller can show a failure rather
 * than a confirmation screen.
 */
export async function submitLead(input: LeadInput): Promise<SubmitResult> {
  const intent = input.intent ?? "quote";

  // The insert payloads are cast because the generated types in
  // integrations/supabase/types.ts describe neither schema correctly: they
  // claim consumer vehicle columns that production does not have, and omit
  // the fleet columns the migration adds. The column list is checked against
  // the live API instead, in supabase/scripts/preflight_estate_purge.sql.
  type Row = Record<string, unknown>;

  const attempt = async (row: Row) =>
    supabase.from("leads").insert(row as never);

  // Richest shape this enquiry has to offer. If either migration is
  // missing, PostgREST rejects the whole insert and the fallback below
  // writes the contact fields with every answer in the summary instead, so
  // a half-migrated database loses nothing. Apply both migrations together
  // and this path simply succeeds; docs/estate-purge-runbook.md says so.
  const { error: richError } = await attempt({
    ...baseRow(input, intent),
    ...contactRow(input),
    ...(input.kind === "fleet" ? fleetRow(input) : privateRow(input)),
  });
  if (!richError) return { saved: true, shape: "fleet" };

  if (!isSchemaMismatch(richError)) {
    return { saved: false, shape: "none", error: richError.message };
  }

  const { error: baseError } = await attempt(baseRow(input, INTENT_FALLBACK));
  if (!baseError) return { saved: true, shape: "base" };

  return { saved: false, shape: "none", error: baseError.message };
}

/** The previous name, kept so fleet callers need no edit. */
export const submitFleetLead = submitLead;

/**
 * Read leads with the fleet columns where they exist, and without where they
 * do not. The caller gets rows either way; the fleet fields are simply absent
 * before the migration, which is what the admin list already handles.
 */
export async function selectLeads(filters: {
  status?: string;
  leadType?: string;
}): Promise<{
  rows: Record<string, unknown>[];
  /** True once BOTH detail migrations have run, since the select asks for both. */
  hasDetailColumns: boolean;
  error?: string;
}> {
  const run = async (columns: string) => {
    let query = supabase
      .from("leads")
      .select(columns)
      .order("created_at", { ascending: false });
    if (filters.status) query = query.eq("status", filters.status as never);
    if (filters.leadType) query = query.eq("lead_type", filters.leadType as never);
    return query;
  };

  const rich = await run(
    `${LEAD_BASE_COLUMNS}, ${LEAD_FLEET_COLUMNS}, ${LEAD_PRIVATE_COLUMNS}`
  );
  if (!rich.error) {
    return { rows: (rich.data ?? []) as unknown as Record<string, unknown>[], hasDetailColumns: true };
  }
  if (!isSchemaMismatch(rich.error)) {
    return { rows: [], hasDetailColumns: false, error: rich.error.message };
  }

  const base = await run(LEAD_BASE_COLUMNS);
  if (base.error) {
    return { rows: [], hasDetailColumns: false, error: base.error.message };
  }
  return { rows: (base.data ?? []) as unknown as Record<string, unknown>[], hasDetailColumns: false };
}

export interface DeleteResult {
  /** True only when the row is confirmed gone. */
  deleted: boolean;
  /** What to tell the person, when it is not. */
  error?: string;
}

/**
 * Delete a lead permanently, and verify it actually went.
 *
 * The verification is the point. Row level security filters DELETE rather
 * than refusing it, so PostgREST answers 204 whether it removed a row or
 * removed nothing at all. Measured against this database with an
 * unprivileged key: HTTP 204, with a content-range reporting zero rows.
 * Only `admin` may delete a lead, so an `agent` passes every staff check,
 * deletes nothing, and would otherwise be told it worked.
 *
 * Asking for an exact count is what closes that gap: the count is the
 * number of rows the database actually removed. It is preferred to reading
 * the row back afterwards, because absence on a re-read only proves
 * deletion for a caller who was allowed to see the row in the first place.
 * The re-read remains as a fallback for the case where no count comes back.
 */
export async function deleteLead(id: string): Promise<DeleteResult> {
  const { error, count } = await supabase
    .from("leads")
    .delete({ count: "exact" })
    .eq("id", id);

  if (error) return { deleted: false, error: error.message };

  if (count === 0) {
    return {
      deleted: false,
      error: "Not deleted. Deleting a lead needs the admin role; yours does not have it.",
    };
  }
  if (typeof count === "number" && count > 0) return { deleted: true };

  // No count came back. Fall back to reading the row: staff can select
  // leads, so one that is still readable is one that is still there.
  const { data, error: checkError } = await supabase
    .from("leads")
    .select("id")
    .eq("id", id)
    .maybeSingle();

  if (checkError) {
    // The delete may well have worked; we simply cannot say that it did.
    return {
      deleted: false,
      error: "Delete sent, but it could not be confirmed. Refresh before trying again.",
    };
  }
  if (data) {
    return {
      deleted: false,
      error: "Not deleted. Deleting a lead needs the admin role; yours does not have it.",
    };
  }
  return { deleted: true };
}
