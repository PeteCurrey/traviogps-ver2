"use client";

import Link from "next/link";
import { AlertTriangle, Database, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/store/format";

/** Shown when the store migration has not been applied to the database. */
export function SchemaNotice({ message }: { message?: string }) {
  return (
    <div className="flex items-start gap-4 r-card border border-av-warn/40 bg-av-warn/10 p-5">
      <Database className="mt-0.5 h-5 w-5 shrink-0 text-av-warn" />
      <div>
        <h3 className="text-sm font-light text-av-ivory">The store database is not set up yet</h3>
        <p className="mt-2 text-sm font-light leading-relaxed text-av-mist">
          {message ??
            "Apply the store migration to your Supabase project, then reload this page. Until then the storefront shows a sample catalogue and checkout is disabled."}
        </p>
        <code className="mt-3 block overflow-x-auto r-control bg-av-canvas px-3 py-2 text-xs text-av-mist">
          supabase/migrations/20261209140000_store_ecommerce_schema.sql
        </code>
      </div>
    </div>
  );
}

export function ErrorNotice({ message }: { message: string }) {
  return (
    <div className="flex items-start gap-3 r-card border border-av-bad/40 bg-av-bad/10 p-4">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-av-bad" />
      <p className="text-sm font-light text-av-bad">{message}</p>
    </div>
  );
}

export function Spinner({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-sm font-light text-av-graphite">
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-light text-foreground">{title}</h1>
        {description && (
          <p className="mt-1.5 text-sm font-light text-muted-foreground">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  href,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "warning" | "danger" | "good";
  href?: string;
}) {
  const body = (
    <div
      className={cn(
        "r-card border bg-card p-5 transition-colors",
        tone === "warning" && "border-av-warn/40",
        tone === "danger" && "border-av-bad/40",
        tone === "good" && "border-av-ok/30",
        tone === "default" && "border-border",
        href && "hover:border-accent/50"
      )}
    >
      <p className="text-[11px] font-light uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
      <p
        className={cn(
          "mt-3 text-2xl font-extralight",
          tone === "warning" ? "text-av-warn" : tone === "danger" ? "text-av-bad" : "text-foreground"
        )}
      >
        {value}
      </p>
      {hint && <p className="mt-1 text-xs font-light text-muted-foreground">{hint}</p>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

/** Money fields are edited in pounds but stored in pence. */
export function MoneyInput({
  label,
  pence,
  onChange,
  hint,
  allowEmpty = false,
  className,
}: {
  label: string;
  pence: number | null | undefined;
  onChange: (pence: number | null) => void;
  hint?: string;
  allowEmpty?: boolean;
  className?: string;
}) {
  const id = `money-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-light text-muted-foreground">
        {label}
      </label>
      <div className="flex items-center r-control border border-border bg-background focus-within:border-accent">
        <span className="pl-3 text-sm font-light text-muted-foreground">£</span>
        <input
          id={id}
          type="number"
          step="0.01"
          min="0"
          value={pence === null || pence === undefined ? "" : (pence / 100).toString()}
          onChange={(e) => {
            const raw = e.target.value;
            if (raw === "") {
              onChange(allowEmpty ? null : 0);
              return;
            }
            onChange(Math.round(Number(raw) * 100));
          }}
          className="h-10 w-full bg-transparent px-2 text-sm font-light text-foreground focus:outline-none"
        />
      </div>
      {hint && <p className="mt-1 text-xs font-light text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = "text",
  required,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  hint?: string;
  type?: string;
  required?: boolean;
  className?: string;
}) {
  const id = `f-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-light text-muted-foreground">
        {label}
        {required && <span className="text-accent"> *</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full r-control border border-border bg-background px-3 text-sm font-light text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none"
      />
      {hint && <p className="mt-1 text-xs font-light text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function NumberField({
  label,
  value,
  onChange,
  hint,
  min = 0,
  className,
}: {
  label: string;
  value: number | null | undefined;
  onChange: (value: number) => void;
  hint?: string;
  min?: number;
  className?: string;
}) {
  const id = `n-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-light text-muted-foreground">
        {label}
      </label>
      <input
        id={id}
        type="number"
        min={min}
        value={value ?? 0}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-10 w-full r-control border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
      />
      {hint && <p className="mt-1 text-xs font-light text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
  hint,
  placeholder,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  hint?: string;
  placeholder?: string;
  className?: string;
}) {
  const id = `t-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-light text-muted-foreground">
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full r-control border border-border bg-background px-3 py-2 text-sm font-light text-foreground placeholder:text-muted-foreground/60 focus:border-accent focus:outline-none"
      />
      {hint && <p className="mt-1 text-xs font-light text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  className?: string;
}) {
  const id = `s-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-light text-muted-foreground">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 w-full r-control border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Comma-separated list editor for text[] columns. */
export function ListField({
  label,
  values,
  onChange,
  hint,
  className,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  hint?: string;
  className?: string;
}) {
  return (
    <TextField
      label={label}
      value={values.join(", ")}
      onChange={(raw) =>
        onChange(
          raw
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean)
        )
      }
      hint={hint ?? "Separate with commas"}
      className={className}
    />
  );
}

/** One-per-line editor for the jsonb string arrays (features, in the box). */
export function LinesField({
  label,
  values,
  onChange,
  hint,
  rows = 5,
  className,
}: {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  hint?: string;
  rows?: number;
  className?: string;
}) {
  return (
    <TextArea
      label={label}
      rows={rows}
      value={values.join("\n")}
      onChange={(raw) => onChange(raw.split("\n").map((v) => v.trim()).filter(Boolean))}
      hint={hint ?? "One per line"}
      className={className}
    />
  );
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 r-control border border-border bg-background px-3 py-2.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 accent-av-accent"
      />
      <span>
        <span className="block text-sm font-light text-foreground">{label}</span>
        {hint && <span className="mt-0.5 block text-xs font-light text-muted-foreground">{hint}</span>}
      </span>
    </label>
  );
}

export function Money({ pence }: { pence: number | null | undefined }) {
  return <span>{formatPrice(pence)}</span>;
}

export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Order received" },
  { value: "confirmed", label: "Confirmed" },
  { value: "processing", label: "Being prepared" },
  { value: "awaiting_fitting", label: "Awaiting fitting" },
  { value: "shipped", label: "Shipped" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: "unpaid", label: "Unpaid" },
  { value: "authorised", label: "Authorised" },
  { value: "paid", label: "Paid" },
  { value: "partially_refunded", label: "Partially refunded" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

export function StatusPill({ status }: { status: string }) {
  const tone =
    status === "completed" || status === "paid"
      ? "bg-av-ok/10 text-av-ok"
      : status === "cancelled" || status === "refunded" || status === "failed"
        ? "bg-av-bad/10 text-av-bad"
        : status === "unpaid"
          ? "bg-av-warn/10 text-av-warn"
          : "bg-accent/10 text-accent";
  const label =
    [...ORDER_STATUS_OPTIONS, ...PAYMENT_STATUS_OPTIONS].find((o) => o.value === status)?.label ??
    status;
  return (
    <span className={cn("inline-flex rounded-full px-2.5 py-1 text-[11px] font-light", tone)}>
      {label}
    </span>
  );
}
