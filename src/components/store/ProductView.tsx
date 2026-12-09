"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Wrench,
  RotateCcw,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreProduct, StoreReview } from "@/lib/store/types";
import { formatPrice, discountPercent, fittingLabel, isPurchasable } from "@/lib/store/format";
import { relatedProducts } from "@/lib/store/catalog";
import { useCart } from "./CartProvider";
import { useCatalog } from "./CatalogProvider";
import { ProductCard } from "./ProductCard";
import { Badge, ProductMedia, Rating, SectionHeading, StockPill } from "./ui";
import { PlatformSection } from "./PlatformSection";

export function ProductView({
  product,
  reviews = [],
}: {
  product: StoreProduct;
  reviews?: StoreReview[];
}) {
  const { addItem, openDrawer } = useCart();
  const { products, categories } = useCatalog();
  const variants = (product.variants ?? []).filter((v) => v.is_active);

  const [variantId, setVariantId] = useState<string | null>(variants[0]?.id ?? null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [tab, setTab] = useState<"overview" | "specs" | "box" | "reviews">("overview");

  const variant = variants.find((v) => v.id === variantId) ?? null;
  const price = variant?.price_pence ?? product.price_pence;
  const compareAt = variant?.compare_at_price_pence ?? product.compare_at_price_pence;
  const off = discountPercent(price, compareAt);

  const stockSource = variant
    ? {
        track_inventory: variant.track_inventory,
        stock_quantity: variant.stock_quantity,
        low_stock_threshold: product.low_stock_threshold,
        allow_backorder: product.allow_backorder,
      }
    : product;
  const purchasable = isPurchasable(stockSource);
  const maxQuantity = stockSource.track_inventory ? Math.max(stockSource.stock_quantity, 0) : null;

  const related = useMemo(() => relatedProducts(product, products, 4), [product, products]);
  const breadcrumb = useMemo(() => {
    const own = product.category ?? categories.find((c) => c.id === product.category_id) ?? null;
    if (!own) return [];
    const parent = own.parent_id ? categories.find((c) => c.id === own.parent_id) : null;
    return parent ? [parent, own] : [own];
  }, [product, categories]);

  const images = product.images ?? [];

  const handleAdd = () => {
    addItem(product, variant, quantity);
  };

  const ongoing = product.subscription_required ? product.subscription_price_pence : null;

  return (
    <div className="bg-av-canvas">
      <div className="container-premium py-8 md:py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-light text-av-graphite"
        >
          <Link href="/store" className="transition-colors hover:text-av-accent">
            Store
          </Link>
          {breadcrumb.map((c) => (
            <span key={c.id} className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              <Link href={`/store/c/${c.slug}`} className="transition-colors hover:text-av-accent">
                {c.name}
              </Link>
            </span>
          ))}
          <ChevronRight className="h-3 w-3" />
          <span className="text-av-mist">{product.name}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* ------------------------------------------------------ Gallery */}
          <div>
            <div className="relative overflow-hidden r-card border border-av-line">
              <ProductMedia
                product={{ ...product, images: images.length ? [images[activeImage]] : [] }}
                className="aspect-[4/3]"
                sizes="(min-width: 1024px) 55vw, 100vw"
                priority
              />
              <div className="absolute left-5 top-5 flex gap-2">
                {product.badge && <Badge>{product.badge}</Badge>}
                {!product.badge && off ? <Badge>{off}% off</Badge> : null}
                {product.thatcham_category && (
                  <Badge tone="dark">Thatcham {product.thatcham_category}</Badge>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImage(i)}
                    aria-label={`View image ${i + 1}`}
                    className={cn(
                      "h-20 w-20 shrink-0 overflow-hidden r-card border transition-colors",
                      i === activeImage ? "border-av-accent" : "border-av-line hover:border-av-line-strong"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.url}
                      alt={img.alt ?? ""}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Tabs */}
            <div className="mt-12">
              <div className="flex gap-1 overflow-x-auto border-b border-av-line">
                {(
                  [
                    ["overview", "Overview"],
                    ["specs", "Specification"],
                    ["box", "What's included"],
                    ["reviews", `Reviews${reviews.length ? ` (${reviews.length})` : ""}`],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    className={cn(
                      "-mb-px whitespace-nowrap border-b-2 px-4 py-3 text-sm font-light transition-colors",
                      tab === key
                        ? "border-av-accent text-av-ivory"
                        : "border-transparent text-av-graphite hover:text-av-mist"
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="py-8">
                {tab === "overview" && (
                  <div className="space-y-8">
                    {product.description ? (
                      <div className="space-y-4">
                        {product.description.split("\n\n").map((para, i) => (
                          <p key={i} className="text-base font-light leading-relaxed text-av-mist">
                            {para}
                          </p>
                        ))}
                      </div>
                    ) : (
                      product.short_description && (
                        <p className="text-base font-light leading-relaxed text-av-mist">
                          {product.short_description}
                        </p>
                      )
                    )}

                    {product.features.length > 0 && (
                      <div>
                        <h3 className="mb-4 t-label-lg text-av-graphite">
                          Why people choose it
                        </h3>
                        <ul className="grid gap-3 sm:grid-cols-2">
                          {product.features.map((f) => (
                            <li
                              key={f}
                              className="flex gap-3 r-card border border-av-line bg-av-panel px-4 py-3"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-av-accent" />
                              <span className="text-sm font-light leading-relaxed text-av-mist">{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {tab === "specs" &&
                  (product.specs.length > 0 ? (
                    <dl className="divide-y divide-av-line overflow-hidden r-card border border-av-line">
                      {product.specs.map((row) => (
                        <div
                          key={row.label}
                          className="grid gap-1 bg-av-panel px-5 py-4 sm:grid-cols-[220px_1fr] sm:gap-6"
                        >
                          <dt className="text-sm font-light text-av-graphite">{row.label}</dt>
                          <dd className="text-sm font-light text-av-ivory">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="text-sm font-light text-av-graphite">
                      Full specification on request. Call 0330 060 0499.
                    </p>
                  ))}

                {tab === "box" &&
                  (product.in_the_box.length > 0 ? (
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {product.in_the_box.map((item) => (
                        <li
                          key={item}
                          className="flex gap-3 r-card border border-av-line bg-av-panel px-4 py-3 text-sm font-light text-av-mist"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-av-accent" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm font-light text-av-graphite">
                      {product.track_inventory
                        ? "Contents listed on the packaging; ask us if you need specifics."
                        : "This is a service rather than a physical product."}
                    </p>
                  ))}

                {tab === "reviews" &&
                  (reviews.length > 0 ? (
                    <ul className="space-y-4">
                      {reviews.map((r) => (
                        <li key={r.id} className="r-card border border-av-line bg-av-panel p-6">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-light text-av-ivory">{r.author_name}</p>
                              {r.author_vehicle && (
                                <p className="mt-0.5 text-xs font-light text-av-graphite">
                                  {r.author_vehicle}
                                </p>
                              )}
                            </div>
                            <Rating value={r.rating} />
                          </div>
                          {r.title && (
                            <p className="mt-4 text-sm font-light text-av-ivory">{r.title}</p>
                          )}
                          {r.body && (
                            <p className="mt-2 text-sm font-light leading-relaxed text-av-mist">
                              {r.body}
                            </p>
                          )}
                          {r.is_verified && (
                            <p className="mt-4 flex items-center gap-1.5 text-xs font-light text-av-ok">
                              <Check className="h-3 w-3" /> Verified purchase
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="r-card border border-av-line bg-av-panel p-8 text-center">
                      <Rating value={product.rating} count={product.review_count} size="md" className="justify-center" />
                      <p className="mt-4 text-sm font-light text-av-mist">
                        {product.review_count > 0
                          ? "Individual reviews for this product are being migrated. The score above is from verified installs."
                          : "No reviews for this product yet."}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------ Buy box */}
          <div>
            <div className="lg:sticky lg:top-[180px]">
              {product.fitting_type && (
                <p className="t-label text-av-accent">
                  {fittingLabel(product.fitting_type)}
                </p>
              )}
              <h1 className="mt-3 text-3xl font-extralight leading-tight text-av-ivory md:text-4xl">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="mt-3 text-base font-light text-av-mist">{product.subtitle}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Rating value={product.rating} count={product.review_count} size="md" />
                <StockPill product={product} />
              </div>

              {product.short_description && (
                <p className="mt-6 text-sm font-light leading-relaxed text-av-mist">
                  {product.short_description}
                </p>
              )}

              {/* Price */}
              <div className="mt-8 r-card border border-av-line bg-av-panel p-6">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-4xl font-extralight text-av-ivory">{formatPrice(price)}</span>
                  {compareAt && compareAt > price && (
                    <span className="text-base font-light text-av-graphite line-through">
                      {formatPrice(compareAt)}
                    </span>
                  )}
                  {off ? <Badge>Save {off}%</Badge> : null}
                </div>
                <p className="mt-1 text-xs font-light text-av-graphite">
                  Includes VAT
                  {product.installation_required && product.installation_price_pence === 0
                    ? " · fitting included"
                    : ""}
                </p>

                {ongoing ? (
                  <p className="mt-4 flex items-start gap-2 border-t border-av-line pt-4 text-sm font-light text-av-mist">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-av-accent" />
                    Then {formatPrice(ongoing)}{" "}
                    {product.subscription_interval === "month" ? "a month" : "a year"} for monitoring.
                    cancel any time.
                  </p>
                ) : null}

                {product.installation_required && (product.installation_price_pence ?? 0) > 0 && (
                  <p className="mt-3 text-sm font-light text-av-mist">
                    Professional fitting {formatPrice(product.installation_price_pence)} is added when we
                    book your engineer.
                  </p>
                )}

                {/* Variants */}
                {variants.length > 0 && (
                  <div className="mt-6 border-t border-av-line pt-6">
                    <p className="mb-3 t-label text-av-graphite">
                      {variants[0].option_label ?? "Choose an option"}
                    </p>
                    <div className="space-y-2">
                      {variants.map((v) => {
                        const selected = v.id === variantId;
                        const soldOut = v.track_inventory && v.stock_quantity <= 0;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            disabled={soldOut}
                            onClick={() => {
                              setVariantId(v.id);
                              setQuantity(1);
                            }}
                            className={cn(
                              "flex w-full items-center justify-between gap-4 r-card border px-4 py-3 text-left transition-colors",
                              selected
                                ? "border-av-accent bg-av-accent/10"
                                : "border-av-line hover:border-av-line-strong",
                              soldOut && "cursor-not-allowed opacity-50"
                            )}
                          >
                            <span className="text-sm font-light text-av-ivory">
                              {v.name}
                              {soldOut && " (sold out)"}
                            </span>
                            <span className="text-sm font-light text-av-mist">
                              {formatPrice(v.price_pence)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Quantity + add */}
                <div className="mt-6 flex items-center gap-3">
                  <div className="flex items-center r-control border border-av-line">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-3 text-av-mist transition-colors hover:text-av-ivory"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-light text-av-ivory">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={!!maxQuantity && quantity >= maxQuantity}
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-3 py-3 text-av-mist transition-colors hover:text-av-ivory disabled:cursor-not-allowed disabled:text-av-line-strong"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!purchasable}
                    onClick={handleAdd}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 r-control px-6 py-3.5 text-sm font-light transition-colors",
                      purchasable
                        ? "bg-av-accent text-av-canvas hover:bg-av-accent-hover"
                        : "cursor-not-allowed bg-av-line text-av-graphite"
                    )}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {purchasable ? "Add to basket" : "Sold out"}
                  </button>
                </div>

                {!purchasable && (
                  <Link
                    href="/contact"
                    className="mt-3 flex w-full items-center justify-center gap-2 r-control border border-av-line px-6 py-3 text-sm font-light text-av-mist transition-colors hover:border-av-accent/50 hover:text-av-accent"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Ask us when it is back
                  </Link>
                )}

                <button
                  type="button"
                  onClick={openDrawer}
                  className="mt-3 w-full text-center text-xs font-light text-av-graphite transition-colors hover:text-av-ivory"
                >
                  View basket
                </button>
              </div>

              {/* Reassurance */}
              <ul className="mt-6 space-y-3">
                {[
                  product.installation_required
                    ? { icon: Wrench, text: "Fitted at your door, usually within 48 hours" }
                    : { icon: Truck, text: "Free delivery over £150, next working day" },
                  { icon: ShieldCheck, text: "Thatcham-trained engineers, certificate issued same day" },
                  { icon: RotateCcw, text: "14-day returns on unfitted hardware" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-start gap-3 text-sm font-light text-av-mist">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-av-accent" />
                    {text}
                  </li>
                ))}
              </ul>

              {product.vehicle_types.length > 0 && (
                <div className="mt-6 r-card border border-av-line bg-av-panel/60 p-5">
                  <p className="t-label text-av-graphite">
                    Fitted most often to
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.vehicle_types.map((v) => (
                      <Link
                        key={v}
                        href={`/store/search?vehicle=${encodeURIComponent(v)}`}
                        className="pick px-3 py-2 text-xs font-light text-av-mist hover:text-av-accent"
                      >
                        {v}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="container-premium border-t border-av-line py-16 md:py-20">
          <SectionHeading overline="Also consider" title="Often bought with this" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <PlatformSection />
    </div>
  );
}
