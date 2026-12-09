"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Tag, Trash2, Truck } from "lucide-react";
import { useCart } from "./CartProvider";
import { useCatalog } from "./CatalogProvider";
import { formatPrice } from "@/lib/store/format";
import { validateDiscount } from "@/lib/store/queries";
import { EmptyState, TrustRow } from "./ui";

export function CartView() {
  const { lines, subtotalPence, subscriptionTotals, setQuantity, removeItem } = useCart();
  const { settings } = useCatalog();
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; amount: number; freeShipping: boolean } | null>(
    null
  );
  const [codeError, setCodeError] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);

  const shipping =
    applied?.freeShipping || subtotalPence >= settings.free_shipping_threshold_pence
      ? 0
      : settings.standard_shipping_pence;
  const total = Math.max(subtotalPence - (applied?.amount ?? 0), 0) + (lines.length ? shipping : 0);

  const applyCode = async () => {
    if (!code.trim()) return;
    setIsChecking(true);
    setCodeError(null);
    const result = await validateDiscount(code.trim(), subtotalPence);
    setIsChecking(false);
    if (!result.valid) {
      setApplied(null);
      setCodeError(result.reason ?? "That code is not recognised.");
      return;
    }
    setApplied({
      code: result.code ?? code.trim().toUpperCase(),
      amount: result.discount_pence ?? 0,
      freeShipping: result.kind === "free_shipping",
    });
  };

  if (lines.length === 0) {
    return (
      <div className="container-premium py-20">
        <h1 className="mb-10 text-3xl font-extralight text-[#F5F5F5] md:text-4xl">Your basket</h1>
        <EmptyState
          title="Nothing in the basket yet"
          description="Browse the departments, or tell us the vehicle and what your insurer asked for and we will point you straight at the right product."
          action={
            <Link
              href="/store"
              className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533]"
            >
              Shop the store
              <ArrowRight className="h-4 w-4" />
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container-premium py-14 md:py-20">
      <h1 className="text-3xl font-extralight text-[#F5F5F5] md:text-4xl">Your basket</h1>
      <p className="mt-2 text-sm font-light text-[#777E8E]">
        {lines.length} line{lines.length === 1 ? "" : "s"} · prices include VAT
      </p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="divide-y divide-[#262D3D] overflow-hidden rounded-2xl border border-[#262D3D] bg-[#111625]">
          {lines.map((line) => (
            <div
              key={`${line.productId}-${line.variantId ?? "base"}`}
              className="flex flex-col gap-5 p-6 sm:flex-row"
            >
              <Link
                href={`/store/p/${line.slug}`}
                className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-[#262D3D] bg-[#0B0F19]"
              >
                {line.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={line.imageUrl} alt={line.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-sm font-light text-[#FF6B1A]/60">
                    {line.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
              </Link>

              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Link
                      href={`/store/p/${line.slug}`}
                      className="text-base font-light text-[#F5F5F5] hover:text-[#FF6B1A]"
                    >
                      {line.name}
                    </Link>
                    {line.variantName && (
                      <p className="mt-1 text-sm font-light text-[#777E8E]">{line.variantName}</p>
                    )}
                    {line.subscriptionPricePence ? (
                      <p className="mt-2 text-xs font-light text-[#999999]">
                        Then {formatPrice(line.subscriptionPricePence)}{" "}
                        {line.subscriptionInterval === "month" ? "a month" : "a year"} for monitoring
                      </p>
                    ) : null}
                    {line.requiresInstallation && (
                      <p className="mt-1 text-xs font-light text-[#4ADE80]">Fitting included</p>
                    )}
                  </div>
                  <p className="text-lg font-extralight text-[#F5F5F5]">
                    {formatPrice(line.pricePence * line.quantity)}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex items-center rounded-full border border-[#262D3D]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)}
                      className="px-3 py-2 text-[#999999] hover:text-[#F5F5F5]"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-light text-[#F5F5F5]">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={!!line.maxQuantity && line.quantity >= line.maxQuantity}
                      onClick={() => setQuantity(line.productId, line.variantId, line.quantity + 1)}
                      className="px-3 py-2 text-[#999999] hover:text-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#3A4253]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(line.productId, line.variantId)}
                    className="flex items-center gap-1.5 text-xs font-light text-[#777E8E] transition-colors hover:text-[#FF6B6B]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside>
          <div className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
            <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">Summary</h2>

            <div className="mt-5 space-y-3 text-sm font-light">
              <Row label="Subtotal" value={formatPrice(subtotalPence)} />
              {applied && applied.amount > 0 && (
                <Row label={`Discount (${applied.code})`} value={`−${formatPrice(applied.amount)}`} accent />
              )}
              <Row
                label="Delivery"
                value={shipping === 0 ? "Free" : formatPrice(shipping)}
                accent={shipping === 0}
              />
            </div>

            <div className="mt-5 flex items-baseline justify-between border-t border-[#262D3D] pt-5">
              <span className="text-sm font-light text-[#999999]">Total today</span>
              <span className="text-2xl font-extralight text-[#F5F5F5]">{formatPrice(total)}</span>
            </div>

            {(subscriptionTotals.yearly > 0 || subscriptionTotals.monthly > 0) && (
              <p className="mt-2 text-xs font-light text-[#777E8E]">
                Then{" "}
                {subscriptionTotals.yearly > 0 && `${formatPrice(subscriptionTotals.yearly)} a year`}
                {subscriptionTotals.yearly > 0 && subscriptionTotals.monthly > 0 && " and "}
                {subscriptionTotals.monthly > 0 && `${formatPrice(subscriptionTotals.monthly)} a month`}{" "}
                for monitoring, starting after installation.
              </p>
            )}

            {/* Discount code */}
            <div className="mt-6 border-t border-[#262D3D] pt-6">
              <label
                htmlFor="discount"
                className="mb-2 flex items-center gap-2 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]"
              >
                <Tag className="h-3 w-3" /> Discount code
              </label>
              <div className="flex gap-2">
                <input
                  id="discount"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="TRAVIO10"
                  className="h-11 min-w-0 flex-1 rounded-full border border-[#262D3D] bg-[#0B0F19] px-4 text-sm font-light uppercase text-[#F5F5F5] placeholder:text-[#555C6B] focus:border-[#FF6B1A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={applyCode}
                  disabled={isChecking}
                  className="shrink-0 rounded-full border border-[#262D3D] px-4 text-sm font-light text-[#F5F5F5] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A] disabled:opacity-60"
                >
                  {isChecking ? "…" : "Apply"}
                </button>
              </div>
              {codeError && <p className="mt-2 text-xs font-light text-[#FF6B6B]">{codeError}</p>}
              {applied && (
                <p className="mt-2 text-xs font-light text-[#4ADE80]">
                  {applied.freeShipping ? "Free delivery applied." : `${applied.code} applied.`}
                </p>
              )}
            </div>

            <Link
              href="/store/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3.5 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533]"
            >
              Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/store"
              className="mt-3 block text-center text-xs font-light text-[#777E8E] transition-colors hover:text-[#F5F5F5]"
            >
              Continue shopping
            </Link>

            {subtotalPence < settings.free_shipping_threshold_pence && (
              <p className="mt-5 flex items-start gap-2 border-t border-[#262D3D] pt-5 text-xs font-light text-[#999999]">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
                Spend {formatPrice(settings.free_shipping_threshold_pence - subtotalPence)} more for free
                delivery.
              </p>
            )}
          </div>
        </aside>
      </div>

      <TrustRow className="mt-14" />
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-baseline justify-between">
      <span className="text-[#999999]">{label}</span>
      <span className={accent ? "text-[#4ADE80]" : "text-[#F5F5F5]"}>{value}</span>
    </div>
  );
}
