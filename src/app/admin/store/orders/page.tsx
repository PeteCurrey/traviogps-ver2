"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { OrderStatus, PaymentStatus, StoreOrder } from "@/lib/store/types";
import {
  adminCancelOrder,
  adminListOrders,
  adminUpdateOrder,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { formatPrice } from "@/lib/store/format";
import {
  ErrorNotice,
  ORDER_STATUS_OPTIONS,
  PAYMENT_STATUS_OPTIONS,
  PageHeader,
  SchemaNotice,
  SelectField,
  Spinner,
  StatusPill,
  TextArea,
  TextField,
} from "@/components/admin/store/shared";

export default function AdminOrdersPage() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await adminListOrders();
      setOrders(data);
      setSchemaMissing(false);
      setError(null);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else setError(e instanceof Error ? e.message : "Could not load orders.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  // Deep link from the overview: ?order=TRV-1041
  useEffect(() => {
    const wanted = searchParams.get("order");
    if (!wanted || orders.length === 0) return;
    const match = orders.find((o) => o.order_number === wanted);
    if (match) setSelectedId(match.id);
  }, [searchParams, orders]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!term) return true;
      return `${o.order_number} ${o.customer_name} ${o.email}`.toLowerCase().includes(term);
    });
  }, [orders, search, statusFilter]);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  const patch = async (
    order: StoreOrder,
    changes: Partial<Pick<StoreOrder, "status" | "payment_status" | "internal_note" | "tracking_number" | "carrier">>
  ) => {
    setOrders((list) => list.map((o) => (o.id === order.id ? { ...o, ...changes } : o)));
    try {
      await adminUpdateOrder(order.id, changes);
    } catch (e) {
      toast({
        title: "Could not update the order",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
      void load();
    }
  };

  const cancel = async (order: StoreOrder) => {
    const restock = window.confirm(
      `Cancel ${order.order_number}?\n\nOK — cancel and put the stock back.\nCancel — cancel without restocking.`
    );
    try {
      await adminCancelOrder(order, restock);
      toast({
        title: `${order.order_number} cancelled`,
        description: restock ? "Stock has been returned to inventory." : "Stock was left unchanged.",
      });
      void load();
    } catch (e) {
      toast({
        title: "Could not cancel",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  if (isLoading) return <Spinner label="Loading orders…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Orders" description="Sales from the storefront." />
        <SchemaNotice />
      </>
    );

  return (
    <div>
      <PageHeader
        title="Orders"
        description={`${orders.length} order${orders.length === 1 ? "" : "s"} in total.`}
      />

      {error && <ErrorNotice message={error} />}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex h-10 min-w-60 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order number, name or email"
            className="w-full bg-transparent text-sm font-light text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as OrderStatus | "all")}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
        >
          <option value="all">All statuses</option>
          {ORDER_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-light text-foreground">
            {orders.length === 0 ? "No orders yet" : "Nothing matches that"}
          </p>
          <p className="mt-2 text-sm font-light text-muted-foreground">
            {orders.length === 0
              ? "Orders placed in the storefront appear here immediately, with stock already adjusted."
              : "Try a different search or status."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-[11px] font-light uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => setSelectedId(o.id)}
                    className="cursor-pointer transition-colors hover:bg-secondary/50"
                  >
                    <td className="px-5 py-4">
                      <span className="block text-sm font-light text-foreground">{o.order_number}</span>
                      <span className="block text-xs font-light text-muted-foreground">
                        {new Date(o.placed_at).toLocaleDateString("en-GB")}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="block text-sm font-light text-foreground">{o.customer_name}</span>
                      <span className="block text-xs font-light text-muted-foreground">{o.email}</span>
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                      {(o.items ?? []).reduce((n, i) => n + i.quantity, 0)}
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-foreground">
                      {formatPrice(o.total_pence)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusPill status={o.status} />
                    </td>
                    <td className="px-5 py-4">
                      <StatusPill status={o.payment_status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selected && (
        <OrderDetail
          order={selected}
          onClose={() => setSelectedId(null)}
          onPatch={(changes) => patch(selected, changes)}
          onCancel={() => cancel(selected)}
        />
      )}
    </div>
  );
}

function OrderDetail({
  order,
  onClose,
  onPatch,
  onCancel,
}: {
  order: StoreOrder;
  onClose: () => void;
  onPatch: (
    changes: Partial<
      Pick<StoreOrder, "status" | "payment_status" | "internal_note" | "tracking_number" | "carrier">
    >
  ) => void;
  onCancel: () => void;
}) {
  const [note, setNote] = useState(order.internal_note ?? "");
  const [tracking, setTracking] = useState(order.tracking_number ?? "");
  const [carrier, setCarrier] = useState(order.carrier ?? "");

  return (
    <div className="fixed inset-0 z-[80] flex">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto flex h-full w-full max-w-2xl flex-col border-l border-border bg-card">
        <header className="flex items-start justify-between gap-4 border-b border-border p-6">
          <div>
            <h2 className="text-lg font-light text-foreground">{order.order_number}</h2>
            <p className="mt-1 text-xs font-light text-muted-foreground">
              Placed {new Date(order.placed_at).toLocaleString("en-GB")} ·{" "}
              {order.fulfilment_method === "delivery" ? "Delivery" : "Mobile fitting"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Order status"
              value={order.status}
              options={ORDER_STATUS_OPTIONS}
              onChange={(v) => onPatch({ status: v as OrderStatus })}
            />
            <SelectField
              label="Payment status"
              value={order.payment_status}
              options={PAYMENT_STATUS_OPTIONS}
              onChange={(v) => onPatch({ payment_status: v as PaymentStatus })}
            />
          </div>

          {/* Items */}
          <section className="overflow-hidden rounded-xl border border-border">
            <h3 className="border-b border-border bg-background px-5 py-3 text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
              Items
            </h3>
            <ul className="divide-y divide-border">
              {(order.items ?? []).map((item) => (
                <li key={item.id} className="flex items-start justify-between gap-4 px-5 py-3">
                  <span>
                    <span className="block text-sm font-light text-foreground">
                      {item.quantity} × {item.name}
                    </span>
                    {item.variant_name && (
                      <span className="block text-xs font-light text-muted-foreground">
                        {item.variant_name}
                      </span>
                    )}
                    {item.sku && (
                      <span className="block text-xs font-light text-muted-foreground">{item.sku}</span>
                    )}
                  </span>
                  <span className="text-sm font-light text-foreground">
                    {formatPrice(item.line_total_pence)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="space-y-2 border-t border-border bg-background px-5 py-4 text-sm font-light">
              <Row label="Subtotal" value={formatPrice(order.items_subtotal_pence)} />
              {order.discount_pence > 0 && (
                <Row
                  label={`Discount${order.discount_code ? ` (${order.discount_code})` : ""}`}
                  value={`−${formatPrice(order.discount_pence)}`}
                />
              )}
              <Row
                label={order.fulfilment_method === "delivery" ? "Delivery" : "Fitting"}
                value={order.shipping_pence === 0 ? "Included" : formatPrice(order.shipping_pence)}
              />
              <Row label="Of which VAT" value={formatPrice(order.vat_pence)} />
              <div className="flex justify-between border-t border-border pt-2 text-base">
                <span className="text-muted-foreground">Total</span>
                <span className="text-foreground">{formatPrice(order.total_pence)}</span>
              </div>
            </div>
          </section>

          {/* Customer */}
          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border p-5">
              <h3 className="text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
                Customer
              </h3>
              <p className="mt-3 text-sm font-light text-foreground">{order.customer_name}</p>
              <a
                href={`mailto:${order.email}`}
                className="mt-1 block text-sm font-light text-accent hover:underline"
              >
                {order.email}
              </a>
              {order.phone && (
                <a
                  href={`tel:${order.phone}`}
                  className="mt-1 block text-sm font-light text-accent hover:underline"
                >
                  {order.phone}
                </a>
              )}
            </div>
            <div className="rounded-xl border border-border p-5">
              <h3 className="text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
                {order.fulfilment_method === "delivery" ? "Deliver to" : "Fit at"}
              </h3>
              <address className="mt-3 text-sm font-light not-italic leading-relaxed text-foreground">
                {[
                  order.shipping_address?.line1,
                  order.shipping_address?.line2,
                  order.shipping_address?.city,
                  order.shipping_address?.county,
                  order.shipping_address?.postcode,
                ]
                  .filter(Boolean)
                  .map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
              </address>
            </div>
          </section>

          {(order.vehicle_details?.registration || order.fitting_preference) && (
            <section className="rounded-xl border border-border p-5">
              <h3 className="text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
                Fitting
              </h3>
              {order.vehicle_details?.registration && (
                <p className="mt-3 text-sm font-light text-foreground">
                  {order.vehicle_details.registration}
                  {order.vehicle_details.make ? ` · ${order.vehicle_details.make}` : ""}
                  {order.vehicle_details.model ? ` ${order.vehicle_details.model}` : ""}
                  {order.vehicle_details.year ? ` (${order.vehicle_details.year})` : ""}
                </p>
              )}
              {order.fitting_preference && (
                <p className="mt-2 text-sm font-light text-muted-foreground">
                  Prefers: {order.fitting_preference}
                </p>
              )}
            </section>
          )}

          {order.customer_note && (
            <section className="rounded-xl border border-border p-5">
              <h3 className="text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
                Customer note
              </h3>
              <p className="mt-3 text-sm font-light leading-relaxed text-foreground">
                {order.customer_note}
              </p>
            </section>
          )}

          {/* Dispatch */}
          <section className="rounded-xl border border-border p-5">
            <h3 className="mb-4 text-xs font-light uppercase tracking-[0.14em] text-muted-foreground">
              Dispatch
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField label="Carrier" value={carrier} onChange={setCarrier} />
              <TextField label="Tracking number" value={tracking} onChange={setTracking} />
            </div>
            <button
              type="button"
              onClick={() => onPatch({ carrier, tracking_number: tracking })}
              className="mt-4 rounded-full border border-border px-4 py-2 text-sm font-light text-foreground hover:border-accent hover:text-accent"
            >
              Save dispatch details
            </button>
          </section>

          {/* Internal note */}
          <section className="rounded-xl border border-border p-5">
            <TextArea
              label="Internal note"
              value={note}
              onChange={setNote}
              hint="Only staff see this. The customer never does."
            />
            <button
              type="button"
              onClick={() => onPatch({ internal_note: note })}
              className="mt-3 rounded-full border border-border px-4 py-2 text-sm font-light text-foreground hover:border-accent hover:text-accent"
            >
              Save note
            </button>
          </section>
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-border p-6">
          <button
            type="button"
            onClick={onCancel}
            disabled={order.status === "cancelled"}
            className={cn(
              "text-sm font-light transition-colors",
              order.status === "cancelled"
                ? "cursor-not-allowed text-muted-foreground/50"
                : "text-[#FF6B6B] hover:underline"
            )}
          >
            {order.status === "cancelled" ? "Already cancelled" : "Cancel order"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
