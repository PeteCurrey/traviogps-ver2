"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck, Loader2, MapPin, Phone, Sun, Sunset } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  WINDOW_LABELS,
  availableSlots,
  byDate,
  coverageFor,
  outwardCode,
  type Coverage,
  type FittingArea,
  type FittingSlot,
  type FittingWindow,
} from "@/lib/store/fitting";

export interface SlotSelection {
  areaId: string;
  areaName: string;
  date: string;
  window: FittingWindow;
}

/**
 * Picks a real installation slot.
 *
 * Three states, in order, because that is the order the questions actually
 * arise in: do you come here, when can you come, and morning or afternoon.
 * Nothing is offered that cannot be honoured: the dates come from live
 * capacity minus bookings already held, so a date shown here is a date that
 * will still be accepted when the order is placed.
 *
 * When the booking tables are not there yet, coverage comes back `unknown` and
 * this hands over to a written preference instead of pretending to have a
 * diary. `onUnavailable` is how the parent learns to show that fallback.
 */
export function FittingSlotPicker({
  postcode,
  value,
  onChange,
  onUnavailable,
}: {
  /** The install address postcode, lifted from the checkout's address fields. */
  postcode: string;
  value: SlotSelection | null;
  onChange: (selection: SlotSelection | null) => void;
  onUnavailable: (unavailable: boolean) => void;
}) {
  const [coverage, setCoverage] = useState<Coverage | null>(null);
  const [slots, setSlots] = useState<FittingSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const outward = outwardCode(postcode);

  // Look up coverage whenever the outward code changes, not on every keystroke
  // of the rest of the postcode.
  useEffect(() => {
    let cancelled = false;
    if (!/^[A-Z]{1,2}\d/.test(outward)) {
      setCoverage(null);
      setSlots([]);
      onChange(null);
      onUnavailable(false);
      return;
    }

    setLoading(true);
    (async () => {
      const result = await coverageFor(outward);
      if (cancelled) return;
      setCoverage(result);
      onUnavailable(result.state === "unknown");

      if (result.state === "covered") {
        const found = await availableSlots(result.area);
        if (cancelled) return;
        setSlots(found);
        // A covered area with no capacity at all is the same problem as no
        // diary: let the parent fall back rather than showing an empty month.
        onUnavailable(found.length === 0);
      } else {
        setSlots([]);
      }
      setLoading(false);
    })();

    return () => {
      cancelled = true;
    };
    // onChange and onUnavailable are stable callbacks from the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outward]);

  const grouped = useMemo(() => byDate(slots), [slots]);
  const dates = useMemo(() => [...grouped.keys()].sort(), [grouped]);

  const area: FittingArea | null = coverage?.state === "covered" ? coverage.area : null;

  if (!outward) {
    return (
      <p className="text-sm font-light leading-relaxed text-av-mist">
        Enter the postcode the vehicle will be at and we will show you the dates our
        engineers actually have free.
      </p>
    );
  }

  if (loading && !coverage) {
    return (
      <p className="flex items-center gap-2 text-sm font-light leading-relaxed text-av-mist">
        <Loader2 className="h-4 w-4 animate-spin" />
        Checking coverage for {outward}
      </p>
    );
  }

  if (coverage?.state === "invalid") {
    return (
      <p className="text-sm font-light leading-relaxed text-av-mist">
        That does not look like a UK postcode yet. Keep typing.
      </p>
    );
  }

  if (coverage?.state === "not-covered") {
    return (
      <Notice tone="warn">
        <strong className="font-normal text-av-ivory">
          We do not have a mobile engineer covering {coverage.outward} yet.
        </strong>{" "}
        We can still fit it, but it needs arranging by hand rather than booking here.
        Choose delivery instead, or call us on 0800 058 4001 and we will sort a visit.
      </Notice>
    );
  }

  if (coverage?.state === "unknown" || (area && dates.length === 0 && !loading)) {
    return (
      <Notice tone="info">
        Our live fitting diary is not available at the moment, so we will arrange your
        slot by phone instead. Tell us below when suits and we will call to confirm.
      </Notice>
    );
  }

  if (!area) return null;

  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-2 text-sm font-light leading-relaxed text-av-mist">
        <MapPin className="h-4 w-4 text-av-ivory" />
        <span>
          <strong className="font-normal text-av-ivory">{area.name}</strong> covers{" "}
          {outward}. Earliest we can be with you is{" "}
          {area.lead_time_days === 0
            ? "today"
            : `${area.lead_time_days} working day${area.lead_time_days === 1 ? "" : "s"} away`}
          .
        </span>
      </p>
      {area.notes && <p className="text-xs font-light text-av-mist">{area.notes}</p>}

      <div>
        <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-av-mist">
          Choose a date
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-5">
          {dates.slice(0, 20).map((date) => {
            const daySlots = grouped.get(date) ?? [];
            const free = daySlots.reduce((n, s) => n + s.slotsFree, 0);
            const selected = value?.date === date;
            const d = new Date(`${date}T00:00:00`);
            return (
              <button
                key={date}
                type="button"
                onClick={() =>
                  onChange({
                    areaId: area.id,
                    areaName: area.name,
                    date,
                    window: daySlots[0].window,
                  })
                }
                className={cn(
                  "r-card border px-3 py-3 text-left transition-colors",
                  selected
                    ? "border-av-accent bg-av-accent/10 text-av-ivory"
                    : "border-av-line hover:border-av-line-strong"
                )}
              >
                <span className="block text-xs opacity-70">
                  {d.toLocaleDateString("en-GB", { weekday: "short" })}
                </span>
                <span className="block text-sm font-light">
                  {d.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </span>
                <span className="block text-[11px] opacity-70">
                  {free} slot{free === 1 ? "" : "s"}
                </span>
              </button>
            );
          })}
        </div>
        {dates.length > 20 && (
          <p className="mt-2 text-xs font-light text-av-mist">
            Showing the next 20 available dates. Need something further out? Mention it in
            the notes and we will arrange it.
          </p>
        )}
      </div>

      {value && (
        <div>
          <p className="mb-2 text-[11px] uppercase tracking-[0.18em] text-av-mist">
            Morning or afternoon
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {(grouped.get(value.date) ?? []).map((slot) => {
              const selected = value.window === slot.window;
              const Icon = slot.window === "am" ? Sun : Sunset;
              return (
                <button
                  key={slot.window}
                  type="button"
                  onClick={() => onChange({ ...value, window: slot.window })}
                  className={cn(
                    "flex items-start gap-3 r-card border px-4 py-3 text-left transition-colors",
                    selected
                      ? "border-av-accent bg-av-accent/10 text-av-ivory"
                      : "border-av-line hover:border-av-line-strong"
                  )}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <span className="block text-sm font-light">
                      {WINDOW_LABELS[slot.window]}
                    </span>
                    <span className="block text-xs opacity-70">
                      {slot.slotsFree} of {slot.slotsTotal} free
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {value && (
        <Notice tone="good">
          <CalendarCheck className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            We will hold{" "}
            <strong className="font-normal text-av-ivory">
              {new Date(`${value.date}T00:00:00`).toLocaleDateString("en-GB", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
              , {value.window === "am" ? "morning" : "afternoon"}
            </strong>{" "}
            when you place the order. The engineer calls the evening before with a tighter
            two-hour window.
          </span>
        </Notice>
      )}
    </div>
  );
}

function Notice({
  tone,
  children,
}: {
  tone: "info" | "warn" | "good";
  children: React.ReactNode;
}) {
  return (
    <p
      className={cn(
        "flex items-start gap-2 r-card border px-4 py-3 text-xs font-light leading-relaxed",
        tone === "warn" && "border-av-warn/40 bg-av-warn/10 text-av-warn",
        tone === "info" && "border-av-line bg-av-panel text-av-mist",
        tone === "good" && "border-av-ok/40 bg-av-ok/10 text-av-mist"
      )}
    >
      {tone === "warn" && <Phone className="mt-0.5 h-4 w-4 shrink-0 text-av-warn" />}
      {children}
    </p>
  );
}
