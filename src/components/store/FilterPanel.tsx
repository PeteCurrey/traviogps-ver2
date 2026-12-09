"use client";

import { Star, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CatalogFilters, Facets } from "@/lib/store/catalog";
import { PRICE_BUCKETS } from "@/lib/store/catalog";
import { formatPrice } from "@/lib/store/format";

type Patch = Partial<CatalogFilters>;

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-[#262D3D] py-5 last:border-b-0">
      <h3 className="mb-3 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">{title}</h3>
      {children}
    </div>
  );
}

function Check({
  label,
  count,
  checked,
  onChange,
}: {
  label: string;
  count?: number;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 py-1.5 text-sm font-light text-[#C9CFDB] transition-colors hover:text-[#F5F5F5]">
      <span
        className={cn(
          "flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
          checked ? "border-[#FF6B1A] bg-[#FF6B1A]" : "border-[#3A4253] bg-transparent"
        )}
      >
        {checked && (
          <svg viewBox="0 0 10 8" className="h-2 w-2.5 fill-none stroke-[#0B0F19] stroke-[2]">
            <path d="M1 4 3.5 6.5 9 1" />
          </svg>
        )}
      </span>
      <input
        type="checkbox"
        className="sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-xs text-[#555C6B]">{count}</span>}
    </label>
  );
}

const toggle = (list: string[] | undefined, value: string): string[] => {
  const current = list ?? [];
  return current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
};

export function FilterPanel({
  filters,
  facets,
  onChange,
  onReset,
  className,
}: {
  filters: CatalogFilters;
  facets: Facets;
  onChange: (patch: Patch) => void;
  onReset: () => void;
  className?: string;
}) {
  const activeBucket = PRICE_BUCKETS.findIndex(
    (b) => (b.min ?? null) === (filters.minPence ?? null) && (b.max ?? null) === (filters.maxPence ?? null)
  );

  return (
    <div className={cn("divide-y divide-[#262D3D]", className)}>
      <Group title="How it is fitted">
        {facets.fitting.map((f) => (
          <Check
            key={f.value}
            label={f.label}
            count={f.count}
            checked={filters.fitting?.includes(f.value) ?? false}
            onChange={() => onChange({ fitting: toggle(filters.fitting, f.value) })}
          />
        ))}
      </Group>

      {facets.thatcham.length > 0 && (
        <Group title="Insurance approval">
          {facets.thatcham.map((f) => (
            <Check
              key={f.value}
              label={f.label}
              count={f.count}
              checked={filters.thatcham?.includes(f.value) ?? false}
              onChange={() => onChange({ thatcham: toggle(filters.thatcham, f.value) })}
            />
          ))}
        </Group>
      )}

      <Group title="Price">
        <div className="space-y-0.5">
          {PRICE_BUCKETS.map((bucket, i) => (
            <Check
              key={bucket.label}
              label={bucket.label}
              checked={activeBucket === i}
              onChange={(next) =>
                onChange(
                  next
                    ? { minPence: bucket.min ?? null, maxPence: bucket.max ?? null }
                    : { minPence: null, maxPence: null }
                )
              }
            />
          ))}
        </div>
        {facets.priceBounds.max > 0 && (
          <p className="mt-3 text-xs font-light text-[#555C6B]">
            {formatPrice(facets.priceBounds.min)} – {formatPrice(facets.priceBounds.max)} in this
            selection
          </p>
        )}
      </Group>

      {facets.vehicleTypes.length > 0 && (
        <Group title="Vehicle">
          {facets.vehicleTypes.slice(0, 10).map((f) => (
            <Check
              key={f.value}
              label={f.label}
              count={f.count}
              checked={filters.vehicleTypes?.includes(f.value) ?? false}
              onChange={() => onChange({ vehicleTypes: toggle(filters.vehicleTypes, f.value) })}
            />
          ))}
        </Group>
      )}

      <Group title="Ongoing cost">
        <Check
          label="No subscription required"
          checked={filters.noSubscription ?? false}
          onChange={(next) => onChange({ noSubscription: next })}
        />
        <Check
          label="On offer"
          checked={filters.onOfferOnly ?? false}
          onChange={(next) => onChange({ onOfferOnly: next })}
        />
      </Group>

      <Group title="Availability">
        <Check
          label="In stock only"
          checked={filters.inStockOnly ?? false}
          onChange={(next) => onChange({ inStockOnly: next })}
        />
      </Group>

      <Group title="Rating">
        {[4.5, 4].map((min) => (
          <label
            key={min}
            className="flex cursor-pointer items-center gap-3 py-1.5 text-sm font-light text-[#C9CFDB] hover:text-[#F5F5F5]"
          >
            <span
              className={cn(
                "flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                filters.minRating === min ? "border-[#FF6B1A]" : "border-[#3A4253]"
              )}
            >
              {filters.minRating === min && <span className="h-2 w-2 rounded-full bg-[#FF6B1A]" />}
            </span>
            <input
              type="radio"
              name="rating"
              className="sr-only"
              checked={filters.minRating === min}
              onChange={() => onChange({ minRating: filters.minRating === min ? null : min })}
            />
            <span className="flex items-center gap-1.5">
              <Star className="h-3 w-3 fill-[#FF6B1A] text-[#FF6B1A]" />
              {min} and up
            </span>
          </label>
        ))}
      </Group>

      {facets.connectivity.length > 0 && (
        <Group title="Connectivity">
          {facets.connectivity.map((f) => (
            <Check
              key={f.value}
              label={f.label}
              count={f.count}
              checked={filters.connectivity?.includes(f.value) ?? false}
              onChange={() => onChange({ connectivity: toggle(filters.connectivity, f.value) })}
            />
          ))}
        </Group>
      )}

      <div className="py-5">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 text-sm font-light text-[#999999] transition-colors hover:text-[#FF6B1A]"
        >
          <X className="h-3.5 w-3.5" />
          Clear all filters
        </button>
      </div>
    </div>
  );
}
