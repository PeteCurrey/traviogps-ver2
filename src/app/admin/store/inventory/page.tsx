"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { History, Minus, Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { InventoryMovement, StoreProduct } from "@/lib/store/types";
import {
  adminAdjustStock,
  adminListMovements,
  adminListProducts,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { formatPrice, stockState } from "@/lib/store/format";
import {
  ErrorNotice,
  PageHeader,
  SchemaNotice,
  Spinner,
  StatCard,
} from "@/components/admin/store/shared";

const REASONS = [
  { value: "restock", label: "Restock" },
  { value: "manual", label: "Manual correction" },
  { value: "return", label: "Customer return" },
  { value: "damaged", label: "Damaged or written off" },
  { value: "correction", label: "Stock count correction" },
] as const;

export default function AdminInventoryPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [movements, setMovements] = useState<InventoryMovement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [reason, setReason] = useState<(typeof REASONS)[number]["value"]>("restock");

  const load = useCallback(async () => {
    try {
      const [p, m] = await Promise.all([
        adminListProducts(),
        adminListMovements(60).catch(() => [] as InventoryMovement[]),
      ]);
      setProducts(p);
      setMovements(m);
      setSchemaMissing(false);
      setError(null);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else setError(e instanceof Error ? e.message : "Could not load inventory.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const tracked = useMemo(() => products.filter((p) => p.track_inventory), [products]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return tracked.filter((p) => {
      if (term && !`${p.name} ${p.sku ?? ""}`.toLowerCase().includes(term)) return false;
      if (onlyProblems) {
        const state = stockState(p);
        return state === "out_of_stock" || state === "low_stock";
      }
      return true;
    });
  }, [tracked, search, onlyProblems]);

  const adjust = async (product: StoreProduct, variantId: string | null, delta: number) => {
    const result = await adminAdjustStock({
      productId: product.id,
      variantId,
      delta,
      reason,
      note: `${delta > 0 ? "+" : ""}${delta} via admin`,
    });
    if (!result.ok) {
      toast({ title: "Could not adjust stock", description: result.error, variant: "destructive" });
      return;
    }
    void load();
  };

  const productName = (id: string | null) => products.find((p) => p.id === id)?.name ?? "Deleted product";

  if (isLoading) return <Spinner label="Loading inventory…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Inventory" description="Stock levels and movements." />
        <SchemaNotice />
      </>
    );

  const outCount = tracked.filter((p) => stockState(p) === "out_of_stock").length;
  const lowCount = tracked.filter((p) => stockState(p) === "low_stock").length;
  const units = tracked.reduce((n, p) => n + p.stock_quantity, 0);
  const value = tracked.reduce((n, p) => n + p.stock_quantity * (p.cost_pence ?? 0), 0);

  return (
    <div>
      <PageHeader
        title="Inventory"
        description="Every change here is written to the movement ledger, so stock levels always have an explanation."
      />

      {error && <ErrorNotice message={error} />}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Units in stock" value={String(units)} hint={`${tracked.length} tracked products`} />
        <StatCard label="Stock value at cost" value={formatPrice(value)} />
        <StatCard
          label="Low stock"
          value={String(lowCount)}
          tone={lowCount > 0 ? "warning" : "default"}
        />
        <StatCard
          label="Out of stock"
          value={String(outCount)}
          tone={outCount > 0 ? "danger" : "good"}
        />
      </div>

      <div className="mb-6 mt-8 flex flex-wrap items-center gap-3">
        <div className="flex h-10 min-w-60 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products"
            className="w-full bg-transparent text-sm font-light text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setOnlyProblems(!onlyProblems)}
          className={cn(
            "rounded-full border px-4 py-2 text-xs font-light transition-colors",
            onlyProblems
              ? "border-accent bg-accent/10 text-accent"
              : "border-border text-muted-foreground hover:text-foreground"
          )}
        >
          Needs attention
        </button>
        <label className="flex items-center gap-2 text-xs font-light text-muted-foreground">
          Reason for changes
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as typeof reason)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
          >
            {REASONS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-border text-[11px] font-light uppercase tracking-[0.14em] text-muted-foreground">
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">In stock</th>
                <th className="px-5 py-3">Threshold</th>
                <th className="px-5 py-3">Value at cost</th>
                <th className="px-5 py-3 text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visible.flatMap((p) => {
                const variants = (p.variants ?? []).filter((v) => v.track_inventory);
                const rows = [
                  <tr key={p.id} className="transition-colors hover:bg-secondary/50">
                    <td className="px-5 py-4">
                      <span className="block text-sm font-light text-foreground">{p.name}</span>
                      <span className="block text-xs font-light text-muted-foreground">
                        {p.sku ?? p.slug}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "text-sm font-light",
                          stockState(p) === "out_of_stock"
                            ? "text-[#FF6B6B]"
                            : stockState(p) === "low_stock"
                              ? "text-[#FFB020]"
                              : "text-foreground"
                        )}
                      >
                        {variants.length > 0 ? "—" : p.stock_quantity}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                      {p.low_stock_threshold}
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                      {formatPrice(p.stock_quantity * (p.cost_pence ?? 0))}
                    </td>
                    <td className="px-5 py-4">
                      {variants.length === 0 && (
                        <Stepper
                          onAdjust={(delta) => adjust(p, null, delta)}
                          current={p.stock_quantity}
                        />
                      )}
                    </td>
                  </tr>,
                ];
                for (const v of variants) {
                  rows.push(
                    <tr key={v.id} className="bg-background/40">
                      <td className="px-5 py-3 pl-10 text-sm font-light text-muted-foreground">
                        ↳ {v.name}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={cn(
                            "text-sm font-light",
                            v.stock_quantity <= 0
                              ? "text-[#FF6B6B]"
                              : v.stock_quantity <= p.low_stock_threshold
                                ? "text-[#FFB020]"
                                : "text-foreground"
                          )}
                        >
                          {v.stock_quantity}
                        </span>
                      </td>
                      <td className="px-5 py-3" />
                      <td className="px-5 py-3 text-sm font-light text-muted-foreground">
                        {formatPrice(v.stock_quantity * (p.cost_pence ?? 0))}
                      </td>
                      <td className="px-5 py-3">
                        <Stepper
                          onAdjust={(delta) => adjust(p, v.id, delta)}
                          current={v.stock_quantity}
                        />
                      </td>
                    </tr>
                  );
                }
                return rows;
              })}
            </tbody>
          </table>
        </div>
        {visible.length === 0 && (
          <p className="px-6 py-12 text-center text-sm font-light text-muted-foreground">
            {tracked.length === 0
              ? "No stock-tracked products yet."
              : "Nothing matches that filter."}
          </p>
        )}
      </div>

      {/* Movement ledger */}
      <section className="mt-8 overflow-hidden rounded-xl border border-border bg-card">
        <h2 className="flex items-center gap-2 border-b border-border px-6 py-4 text-sm font-light text-foreground">
          <History className="h-4 w-4 text-accent" />
          Recent stock movements
        </h2>
        {movements.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm font-light text-muted-foreground">
            No movements recorded yet. Orders and manual adjustments both appear here.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {movements.map((m) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-6 py-3">
                <span className="min-w-0">
                  <span className="block truncate text-sm font-light text-foreground">
                    {productName(m.product_id)}
                  </span>
                  <span className="block text-xs font-light text-muted-foreground">
                    {new Date(m.created_at).toLocaleString("en-GB")} · {m.reason}
                    {m.note ? ` · ${m.note}` : ""}
                  </span>
                </span>
                <span
                  className={cn(
                    "shrink-0 text-sm font-light",
                    m.delta > 0 ? "text-[#4ADE80]" : "text-[#FF6B6B]"
                  )}
                >
                  {m.delta > 0 ? "+" : ""}
                  {m.delta}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stepper({
  onAdjust,
  current,
}: {
  onAdjust: (delta: number) => void;
  current: number;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {[-10, -1].map((d) => (
        <button
          key={d}
          type="button"
          disabled={current <= 0}
          onClick={() => onAdjust(d)}
          className="rounded border border-border px-2 py-1 text-xs font-light text-muted-foreground transition-colors hover:border-[#FF6B6B] hover:text-[#FF6B6B] disabled:opacity-40"
        >
          {d}
        </button>
      ))}
      <Minus className="h-3 w-3 text-border" />
      {[1, 10, 25].map((d) => (
        <button
          key={d}
          type="button"
          onClick={() => onAdjust(d)}
          className="rounded border border-border px-2 py-1 text-xs font-light text-muted-foreground transition-colors hover:border-accent hover:text-accent"
        >
          +{d}
        </button>
      ))}
      <Plus className="h-3 w-3 text-border" />
    </div>
  );
}
