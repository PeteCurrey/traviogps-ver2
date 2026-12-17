"use client";

/**
 * The fitting diary, for the office rather than the customer.
 *
 * Three jobs, which is why there are three tabs rather than one long page:
 *
 *   Diary     what the engineers are doing, by day. The thing someone opens
 *             every morning, so it is the default tab and needs no setup.
 *   Areas     where we will travel, and how much notice each area needs.
 *   Capacity  how many vans run on a given weekday, what changes on a
 *             particular date, and which days nobody is working at all.
 *
 * Capacity deliberately shows the same free-slot figures the storefront
 * computes, read through the same `fitting_availability` function, so that
 * "2 free" here and "2 free" at checkout can never be two different sums.
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarOff, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { WINDOW_LABELS, type FittingWindow } from "@/lib/store/fitting";
import {
  addDays,
  availability,
  BOOKING_STATUS_OPTIONS,
  deleteBlackout,
  deleteOverride,
  FittingSchemaMissingError,
  formatDay,
  isoDate,
  listAreas,
  listBlackouts,
  listBookings,
  listOverrides,
  listRules,
  saveArea,
  saveBlackout,
  saveOverride,
  setAreaActive,
  setBookingStatus,
  setRule,
  WEEKDAY_LABELS,
  type AdminFittingArea,
  type AvailabilityRow,
  type Blackout,
  type BookingStatus,
  type CapacityOverride,
  type CapacityRule,
  type FittingBooking,
} from "@/lib/store/fitting-admin";
import {
  ErrorNotice,
  ListField,
  NumberField,
  PageHeader,
  SelectField,
  Spinner,
  TextField,
  Toggle,
} from "@/components/admin/store/shared";

const WINDOWS: FittingWindow[] = ["am", "pm"];
const SHORT_WINDOW: Record<FittingWindow, string> = { am: "Morning", pm: "Afternoon" };

type Tab = "diary" | "areas" | "capacity";

const TABS: { id: Tab; label: string }[] = [
  { id: "diary", label: "Diary" },
  { id: "areas", label: "Areas" },
  { id: "capacity", label: "Capacity" },
];

/** The migration has not been applied, so say exactly which file to run. */
function DiarySchemaNotice() {
  return (
    <div className="flex items-start gap-4 r-card border border-av-warn/40 bg-av-warn/10 p-5">
      <CalendarOff className="mt-0.5 h-5 w-5 shrink-0 text-av-warn" />
      <div>
        <h3 className="text-sm font-light text-av-ivory">The fitting diary is not set up yet</h3>
        <p className="mt-2 text-sm font-light leading-relaxed text-av-mist">
          Apply the fitting migration to your Supabase project, then reload. Until
          then checkout falls back to asking customers for a written preference
          rather than offering real dates, so nothing is broken for them — but no
          bookings are being recorded either.
        </p>
        <code className="mt-3 block overflow-x-auto r-control bg-av-canvas px-3 py-2 text-xs text-av-mist">
          supabase/migrations/20261217120000_fitting_booking.sql
        </code>
      </div>
    </div>
  );
}

