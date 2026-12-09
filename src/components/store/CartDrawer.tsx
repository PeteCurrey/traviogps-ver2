"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, Truck, Wrench } from "lucide-react";
import { useCart } from "./CartProvider";
import { useCatalog } from "./CatalogProvider";
import { formatPrice } from "@/lib/store/format";
import { EmptyState } from "./ui";

export function CartDrawer() {
  const {
    lines,
    count,
    subtotalPence,
    subscriptionTotals,
    isDrawerOpen,
    closeDrawer,
    setQuantity,
    removeItem,
    requiresFitting,
  } = useCart();
  const { settings } = useCatalog();

  if (!isDrawerOpen) return null;

  const threshold = settings.free_shipping_threshold_pence;
  const remaining = Math.max(threshold - subtotalPence, 0);
  const progress = threshold > 0 ? Math.min((subtotalPence / threshold) * 100, 100) : 100;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Basket">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeDrawer} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-av-line bg-av-panel">
        <header className="flex items-center justify-between border-b border-av-line px-6 py-5">
          <h2 className="flex items-center gap-2 t-label-lg text-av-ivory">
            <ShoppingBag className="h-4 w-4 text-av-accent" />
            Basket
            {count > 0 && <span className="text-av-graphite">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close basket"
            className="p-1 text-av-mist transition-colors hover:text-av-ivory"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        {lines.length === 0 ? (
          <div className="flex flex-1 items-center justify-center p-6">
            <EmptyState
              title="Your basket is empty"
              description="Browse trackers, cameras and monitoring plans, or tell us your vehicle and we will recommend the right one."
              action={
                <Link
                  href="/store"
                  onClick={closeDrawer}
                  className="btn btn-primary"
                >
                  Start shopping
                </Link>
              }
            />
          </div>
        ) : (
          <>
            {threshold > 0 && (
              <div className="border-b border-av-line px-6 py-4">
                <div className="mb-2 flex items-center gap-2 text-xs font-light text-av-mist">
                  <Truck className="h-3.5 w-3.5 text-av-accent" />
                  {remaining > 0 ? (
                    <span>
                      {formatPrice(remaining)} away from free delivery
                    </span>
                  ) : (
                    <span className="text-av-ok">Free delivery applied</span>
                  )}
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-av-line">
                  <div
                    className="h-full rounded-full bg-av-accent transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            <ul className="flex-1 divide-y divide-av-line overflow-y-auto">
              {lines.map((line) => (
                <li key={`${line.productId}-${line.variantId ?? "base"}`} className="flex gap-4 p-5">
                  <Link
                    href={`/store/p/${line.slug}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden r-card border border-av-line bg-av-canvas"
                  >
                    {line.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={line.imageUrl} alt={line.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-xs font-light text-av-accent/60">
                        {line.name.slice(0, 2).toUpperCase()}
                      </span>
                    )}
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/store/p/${line.slug}`}
                          onClick={closeDrawer}
                          className="block truncate text-sm font-light text-av-ivory hover:text-av-accent"
                        >
                          {line.name}
                        </Link>
                        {line.variantName && (
                          <p className="mt-0.5 text-xs font-light text-av-graphite">{line.variantName}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${line.name}`}
                        onClick={() => removeItem(line.productId, line.variantId)}
                        className="shrink-0 p-1 text-av-graphite transition-colors hover:text-av-bad"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {line.subscriptionPricePence ? (
                      <p className="mt-1 t-meta text-av-graphite">
                        + {formatPrice(line.subscriptionPricePence)}{" "}
                        {line.subscriptionInterval === "month" ? "a month" : "a year"} monitoring
                      </p>
                    ) : null}

                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center r-control border border-av-line">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQuantity(line.productId, line.variantId, line.quantity - 1)}
                          className="px-2.5 py-1.5 text-av-mist transition-colors hover:text-av-ivory"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-8 text-center text-sm font-light text-av-ivory">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          disabled={!!line.maxQuantity && line.quantity >= line.maxQuantity}
                          onClick={() => setQuantity(line.productId, line.variantId, line.quantity + 1)}
                          className="px-2.5 py-1.5 text-av-mist transition-colors hover:text-av-ivory disabled:cursor-not-allowed disabled:text-av-line-strong"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-light text-av-ivory">
                        {formatPrice(line.pricePence * line.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-av-line p-6">
              {requiresFitting && (
                <p className="mb-4 flex items-start gap-2 r-card border border-av-line bg-av-canvas px-4 py-3 text-xs font-light leading-relaxed text-av-mist">
                  <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-av-accent" />
                  Your basket includes hardware we fit for you. We will call to book an engineer once
                  your order is placed. Fitting is included.
                </p>
              )}

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-light text-av-mist">Subtotal</span>
                <span className="text-xl font-extralight text-av-ivory">
                  {formatPrice(subtotalPence)}
                </span>
              </div>
              {(subscriptionTotals.yearly > 0 || subscriptionTotals.monthly > 0) && (
                <p className="mt-1 text-xs font-light text-av-graphite">
                  Then{" "}
                  {subscriptionTotals.yearly > 0 && `${formatPrice(subscriptionTotals.yearly)} a year`}
                  {subscriptionTotals.yearly > 0 && subscriptionTotals.monthly > 0 && " and "}
                  {subscriptionTotals.monthly > 0 &&
                    `${formatPrice(subscriptionTotals.monthly)} a month`}{" "}
                  for monitoring
                </p>
              )}
              <p className="mt-1 text-xs font-light text-av-graphite">
                Delivery and VAT shown at checkout. All prices include VAT.
              </p>

              <Link
                href="/store/checkout"
                onClick={closeDrawer}
                className="btn btn-primary w-full mt-5"
              >
                Checkout
              </Link>
              <Link
                href="/store/cart"
                onClick={closeDrawer}
                className="btn btn-secondary w-full mt-3"
              >
                View full basket
              </Link>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
