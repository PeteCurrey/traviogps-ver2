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
        <div className="mb-10 flex flex-col items-start gap-4 rounded-2xl border border-[#4ADE80]/30 bg-[#4ADE80]/10 p-6 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4ADE80]/20">
            <Check className="h-5 w-5 text-[#4ADE80]" />
          </span>
          <div>
            <h1 className="text-xl font-light text-[#F5F5F5]">
              Thank you — order {orderNumber} is in.
            </h1>
            <p className="mt-1 text-sm font-light leading-relaxed text-[#C9CFDB]">
              We have emailed a confirmation. One of our team will call within one working day to
              confirm stock, take payment and book your engineer.
            </p>
          </div>
        </div>
      )}

      {!justPlaced && (
        <>
          <h1 className="text-3xl font-extralight text-[#F5F5F5] md:text-4xl">Track an order</h1>
          <p className="mt-2 text-sm font-light text-[#777E8E]">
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
          className="mt-8 max-w-xl rounded-2xl border border-[#262D3D] bg-[#111625] p-6 md:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="order-number"
                className="mb-2 block text-[11px] font-light uppercase tracking-[0.14em] text-[#777E8E]"
              >
                Order number
              </label>
              <input
                id="order-number"
                value={number}
                onChange={(e) => setNumber(e.target.value.toUpperCase())}
                placeholder="TRV-1041"
                className="h-12 w-full rounded-xl border border-[#262D3D] bg-[#0B0F19] px-4 text-sm font-light text-[#F5F5F5] placeholder:text-[#555C6B] focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="order-email"
                className="mb-2 block text-[11px] font-light uppercase tracking-[0.14em] text-[#777E8E]"
              >
                Email
              </label>
              <input
                id="order-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                className="h-12 w-full rounded-xl border border-[#262D3D] bg-[#0B0F19] px-4 text-sm font-light text-[#F5F5F5] focus:border-[#FF6B1A] focus:outline-none"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 flex items-center gap-2 text-sm font-light text-[#FF6B6B]">
              <AlertCircle className="h-4 w-4" />
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533] disabled:opacity-60"
          >
            <PackageSearch className="h-4 w-4" />
            {isLoading ? "Looking…" : "Find my order"}
          </button>

          <p className="mt-5 text-xs font-light text-[#555C6B]">
            Cannot find it? Call 0330 060 0499 or{" "}
            <Link href="/contact" className="text-[#FF6B1A] hover:underline">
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
            <section className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
                    Order
                  </p>
                  <p className="mt-1 text-xl font-light text-[#F5F5F5]">{order.order_number}</p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-light",
                    order.status === "cancelled" || order.status === "refunded"
                      ? "bg-[#FF6B6B]/10 text-[#FF6B6B]"
                      : order.status === "completed"
                        ? "bg-[#4ADE80]/10 text-[#4ADE80]"
                        : "bg-[#FF6B1A]/10 text-[#FF6B1A]"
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
                              ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-[#FF6B1A]"
                              : "border-[#262D3D] text-[#555C6B]"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <span
                          className={cn(
                            "text-sm font-light",
                            done ? "text-[#F5F5F5]" : "text-[#555C6B]"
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
                <p className="mt-6 flex items-center gap-2 border-t border-[#262D3D] pt-5 text-sm font-light text-[#C9CFDB]">
                  <Truck className="h-4 w-4 text-[#FF6B1A]" />
                  {order.carrier ? `${order.carrier} · ` : ""}
                  {order.tracking_number}
                </p>
              )}

              <p className="mt-6 flex items-center gap-2 text-xs font-light text-[#777E8E]">
                <Clock className="h-3.5 w-3.5" />
                Placed {new Date(order.placed_at).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </section>

            {/* Items */}
            <section className="overflow-hidden rounded-2xl border border-[#262D3D] bg-[#111625]">
              <h2 className="border-b border-[#262D3D] px-6 py-4 text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">
                Items
              </h2>
              <ul className="divide-y divide-[#262D3D]">
                {items.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-4 px-6 py-4">
                    <span>
                      <span className="block text-sm font-light text-[#F5F5F5]">
                        {item.quantity} × {item.name}
                      </span>
                      {item.variant_name && (
                        <span className="block text-xs font-light text-[#777E8E]">
                          {item.variant_name}
                        </span>
                      )}
                    </span>
                    <span className="text-sm font-light text-[#C9CFDB]">
                      {formatPrice(item.line_total_pence)}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Totals */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
              <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">Total</h2>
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
              <div className="mt-5 flex items-baseline justify-between border-t border-[#262D3D] pt-5">
                <span className="text-sm font-light text-[#999999]">Paid or due</span>
                <span className="text-2xl font-extralight text-[#F5F5F5]">
                  {formatPrice(order.total_pence)}
                </span>
              </div>
              <p className="mt-1 text-xs font-light text-[#555C6B]">
                Includes {formatPrice(order.vat_pence)} VAT ·{" "}
                {order.payment_status === "paid" ? "Paid" : "Payment outstanding"}
              </p>
            </div>

            <div className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
              <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">
                {order.fulfilment_method === "delivery" ? "Delivery to" : "Fitting at"}
              </h2>
              <address className="mt-4 text-sm font-light not-italic leading-relaxed text-[#C9CFDB]">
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
                <p className="mt-4 border-t border-[#262D3D] pt-4 text-sm font-light text-[#999999]">
                  Vehicle:{" "}
                  <span className="text-[#F5F5F5]">{order.vehicle_details.registration}</span>
                  {order.vehicle_details.make ? ` · ${order.vehicle_details.make}` : ""}
                  {order.vehicle_details.model ? ` ${order.vehicle_details.model}` : ""}
                </p>
              )}
            </div>

            <Link
              href="/store"
              className="block rounded-full border border-[#262D3D] px-6 py-3 text-center text-sm font-light text-[#C9CFDB] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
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
      <span className="text-[#999999]">{label}</span>
      <span className="text-[#F5F5F5]">{value}</span>
    </div>
  );
}
