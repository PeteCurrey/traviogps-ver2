"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  Check,
  Clock,
  CreditCard,
  PackageCheck,
  PackageSearch,
  Truck,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { lookupOrder } from "@/lib/store/queries";
import { formatPrice } from "@/lib/store/format";
import type { StoreOrder, StoreOrderItem, OrderStatus } from "@/lib/store/types";

const STATUS_STEPS: { status: OrderStatus[]; label: string; icon: typeof Check }[] = [
  { status: ["pending"], label: "Order received", icon: Check },
  { status: ["confirmed", "processing"], label: "Confirmed", icon: CreditCard },
  { status: ["awaiting_fitting"], label: "Fitting booked", icon: Wrench },
  { status: ["shipped"], label: "On its way", icon: Truck },
  { status: ["completed"], label: "Complete", icon: PackageCheck },
];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Order received",
  confirmed: "Confirmed",
  processing: "Being prepared",
  awaiting_fitting: "Awaiting fitting",
  shipped: "Shipped",
  completed: "Completed",
  cancelled: "Cancelled",
  refunded: "Refunded",
};

export function OrderView({ orderNumber }: { orderNumber?: string }) {
  const searchParams = useSearchParams();
  const justPlaced = searchParams.get("placed") === "1";

  const [number, setNumber] = useState(orderNumber ?? "");
  const [email, setEmail] = useState("");
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [items, setItems] = useState<StoreOrderItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const load = useCallback(async (orderNo: string, mail: string) => {
    setIsLoading(true);
    setError(null);
    const result = await lookupOrder(orderNo, mail);
    setIsLoading(false);
    if (!result.ok || !result.order) {
      setError(result.error ?? "No order found for those details.");
      setOrder(null);
      return;
    }
    setOrder(result.order);
    setItems(result.items ?? []);
  }, []);

  // Straight after checkout we already know the email, handed over out of band.
  useEffect(() => {
    if (!justPlaced || !orderNumber) return;
    try {
      const raw = window.sessionStorage.getItem("travio.store.last-order");
      if (!raw) return;
      const stash = JSON.parse(raw) as { orderNumber?: string; email?: string };
      if (stash.orderNumber === orderNumber && stash.email) {
        setEmail(stash.email);
        void load(orderNumber, stash.email);
      }
    } catch {
      /* fall through to the lookup form */
    }
  }, [justPlaced, orderNumber, load]);

  const activeStep = order
    ? STATUS_STEPS.findIndex((s) => s.status.includes(order.status))
    : -1;

  return (
    <div className="container-premium py-14 md:py-20">
      {justPlaced && (
        <div className="mb-10 flex flex-col items-start gap-4 r-card border border-av-ok/30 bg-av-ok/10 p-6 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-av-ok/20">
            <Check className="h-5 w-5 text-av-ok" />
          </span>
          <div>
            <h1 className="text-xl font-light text-av-ivory">
              Thank you. Order {orderNumber} is in.
            </h1>
            <p className="mt-1 text-sm font-light leading-relaxed text-av-mist">
              We have emailed a confirmation. One of our team will call within one working day to
              confirm stock, take payment and book your engineer.
            </p>
          </div>
        </div>
      )}

      {!justPlaced && (
        <>
          <h1 className="text-3xl font-extralight text-av-ivory md:text-4xl">Track an order</h1>
          <p className="mt-2 text-sm font-light text-av-graphite">
            Your order number and the email you ordered with is all we need.
          </p>
        </>
      )}

      {!order && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(number, email);
          }}
          className="mt-8 max-w-xl r-card border border-av-line bg-av-panel p-6 md:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-number"
                className="mb-2 block t-label text-av-graphite"
              >
                Order number
              </label>
              <input
                id="order-number"
                value={number}
                onChange={(e) => setNumber(e.target.value.toUpperCase())}
                placeholder="TRV-1041"
                className="field"
              />
            </div>
            <div>
              <label
                htmlFor="order-email"
                className="mb-2 block t-label text-av-graphite"
              >
                Email
              </label>
              <input
                id="order-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="field"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 flex items-center gap-2 text-sm font-light text-av-bad">
              <AlertCircle className="h-4 w-4" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 btn btn-primary disabled:opacity-60"
          >
            <PackageSearch className="h-4 w-4" />
            {isLoading ? "Looking…" : "Find my order"}
          </button>

          <p className="mt-5 text-xs font-light text-av-graphite">
            Cannot find it? Call 0330 060 0499 or{" "}
            <Link href="/contact" className="text-av-accent hover:underline">
              send us a message
            </Link>
            .
          </p>
        </form>
      )}

      {order && (
        <div className="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* Progress */}
            <section className="r-card border border-av-line bg-av-panel p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="t-label text-av-graphite">
                    Order
                  </p>
                  <p className="mt-1 text-xl font-light text-av-ivory">{order.order_number}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-light",
                    order.status === "cancelled" || order.status === "refunded"
                      ? "bg-av-bad/10 text-av-bad"
                      : order.status === "completed"
                        ? "bg-av-ok/10 text-av-ok"
                        : "bg-av-accent/10 text-av-accent"
                  )}
                >
                  {STATUS_LABELS[order.status]}
                </span>
              </div>

              {order.status !== "cancelled" && order.status !== "refunded" && (
                <ol className="mt-8 space-y-4">
                  {STATUS_STEPS.map((step, i) => {
                    const done = activeStep >= i;
                    const Icon = step.icon;
                    return (
                      <li key={step.label} className="flex items-center gap-4">
                        <span
                          className={cn(
                            "flex h-8 w-8 items-center justify-center rounded-full border",
                            done
                              ? "border-av-accent bg-av-accent/15 text-av-accent"
                              : "border-av-line text-av-graphite"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={cn(
                            "text-sm font-light",
                            done ? "text-av-ivory" : "text-av-graphite"
                          )}
                        >
                          {step.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              )}

              {order.tracking_number && (
                <p className="mt-6 flex items-center gap-2 border-t border-av-line pt-5 text-sm font-light text-av-mist">
                  <Truck className="h-4 w-4 text-av-accent" />
                  {order.carrier ? `${order.carrier} · ` : ""}
                  {order.tracking_number}
                </p>
              )}

              <p className="mt-6 flex items-center gap-2 text-xs font-light text-av-graphite">
                <Clock className="h-3.5 w-3.5" />
                Placed {new Date(order.placed_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </section>

            {/* Items */}
            <section className="overflow-hidden r-card border border-av-line bg-av-panel">
              <h2 className="border-b border-av-line px-6 py-4 t-label-lg text-av-ivory">
                Items
              </h2>
              <ul className="divide-y divide-av-line">
                {items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 px-6 py-4">
                    <span>
                      <span className="block text-sm font-light text-av-ivory">
                        {item.quantity} × {item.name}
                      </span>
                      {item.variant_name && (
                        <span className="block text-xs font-light text-av-graphite">
                          {item.variant_name}
                        </span>
                      )}
                    </span>
                    <span className="text-sm font-light text-av-mist">
                      {formatPrice(item.line_total_pence)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Totals */}
          <aside className="space-y-6">
            <div className="r-card border border-av-line bg-av-panel p-6">
              <h2 className="t-label-lg text-av-ivory">Total</h2>
              <div className="mt-5 space-y-3 text-sm font-light">
                <Row label="Subtotal" value={formatPrice(order.items_subtotal_pence)} />
                {order.discount_pence > 0 && (
                  <Row label={`Discount${order.discount_code ? ` (${order.discount_code})` : ""}`} value={`−${formatPrice(order.discount_pence)}`} />
                )}
                <Row
                  label={order.fulfilment_method === "delivery" ? "Delivery" : "Fitting"}
                  value={order.shipping_pence === 0 ? "Included" : formatPrice(order.shipping_pence)}
                />
              </div>
              <div className="mt-5 flex items-baseline justify-between border-t border-av-line pt-5">
                <span className="text-sm font-light text-av-mist">Paid or due</span>
                <span className="text-2xl font-extralight text-av-ivory">
                  {formatPrice(order.total_pence)}
                </span>
              </div>
              <p className="mt-1 text-xs font-light text-av-graphite">
                Includes {formatPrice(order.vat_pence)} VAT ·{" "}
                {order.payment_status === "paid" ? "Paid" : "Payment outstanding"}
              </p>
            </div>

            <div className="r-card border border-av-line bg-av-panel p-6">
              <h2 className="t-label-lg text-av-ivory">
                {order.fulfilment_method === "delivery" ? "Delivery to" : "Fitting at"}
              </h2>
              <address className="mt-4 text-sm font-light not-italic leading-relaxed text-av-mist">
                {order.customer_name}
                <br />
                {[
                  order.shipping_address?.line1,
                  order.shipping_address?.line2,
                  order.shipping_address?.city,
                  order.shipping_address?.postcode,
                ]
                  .filter(Boolean)
                  .map((part) => (
                    <span key={part} className="block">
                      {part}
                    </span>
                  ))}
              </address>
              {order.vehicle_details?.registration && (
                <p className="mt-4 border-t border-av-line pt-4 text-sm font-light text-av-mist">
                  Vehicle:{" "}
                  <span className="text-av-ivory">{order.vehicle_details.registration}</span>
                  {order.vehicle_details.make ? ` · ${order.vehicle_details.make}` : ""}
                  {order.vehicle_details.model ? ` ${order.vehicle_details.model}` : ""}
                </p>
              )}
            </div>

            <Link
              href="/store"
              className="btn btn-secondary"
            >
              Back to the store
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-av-mist">{label}</span>
      <span className="text-av-ivory">{value}</span>
    </div>
  );
}