export default function AdminFittingPage() {
  const [tab, setTab] = useState<Tab>("diary");
  const [areas, setAreas] = useState<AdminFittingArea[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadAreas = useCallback(async () => {
    try {
      setAreas(await listAreas());
      setSchemaMissing(false);
      setError(null);
    } catch (e) {
      if (e instanceof FittingSchemaMissingError) setSchemaMissing(true);
      else setError(e instanceof Error ? e.message : "Could not load fitting areas.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAreas();
  }, [loadAreas]);

  if (isLoading) return <Spinner label="Loading the fitting diary…" />;

  return (
    <div>
      <PageHeader
        title="Fitting diary"
        description="Where we travel, how many vans run, and who is booked in. Customers can only ever book a slot this page says exists."
      />

      {schemaMissing ? (
        <DiarySchemaNotice />
      ) : (
        <>
          {error && (
            <div className="mb-6">
              <ErrorNotice message={error} />
            </div>
          )}

          <div className="mb-6 flex gap-1 border-b border-border">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={cn(
                  "-mb-px border-b-2 px-4 py-2.5 text-sm font-light transition-colors",
                  tab === t.id
                    ? "border-accent text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "diary" && <DiaryTab areas={areas} />}
          {tab === "areas" && <AreasTab areas={areas} onChanged={loadAreas} />}
          {tab === "capacity" && <CapacityTab areas={areas} />}
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ diary */

const RANGES = [
  { value: "1", label: "This day" },
  { value: "7", label: "Next 7 days" },
  { value: "28", label: "Next 28 days" },
];

function DiaryTab({ areas }: { areas: AdminFittingArea[] }) {
  const { toast } = useToast();
  const [from, setFrom] = useState(() => isoDate(new Date()));
  const [span, setSpan] = useState("7");
  const [areaId, setAreaId] = useState("");
  const [showCancelled, setShowCancelled] = useState(false);
  const [bookings, setBookings] = useState<FittingBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const to = useMemo(() => addDays(from, Math.max(0, Number(span) - 1)), [from, span]);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setBookings(
        await listBookings({
          from,
          to,
          areaId: areaId || null,
          includeCancelled: showCancelled,
        })
      );
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load bookings.");
    } finally {
      setIsLoading(false);
    }
  }, [from, to, areaId, showCancelled]);

  useEffect(() => {
    void load();
  }, [load]);

  const areaName = (id: string) => areas.find((a) => a.id === id)?.name ?? "Unknown area";

  const changeStatus = async (b: FittingBooking, status: BookingStatus) => {
    // Optimistic: the engineer's list is tapped through quickly on a phone and
    // a round trip per tap makes it feel broken. Reload on failure.
    setBookings((prev) => prev.map((x) => (x.id === b.id ? { ...x, status } : x)));
    try {
      await setBookingStatus(b.id, status);
      toast({ title: `Marked ${status.replace("_", " ")}` });
      if (status === "cancelled" && !showCancelled) void load();
    } catch (e) {
      toast({
        title: "Could not change that booking",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
      void load();
    }
  };

  const byDate = useMemo(() => {
    const map = new Map<string, FittingBooking[]>();
    for (const b of bookings) {
      const list = map.get(b.on_date) ?? [];
      list.push(b);
      map.set(b.on_date, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [bookings]);

  return (
    <div>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField label="From" type="date" value={from} onChange={setFrom} />
        <SelectField label="Showing" value={span} options={RANGES} onChange={setSpan} />
        <SelectField
          label="Area"
          value={areaId}
          options={[
            { value: "", label: "Every area" },
            ...areas.map((a) => ({ value: a.id, label: a.name })),
          ]}
          onChange={setAreaId}
        />
        <div className="flex items-end">
          <Toggle
            label="Include cancelled"
            checked={showCancelled}
            onChange={setShowCancelled}
          />
        </div>
      </div>

      {error && (
        <div className="mb-6">
          <ErrorNotice message={error} />
        </div>
      )}

      {isLoading ? (
        <Spinner label="Loading bookings…" />
      ) : byDate.length === 0 ? (
        <p className="r-card border border-border bg-card p-8 text-center text-sm font-light text-muted-foreground">
          Nothing booked between {formatDay(from)} and {formatDay(to)}.
        </p>
      ) : (
        <div className="space-y-8">
          {byDate.map(([date, list]) => (
            <section key={date}>
              <h2 className="mb-3 flex items-baseline gap-3 text-sm font-light text-foreground">
                {formatDay(date)}
                <span className="text-xs text-muted-foreground">
                  {list.length} {list.length === 1 ? "booking" : "bookings"}
                </span>
              </h2>
              <div className="space-y-3">
                {list.map((b) => (
                  <BookingRow
                    key={b.id}
                    booking={b}
                    areaName={areaName(b.area_id)}
                    onStatus={(s) => changeStatus(b, s)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

/** Pull a readable address out of the jsonb snapshot without assuming its shape. */
function addressLines(address: Record<string, unknown>): string {
  const order = ["line1", "line2", "city", "county", "postcode"];
  return order
    .map((k) => address?.[k])
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
    .join(", ");
}

function vehicleLine(vehicle: Record<string, unknown>): string {
  const order = ["year", "make", "model", "registration"];
  return order
    .map((k) => vehicle?.[k])
    .filter((v): v is string | number => v !== null && v !== undefined && `${v}`.trim() !== "")
    .map(String)
    .join(" ");
}

function BookingRow({
  booking,
  areaName,
  onStatus,
}: {
  booking: FittingBooking;
  areaName: string;
  onStatus: (status: BookingStatus) => void;
}) {
  const address = addressLines(booking.address ?? {});
  const vehicle = vehicleLine(booking.vehicle ?? {});
  const cancelled = booking.status === "cancelled";

  return (
    <div
      className={cn(
        "r-card border border-border bg-card p-5",
        cancelled && "opacity-50"
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-light text-foreground">
            {booking.customer_name || "No name recorded"}
            <span className="ml-3 text-xs text-muted-foreground">
              {SHORT_WINDOW[booking.window_code]} · {areaName}
            </span>
          </p>

          <dl className="mt-2 space-y-1 text-xs font-light text-muted-foreground">
            {address && <dd>{address}</dd>}
            {!address && booking.postcode && <dd>{booking.postcode}</dd>}
            {vehicle && <dd>{vehicle}</dd>}
            {booking.products && <dd>{booking.products}</dd>}
            {(booking.phone || booking.email) && (
              <dd>
                {booking.phone && (
                  <a href={`tel:${booking.phone}`} className="hover:text-accent">
                    {booking.phone}
                  </a>
                )}
                {booking.phone && booking.email && " · "}
                {booking.email && (
                  <a href={`mailto:${booking.email}`} className="hover:text-accent">
                    {booking.email}
                  </a>
                )}
              </dd>
            )}
            {booking.notes && <dd className="text-av-warn">{booking.notes}</dd>}
          </dl>

          <p className="mt-2 text-[11px] font-light text-muted-foreground/70">
            {WINDOW_LABELS[booking.window_code]}
          </p>
        </div>

        <div className="w-44 shrink-0">
          <SelectField
            label="Status"
            value={booking.status}
            options={BOOKING_STATUS_OPTIONS}
            onChange={(v) => onStatus(v as BookingStatus)}
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ areas */

function AreasTab({
  areas,
  onChanged,
}: {
  areas: AdminFittingArea[];
  onChanged: () => Promise<void>;
}) {
  const { toast } = useToast();
  const [editing, setEditing] = useState<Partial<AdminFittingArea> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const save = async () => {
    if (!editing?.name?.trim() || !editing?.slug?.trim()) {
      toast({ title: "An area needs a name and a slug", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await saveArea(editing);
      toast({ title: "Area saved" });
      setEditing(null);
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not save that area",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const toggleActive = async (a: AdminFittingArea) => {
    try {
      await setAreaActive(a.id, !a.is_active);
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not change that area",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  return (
    <div>
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={() =>
            setEditing({
              postcode_prefixes: [],
              lead_time_days: 3,
              booking_horizon_days: 60,
              is_active: true,
            })
          }
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
        >
          <Plus className="h-4 w-4" /> New area
        </button>
      </div>

      {areas.length === 0 ? (
        <p className="r-card border border-border bg-card p-8 text-center text-sm font-light text-muted-foreground">
          No areas yet. Until one exists with capacity against it, the storefront
          tells customers we cannot confirm a date online.
        </p>
      ) : (
        <div className="space-y-3">
          {areas.map((a) => (
            <div
              key={a.id}
              className={cn(
                "r-card border border-border bg-card p-5",
                !a.is_active && "opacity-50"
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-sm font-light text-foreground">
                    {a.name}
                    {!a.is_active && (
                      <span className="ml-3 text-xs text-av-warn">Not offered</span>
                    )}
                  </p>
                  <p className="mt-1.5 text-xs font-light text-muted-foreground">
                    {a.postcode_prefixes.length > 0
                      ? a.postcode_prefixes.join(", ")
                      : "No postcodes — nobody will match this area"}
                  </p>
                  <p className="mt-1 text-xs font-light text-muted-foreground">
                    {a.lead_time_days} days notice · books up to {a.booking_horizon_days} days ahead
                  </p>
                  {a.notes && (
                    <p className="mt-1 text-xs font-light text-muted-foreground">{a.notes}</p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(a)}
                    className="r-control border border-border px-4 py-2 text-xs font-light text-foreground hover:border-accent"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleActive(a)}
                    className="r-control border border-border px-4 py-2 text-xs font-light text-muted-foreground hover:border-accent hover:text-foreground"
                  >
                    {a.is_active ? "Stop offering" : "Offer again"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:p-8">
          <div className="w-full max-w-xl r-card border border-border bg-card p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-light text-foreground">
                {editing.id ? "Edit area" : "New area"}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-muted-foreground hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <TextField
                label="Name"
                value={editing.name ?? ""}
                onChange={(name) => setEditing({ ...editing, name })}
                placeholder="London and the South East"
                required
              />
              <TextField
                label="Slug"
                value={editing.slug ?? ""}
                onChange={(slug) => setEditing({ ...editing, slug })}
                placeholder="london-south-east"
                hint="Used in URLs and never shown to customers. Lowercase, hyphens."
                required
              />
              <ListField
                label="Postcode prefixes"
                values={editing.postcode_prefixes ?? []}
                onChange={(postcode_prefixes) => setEditing({ ...editing, postcode_prefixes })}
                hint="Separate with commas. Letters-only entries match the postcode area (SW, BR); entries with digits match the whole outward code (SW1A). The longest match wins, so a specific one overrides a general one."
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <NumberField
                  label="Days notice"
                  value={editing.lead_time_days}
                  onChange={(lead_time_days) => setEditing({ ...editing, lead_time_days })}
                  hint="The soonest a customer may book."
                />
                <NumberField
                  label="Booking horizon"
                  value={editing.booking_horizon_days}
                  onChange={(booking_horizon_days) =>
                    setEditing({ ...editing, booking_horizon_days })
                  }
                  min={1}
                  hint="How far ahead the calendar runs."
                />
              </div>
              <TextField
                label="Notes"
                value={editing.notes ?? ""}
                onChange={(notes) => setEditing({ ...editing, notes })}
                hint="For the office. Customers never see this."
              />
              <Toggle
                label="Offer this area at checkout"
                checked={editing.is_active ?? true}
                onChange={(is_active) => setEditing({ ...editing, is_active })}
                hint="Turn off to stop taking new bookings here without losing the history."
              />
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="r-control border border-border px-5 py-2.5 text-sm font-light text-muted-foreground hover:text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void save()}
                disabled={isSaving}
                className="rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90 disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Save area"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* --------------------------------------------------------------- capacity */

function CapacityTab({ areas }: { areas: AdminFittingArea[] }) {
  const { toast } = useToast();
  const [areaId, setAreaId] = useState(areas[0]?.id ?? "");
  const [rules, setRules] = useState<CapacityRule[]>([]);
  const [overrides, setOverrides] = useState<CapacityOverride[]>([]);
  const [blackouts, setBlackouts] = useState<Blackout[]>([]);
  const [free, setFree] = useState<AvailabilityRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const today = useMemo(() => isoDate(new Date()), []);

  const load = useCallback(async () => {
    if (!areaId) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const [r, o, b, a] = await Promise.all([
        listRules(areaId),
        listOverrides(areaId, today),
        listBlackouts(today),
        availability(areaId, today, addDays(today, 27)),
      ]);
      setRules(r);
      setOverrides(o);
      setBlackouts(b);
      setFree(a);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load capacity.");
    } finally {
      setIsLoading(false);
    }
  }, [areaId, today]);

  useEffect(() => {
    void load();
  }, [load]);

  const slotsFor = (weekday: number, window: FittingWindow) =>
    rules.find((r) => r.weekday === weekday && r.window_code === window)?.slots ?? 0;

  const changeRule = async (weekday: number, window: FittingWindow, slots: number) => {
    setRules((prev) => {
      const next = prev.filter((r) => !(r.weekday === weekday && r.window_code === window));
      next.push({ id: `${weekday}-${window}`, area_id: areaId, weekday, window_code: window, slots });
      return next;
    });
    try {
      await setRule(areaId, weekday, window, slots);
    } catch (e) {
      toast({
        title: "Could not save that change",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
      void load();
    }
  };

  if (areas.length === 0)
    return (
      <p className="r-card border border-border bg-card p-8 text-center text-sm font-light text-muted-foreground">
        Add an area first — capacity is always capacity somewhere.
      </p>
    );

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Area"
          value={areaId}
          options={areas.map((a) => ({ value: a.id, label: a.name }))}
          onChange={setAreaId}
        />
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-2 r-control border border-border px-4 py-2.5 text-sm font-light text-muted-foreground hover:border-accent hover:text-foreground"
          >
            <RefreshCw className="h-4 w-4" /> Refresh
          </button>
        </div>
      </div>

      {error && <ErrorNotice message={error} />}
      {isLoading && <Spinner label="Loading capacity…" />}

      {!isLoading && !error && (
        <>
          <section>
            <h2 className="text-sm font-light text-foreground">A normal week</h2>
            <p className="mt-1.5 text-xs font-light text-muted-foreground">
              How many vans run in each window. Zero means we do not work that
              window at all, which is how weekends are usually set.
            </p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-sm">
                <thead>
                  <tr>
                    <th className="pb-2 text-left text-xs font-light text-muted-foreground">Day</th>
                    {WINDOWS.map((w) => (
                      <th
                        key={w}
                        className="pb-2 text-left text-xs font-light text-muted-foreground"
                      >
                        {SHORT_WINDOW[w]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4, 5, 6, 0].map((weekday) => (
                    <tr key={weekday} className="border-t border-border">
                      <td className="py-2.5 pr-4 text-sm font-light text-foreground">
                        {WEEKDAY_LABELS[weekday]}
                      </td>
                      {WINDOWS.map((w) => (
                        <td key={w} className="py-2 pr-4">
                          <input
                            type="number"
                            min={0}
                            aria-label={`${WEEKDAY_LABELS[weekday]} ${SHORT_WINDOW[w]} slots`}
                            value={slotsFor(weekday, w)}
                            onChange={(e) =>
                              void changeRule(weekday, w, Number(e.target.value))
                            }
                            className="h-9 w-20 r-control border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <OverridesSection
            areaId={areaId}
            overrides={overrides}
            today={today}
            onChanged={load}
          />

          <BlackoutsSection
            areas={areas}
            areaId={areaId}
            blackouts={blackouts}
            today={today}
            onChanged={load}
          />

          <section>
            <h2 className="text-sm font-light text-foreground">
              What a customer sees for the next four weeks
            </h2>
            <p className="mt-1.5 text-xs font-light text-muted-foreground">
              Read through the same function the storefront calls, so this is
              exactly what the checkout will offer. Days with nothing free are
              left out, as they are for the customer.
            </p>
            {free.length === 0 ? (
              <p className="mt-4 r-card border border-av-warn/40 bg-av-warn/10 p-5 text-sm font-light text-av-mist">
                Nothing bookable in this area for four weeks. A customer here is
                shown the written-preference fallback instead of a calendar.
              </p>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2">
                {free.map((row) => (
                  <span
                    key={`${row.on_date}-${row.window_code}`}
                    className={cn(
                      "r-control border px-3 py-1.5 text-xs font-light",
                      row.slots_free > 0
                        ? "border-border text-muted-foreground"
                        : "border-av-bad/40 text-av-bad"
                    )}
                  >
                    {formatDay(row.on_date)} {SHORT_WINDOW[row.window_code].toLowerCase()} ·{" "}
                    {row.slots_free}/{row.slots_total}
                  </span>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function OverridesSection({
  areaId,
  overrides,
  today,
  onChanged,
}: {
  areaId: string;
  overrides: CapacityOverride[];
  today: string;
  onChanged: () => Promise<void>;
}) {
  const { toast } = useToast();
  const [date, setDate] = useState(today);
  const [window, setWindow] = useState<FittingWindow>("am");
  const [slots, setSlots] = useState(1);
  const [reason, setReason] = useState("");

  const add = async () => {
    try {
      await saveOverride({
        area_id: areaId,
        on_date: date,
        window_code: window,
        slots,
        reason: reason.trim() || null,
      });
      toast({ title: "Override saved" });
      setReason("");
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not save that override",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const remove = async (o: CapacityOverride) => {
    try {
      await deleteOverride(o.id);
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not remove that override",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  return (
    <section>
      <h2 className="text-sm font-light text-foreground">One-off changes</h2>
      <p className="mt-1.5 text-xs font-light text-muted-foreground">
        A single date that does not follow the normal week — an extra van for a
        busy Saturday, or one fewer because somebody is on leave. This replaces
        the weekly figure for that date and window.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <TextField label="Date" type="date" value={date} onChange={setDate} />
        <SelectField
          label="Window"
          value={window}
          options={WINDOWS.map((w) => ({ value: w, label: SHORT_WINDOW[w] }))}
          onChange={(v) => setWindow(v as FittingWindow)}
        />
        <NumberField label="Slots" value={slots} onChange={setSlots} />
        <TextField label="Reason" value={reason} onChange={setReason} placeholder="Optional" />
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void add()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> Set
          </button>
        </div>
      </div>

      {overrides.length > 0 && (
        <ul className="mt-4 space-y-2">
          {overrides.map((o) => (
            <li
              key={o.id}
              className="flex items-center justify-between r-card border border-border bg-card px-4 py-3"
            >
              <span className="text-sm font-light text-foreground">
                {formatDay(o.on_date)} {SHORT_WINDOW[o.window_code].toLowerCase()} ·{" "}
                {o.slots} {o.slots === 1 ? "slot" : "slots"}
                {o.reason && (
                  <span className="ml-2 text-xs text-muted-foreground">{o.reason}</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => void remove(o)}
                className="text-muted-foreground hover:text-av-bad"
                aria-label="Remove override"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function BlackoutsSection({
  areas,
  areaId,
  blackouts,
  today,
  onChanged,
}: {
  areas: AdminFittingArea[];
  areaId: string;
  blackouts: Blackout[];
  today: string;
  onChanged: () => Promise<void>;
}) {
  const { toast } = useToast();
  const [date, setDate] = useState(today);
  const [scope, setScope] = useState("all");
  const [reason, setReason] = useState("");

  const add = async () => {
    try {
      await saveBlackout({
        area_id: scope === "all" ? null : areaId,
        on_date: date,
        reason: reason.trim() || null,
      });
      toast({ title: "Closed day added" });
      setReason("");
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not add that day",
        description:
          e instanceof Error && /duplicate|unique/i.test(e.message)
            ? "That day is already closed."
            : e instanceof Error
              ? e.message
              : undefined,
        variant: "destructive",
      });
    }
  };

  const remove = async (b: Blackout) => {
    try {
      await deleteBlackout(b.id);
      await onChanged();
    } catch (e) {
      toast({
        title: "Could not reopen that day",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  const label = (b: Blackout) =>
    b.area_id === null
      ? "Everywhere"
      : areas.find((a) => a.id === b.area_id)?.name ?? "One area";

  return (
    <section>
      <h2 className="text-sm font-light text-foreground">Closed days</h2>
      <p className="mt-1.5 text-xs font-light text-muted-foreground">
        Nothing can be booked on these days, whatever the capacity says. Bank
        holidays and the Christmas shutdown go here. Existing bookings are left
        alone — closing a day does not cancel what is already in the diary, so
        check the diary tab before you close one.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <TextField label="Date" type="date" value={date} onChange={setDate} />
        <SelectField
          label="Applies to"
          value={scope}
          options={[
            { value: "all", label: "Every area" },
            { value: "area", label: "The selected area only" },
          ]}
          onChange={setScope}
        />
        <TextField label="Reason" value={reason} onChange={setReason} placeholder="Optional" />
        <div className="flex items-end">
          <button
            type="button"
            onClick={() => void add()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            <CalendarOff className="h-4 w-4" /> Close
          </button>
        </div>
      </div>

      {blackouts.length > 0 && (
        <ul className="mt-4 space-y-2">
          {blackouts.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between r-card border border-border bg-card px-4 py-3"
            >
              <span className="text-sm font-light text-foreground">
                {formatDay(b.on_date)}
                <span className="ml-2 text-xs text-muted-foreground">{label(b)}</span>
                {b.reason && (
                  <span className="ml-2 text-xs text-muted-foreground">{b.reason}</span>
                )}
              </span>
              <button
                type="button"
                onClick={() => void remove(b)}
                className="text-muted-foreground hover:text-av-bad"
                aria-label="Reopen this day"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
