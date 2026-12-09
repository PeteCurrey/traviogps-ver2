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
    <div className="bg-[#0B0F19]">
      <div className="container-premium py-8 md:py-12">
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-1.5 text-xs font-light text-[#777E8E]"
        >
          <Link href="/store" className="transition-colors hover:text-[#FF6B1A]">
            Store
          </Link>
          {breadcrumb.map((c) => (
            <span key={c.id} className="flex items-center gap-1.5">
              <ChevronRight className="h-3 w-3" />
              <Link href={`/store/c/${c.slug}`} className="transition-colors hover:text-[#FF6B1A]">
                {c.name}
              </Link>
            </span>
          ))}
          <ChevronRight className="h-3 w-3" />
          <span className="text-[#C9CFDB]">{product.name}</span>
        </nav>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          {/* ------------------------------------------------------ Gallery */}
          <div>
            <div className="relative overflow-hidden rounded-3xl border border-[#262D3D]">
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
                      "h-20 w-20 shrink-0 overflow-hidden rounded-xl border transition-colors",
                      i === activeImage ? "border-[#FF6B1A]" : "border-[#262D3D] hover:border-[#3A4253]"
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
              <div className="flex gap-1 overflow-x-auto border-b border-[#262D3D]">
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
                        ? "border-[#FF6B1A] text-[#F5F5F5]"
                        : "border-transparent text-[#777E8E] hover:text-[#C9CFDB]"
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
                          <p key={i} className="text-base font-light leading-relaxed text-[#C9CFDB]">
                            {para}
                          </p>
                        ))}
                      </div>
                    ) : (
                      product.short_description && (
                        <p className="text-base font-light leading-relaxed text-[#C9CFDB]">
                          {product.short_description}
                        </p>
                      )
                    )}

                    {product.features.length > 0 && (
                      <div>
                        <h3 className="mb-4 text-sm font-light uppercase tracking-[0.18em] text-[#777E8E]">
                          Why people choose it
                        </h3>
                        <ul className="grid gap-3 sm:grid-cols-2">
                          {product.features.map((f) => (
                            <li
                              key={f}
                              className="flex gap-3 rounded-xl border border-[#262D3D] bg-[#111625] px-4 py-3"
                            >
                              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                              <span className="text-sm font-light leading-relaxed text-[#C9CFDB]">{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {tab === "specs" &&
                  (product.specs.length > 0 ? (
                    <dl className="divide-y divide-[#262D3D] overflow-hidden rounded-2xl border border-[#262D3D]">
                      {product.specs.map((row) => (
                        <div
                          key={row.label}
                          className="grid gap-1 bg-[#111625] px-5 py-4 sm:grid-cols-[220px_1fr] sm:gap-6"
                        >
                          <dt className="text-sm font-light text-[#777E8E]">{row.label}</dt>
                          <dd className="text-sm font-light text-[#F5F5F5]">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <p className="text-sm font-light text-[#777E8E]">
                      Full specification on request — call 0330 060 0499.
                    </p>
                  ))}

                {tab === "box" &&
                  (product.in_the_box.length > 0 ? (
                    <ul className="grid gap-3 sm:grid-cols-2">
                      {product.in_the_box.map((item) => (
                        <li
                          key={item}
                          className="flex gap-3 rounded-xl border border-[#262D3D] bg-[#111625] px-4 py-3 text-sm font-light text-[#C9CFDB]"
                        >
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm font-light text-[#777E8E]">
                      {product.track_inventory
                        ? "Contents listed on the packaging; ask us if you need specifics."
                        : "This is a service rather than a physical product."}
                    </p>
                  ))}

                {tab === "reviews" &&
                  (reviews.length > 0 ? (
                    <ul className="space-y-4">
                      {reviews.map((r) => (
                        <li key={r.id} className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-light text-[#F5F5F5]">{r.author_name}</p>
                              {r.author_vehicle && (
                                <p className="mt-0.5 text-xs font-light text-[#777E8E]">
                                  {r.author_vehicle}
                                </p>
                              )}
                            </div>
                            <Rating value={r.rating} />
                          </div>
                          {r.title && (
                            <p className="mt-4 text-sm font-light text-[#F5F5F5]">{r.title}</p>
                          )}
                          {r.body && (
                            <p className="mt-2 text-sm font-light leading-relaxed text-[#999999]">
                              {r.body}
                            </p>
                          )}
                          {r.is_verified && (
                            <p className="mt-4 flex items-center gap-1.5 text-xs font-light text-[#4ADE80]">
                              <Check className="h-3 w-3" /> Verified purchase
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="rounded-2xl border border-[#262D3D] bg-[#111625] p-8 text-center">
                      <Rating value={product.rating} count={product.review_count} size="md" className="justify-center" />
                      <p className="mt-4 text-sm font-light text-[#999999]">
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
                <p className="text-[11px] font-light uppercase tracking-[0.18em] text-[#FF6B1A]">
                  {fittingLabel(product.fitting_type)}
                </p>
              )}
              <h1 className="mt-3 text-3xl font-extralight leading-tight text-[#F5F5F5] md:text-4xl">
                {product.name}
              </h1>
              {product.subtitle && (
                <p className="mt-3 text-base font-light text-[#999999]">{product.subtitle}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Rating value={product.rating} count={product.review_count} size="md" />
                <StockPill product={product} />
              </div>

              {product.short_description && (
                <p className="mt-6 text-sm font-light leading-relaxed text-[#C9CFDB]">
                  {product.short_description}
                </p>
              )}

              {/* Price */}
              <div className="mt-8 rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="text-4xl font-extralight text-[#F5F5F5]">{formatPrice(price)}</span>
                  {compareAt && compareAt > price && (
                    <span className="text-base font-light text-[#777E8E] line-through">
                      {formatPrice(compareAt)}
                    </span>
                  )}
                  {off ? <Badge>Save {off}%</Badge> : null}
                </div>
                <p className="mt-1 text-xs font-light text-[#777E8E]">
                  Includes VAT
                  {product.installation_required && product.installation_price_pence === 0
                    ? " · fitting included"
                    : ""}
                </p>

                {ongoing ? (
                  <p className="mt-4 flex items-start gap-2 border-t border-[#262D3D] pt-4 text-sm font-light text-[#C9CFDB]">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                    Then {formatPrice(ongoing)}{" "}
                    {product.subscription_interval === "month" ? "a month" : "a year"} for monitoring —
                    cancel any time.
                  </p>
                ) : null}

                {product.installation_required && (product.installation_price_pence ?? 0) > 0 && (
                  <p className="mt-3 text-sm font-light text-[#999999]">
                    Professional fitting {formatPrice(product.installation_price_pence)} — added when we
                    book your engineer.
                  </p>
                )}

                {/* Variants */}
                {variants.length > 0 && (
                  <div className="mt-6 border-t border-[#262D3D] pt-6">
                    <p className="mb-3 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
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
                              "flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-3 text-left transition-colors",
                              selected
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                                : "border-[#262D3D] hover:border-[#3A4253]",
                              soldOut && "cursor-not-allowed opacity-50"
                            )}
                          >
                            <span className="text-sm font-light text-[#F5F5F5]">
                              {v.name}
                              {soldOut && " — sold out"}
                            </span>
                            <span className="text-sm font-light text-[#C9CFDB]">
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
                  <div className="flex items-center rounded-full border border-[#262D3D]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3 py-3 text-[#999999] transition-colors hover:text-[#F5F5F5]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-10 text-center text-sm font-light text-[#F5F5F5]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      disabled={!!maxQuantity && quantity >= maxQuantity}
                      onClick={() => setQuantity((q) => q + 1)}
                      className="px-3 py-3 text-[#999999] transition-colors hover:text-[#F5F5F5] disabled:cursor-not-allowed disabled:text-[#3A4253]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!purchasable}
                    onClick={handleAdd}
                    className={cn(
                      "flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-light transition-colors",
                      purchasable
                        ? "bg-[#FF6B1A] text-[#0B0F19] hover:bg-[#FF8533]"
                        : "cursor-not-allowed bg-[#262D3D] text-[#777E8E]"
                    )}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {purchasable ? "Add to basket" : "Sold out"}
                  </button>
                </div>

                {!purchasable && (
                  <Link
                    href="/contact"
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#262D3D] px-6 py-3 text-sm font-light text-[#C9CFDB] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Ask us when it is back
                  </Link>
                )}

                <button
                  type="button"
                  onClick={openDrawer}
                  className="mt-3 w-full text-center text-xs font-light text-[#777E8E] transition-colors hover:text-[#F5F5F5]"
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
                  <li key={text} className="flex items-start gap-3 text-sm font-light text-[#999999]">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B1A]" />
                    {text}
                  </li>
                ))}
              </ul>

              {product.vehicle_types.length > 0 && (
                <div className="mt-6 rounded-2xl border border-[#262D3D] bg-[#111625]/60 p-5">
                  <p className="text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
                    Fitted most often to
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.vehicle_types.map((v) => (
                      <Link
                        key={v}
                        href={`/store/search?vehicle=${encodeURIComponent(v)}`}
                        className="rounded-full border border-[#262D3D] px-3 py-1.5 text-xs font-light text-[#C9CFDB] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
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
        <section className="container-premium border-t border-[#262D3D] py-16 md:py-20">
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
