"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, PackageX, TriangleAlert } from "lucide-react";
import { adminLoadStats, StoreSchemaMissingError, type StoreStats } from "@/lib/store/admin";
import { formatPrice } from "@/lib/store/format";
import {
  ErrorNotice,
  PageHeader,
  SchemaNotice,
  Spinner,
  StatCard,
  StatusPill,
} from "@/components/admin/store/shared";

export default function StoreOverviewPage() {
  const [stats, setStats] = useState<StoreStats | null>(null);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminLoadStats()
      .then(setStats)
      .catch((e) => {
        if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
        else setError(e instanceof Error ? e.message : "Could not load store statistics.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <Spinner label="Loading store overview…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Store" description="Sales, stock and orders." />
        <SchemaNotice />
      </>
    );
  if (error) return <ErrorNotice message={error} />;
  if (!stats) return null;

  const peak = Math.max(...stats.revenueByDay.map((d) => d.revenuePence), 1);

  return (
    <div>
      <PageHeader
        title="Store"
        description="Sales, stock and orders at a glance."
        action={
          <Link
            href="/store"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-light text-foreground hover:border-accent hover:text-accent"
          >
            View storefront
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue, last 30 days"
          value={formatPrice(stats.revenue30dPence)}
          hint={`${stats.orderCount30d} order${stats.orderCount30d === 1 ? "" : "s"}`}
        />
        <StatCard
          label="Revenue, all time"
          value={formatPrice(stats.revenuePence)}
          hint={`Average order ${formatPrice(stats.averageOrderPence)}`}
        />
        <StatCard
          label="To fulfil"
          value={String(stats.unfulfilledCount)}
          tone={stats.unfulfilledCount > 0 ? "warning" : "default"}
          hint={`${stats.unpaidCount} awaiting payment`}
          href="/admin/store/orders"
        />
        <StatCard
          label="Stock value at cost"
          value={formatPrice(stats.stockValuePence)}
          hint={`${stats.activeProductCount} of ${stats.productCount} products live`}
          href="/admin/store/inventory"
        />
      </div>

      {(stats.outOfStockCount > 0 || stats.lowStockCount > 0) && (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {stats.outOfStockCount > 0 && (
            <Link
              href="/admin/store/inventory"
              className="flex items-center gap-3 rounded-xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 p-4 text-sm font-light text-[#FFC9C9] hover:border-[#FF6B6B]"
            >
              <PackageX className="h-4 w-4 shrink-0 text-[#FF6B6B]" />
              {stats.outOfStockCount} product{stats.outOfStockCount === 1 ? " is" : "s are"} out of
              stock and cannot be bought.
            </Link>
          )}
          {stats.lowStockCount > 0 && (
            <Link
              href="/admin/store/inventory"
              className="flex items-center gap-3 rounded-xl border border-[#FFB020]/40 bg-[#FFB020]/10 p-4 text-sm font-light text-[#FFD79A] hover:border-[#FFB020]"
            >
              <TriangleAlert className="h-4 w-4 shrink-0 text-[#FFB020]" />
              {stats.lowStockCount} product{stats.lowStockCount === 1 ? " is" : "s are"} below their
              low-stock threshold.
            </Link>
          )}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Revenue chart */}
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-light text-foreground">Revenue, last 30 days</h2>
          {stats.revenue30dPence === 0 ? (
            <p className="py-12 text-center text-sm font-light text-muted-foreground">
              No paid orders in the last 30 days yet.
            </p>
          ) : (
            <div className="mt-6 flex h-40 items-end gap-1">
              {stats.revenueByDay.map((day) => (
                <div key={day.date} className="group relative flex-1">
                  <div
                    className="w-full rounded-t bg-accent/70 transition-colors group-hover:bg-accent"
                    style={{ height: `${Math.max((day.revenuePence / peak) * 140, 2)}px` }}
                  />
                  <span className="pointer-events-none absolute -top-9 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-background px-2 py-1 text-[10px] text-foreground group-hover:block">
                    {new Date(day.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                    {" · "}
                    {formatPrice(day.revenuePence)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Top products */}
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-sm font-light text-foreground">Best sellers</h2>
          {stats.topProducts.length === 0 ? (
            <p className="py-12 text-center text-sm font-light text-muted-foreground">
              Nothing sold yet.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {stats.topProducts.map((p) => (
                <li key={p.name} className="flex items-baseline justify-between gap-4 text-sm font-light">
                  <span className="min-w-0 truncate text-foreground">{p.name}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {p.quantity} · {formatPrice(p.revenuePence)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Recent orders */}
      <section className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <h2 className="text-sm font-light text-foreground">Latest orders</h2>
          <Link href="/admin/store/orders" className="text-xs font-light text-accent hover:underline">
            All orders
          </Link>
        </div>
        {stats.recentOrders.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm font-light text-muted-foreground">
            No orders yet. Once the storefront takes its first order it will appear here.
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {stats.recentOrders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/store/orders?order=${o.order_number}`}
                  className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors hover:bg-secondary"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-light text-foreground">
                      {o.order_number} · {o.customer_name}
                    </span>
                    <span className="block text-xs font-light text-muted-foreground">
                      {new Date(o.placed_at).toLocaleString("en-GB")}
                    </span>
                  </span>
                  <span className="flex items-center gap-3">
                    <StatusPill status={o.status} />
                    <StatusPill status={o.payment_status} />
                    <span className="text-sm font-light text-foreground">
                      {formatPrice(o.total_pence)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
