"use client";

import Link from "next/link";
import { Satellite, Star, Video, Wrench, Package, Cable, ShieldCheck, Truck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { StoreProduct } from "@/lib/store/types";
import { formatPrice, stockLabel, stockState } from "@/lib/store/format";

/** Lucide icons referenced by category rows, resolved by name. */
export const CATEGORY_ICONS: Record<string, typeof Satellite> = {
  Satellite,
  Video,
  Truck,
  ShieldCheck,
  Cable,
  Wrench,
  Package,
};

export function CategoryIcon({ name, className }: { name?: string | null; className?: string }) {
  const Icon = (name && CATEGORY_ICONS[name]) || Package;
  return <Icon className={className} />;
}

/**
 * Product imagery.
 *
 * Real photography comes from `store_product_images` and is what every
 * product should carry. Until a product has one, this renders a typographic
 * plate: the name and class set on the abyss surface. It is deliberately not
 * a fake photograph, a wireframe or a tech-grid pattern, and the admin
 * product list flags every product still waiting on a picture.
 */
export function ProductMedia({
  product,
  className,
  imageClassName,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  priority = false,
}: {
  product: Pick<StoreProduct, "name" | "images" | "tags" | "category_id" | "thatcham_category">;
  className?: string;
  imageClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const image = product.images?.[0];

  if (image) {
    return (
      <div className={cn("relative overflow-hidden bg-av-abyss", className)}>
        {/* Supabase Storage serves these, so they stay a plain img until the
            build carries a remote-image allowlist. The wrapper holds the
            aspect ratio, so there is no layout shift either way. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image.url}
          alt={image.alt ?? product.name}
          sizes={sizes}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className={cn("h-full w-full object-cover", imageClassName)}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex flex-col justify-between overflow-hidden bg-av-abyss p-5",
        className
      )}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            "radial-gradient(ellipse 110% 80% at 22% 0%, rgba(30,37,51,0.9) 0%, rgba(11,15,25,0) 62%)",
        }}
        aria-hidden
      />
      <div className="relative">
        <span className="t-label text-av-graphite">
          {product.thatcham_category ? `Thatcham ${product.thatcham_category}` : "Travio"}
        </span>
      </div>
      <div className="relative">
        <span className="block h-px w-10 bg-av-accent" aria-hidden />
        <span className="mt-3 block text-lg font-extralight leading-tight text-av-mist">
          {product.name}
        </span>
      </div>
    </div>
  );
}

export function Rating({
  value,
  count,
  size = "sm",
  className,
}: {
  value: number | null | undefined;
  count?: number;
  size?: "sm" | "md";
  className?: string;
}) {
  if (!value) return null;
  const px = size === "md" ? "h-4 w-4" : "h-3 w-3";
  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <div className="flex items-center gap-0.5" aria-hidden>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              px,
              i <= Math.round(value) ? "fill-av-accent text-av-accent" : "text-av-line-strong"
            )}
          />
        ))}
      </div>
      <span className={cn("t-num font-light text-av-mist", size === "md" ? "text-sm" : "text-xs")}>
        {value.toFixed(1)}
        {count ? ` (${count})` : ""}
      </span>
      <span className="sr-only">
        Rated {value.toFixed(1)} out of 5{count ? ` from ${count} reviews` : ""}
      </span>
    </div>
  );
}

/** Status chips are the one pill shape the system allows. */
export function StockPill({ product, className }: { product: StoreProduct; className?: string }) {
  const state = stockState(product);
  const tone =
    state === "out_of_stock"
      ? "text-av-bad bg-av-bad/10"
      : state === "low_stock"
        ? "text-av-warn bg-av-warn/10"
        : state === "in_stock"
          ? "text-av-ok bg-av-ok/10"
          : "text-av-mist bg-av-raised";
  return (
    <span className={cn("chip", tone, className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />
      {stockLabel(product)}
    </span>
  );
}

export function Badge({
  children,
  tone = "accent",
  className,
}: {
  children: React.ReactNode;
  tone?: "accent" | "neutral" | "dark";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "chip-label",
        tone === "accent" && "bg-av-accent text-av-canvas",
        tone === "neutral" && "border border-av-line-strong text-av-ivory",
        tone === "dark" && "chip-scrim text-av-ivory",
        className
      )}
    >
      {children}
    </span>
  );
}

export function Overline({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("t-label text-av-accent", className)}>{children}</p>;
}

/**
 * A section opener. The rule above it draws across as the section arrives,
 * which is the house hairline motif, and the heading rises line by line.
 */
export function SectionHeading({
  overline,
  title,
  description,
  href,
  hrefLabel = "View all",
  align = "split",
  className,
}: {
  overline?: string;
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  align?: "split" | "centre";
  className?: string;
}) {
  return (
    <div className={cn(align === "centre" && "text-center", className)}>
      <div className="hairline-rule mb-10 w-full" data-hairline aria-hidden />
      <div
        className={cn(
          "flex flex-wrap gap-x-10 gap-y-5",
          align === "centre" ? "flex-col items-center" : "items-end justify-between"
        )}
      >
        <div className={align === "centre" ? "max-w-2xl" : "max-w-3xl"}>
          {overline && <Overline className="mb-4">{overline}</Overline>}
          <h2
            className={cn("t-h2 text-av-ivory", align === "centre" && "mx-auto")}
            data-split
          >
            {title}
          </h2>
          {description && (
            <p
              className={cn("t-body mt-5 text-av-mist", align === "centre" && "mx-auto")}
              data-reveal
            >
              {description}
            </p>
          )}
        </div>
        {href && (
          <Link href={href} className="link-draw t-button group shrink-0" data-reveal>
            {hrefLabel}
            <span className="btn-arrow" aria-hidden>
              →
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}

export function PriceBlock({
  pricePence,
  compareAtPence,
  fromLabel,
  subscriptionPence,
  subscriptionInterval,
  size = "md",
}: {
  pricePence: number;
  compareAtPence?: number | null;
  fromLabel?: boolean;
  subscriptionPence?: number | null;
  subscriptionInterval?: "month" | "year" | null;
  size?: "sm" | "md" | "lg";
}) {
  const main = size === "lg" ? "t-h2" : size === "md" ? "t-h3" : "text-base";
  return (
    <div>
      <div className="flex flex-wrap items-baseline gap-2.5">
        {fromLabel && <span className="t-meta text-av-graphite">From</span>}
        <span className={cn("t-num font-extralight text-av-ivory", main)}>
          {formatPrice(pricePence)}
        </span>
        {compareAtPence && compareAtPence > pricePence && (
          <span className="t-num text-sm font-light text-av-graphite line-through">
            {formatPrice(compareAtPence)}
          </span>
        )}
      </div>
      {subscriptionPence ? (
        <p className="t-meta mt-1.5 text-av-mist">
          plus {formatPrice(subscriptionPence)}{" "}
          {subscriptionInterval === "month" ? "a month" : "a year"} monitoring
        </p>
      ) : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon: Icon = Package,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: typeof Package;
}) {
  return (
    <div className="card flex flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-6 flex h-12 w-12 items-center justify-center border border-av-line-strong bg-av-canvas">
        <Icon className="h-5 w-5 text-av-accent" aria-hidden />
      </div>
      <h3 className="t-h4 text-av-ivory">{title}</h3>
      {description && <p className="t-small mt-3 text-av-mist">{description}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}

export function TrustRow({ className }: { className?: string }) {
  const items = [
    { icon: ShieldCheck, label: "Thatcham-approved hardware" },
    { icon: Wrench, label: "Fitted at your door in 48 hours" },
    { icon: Satellite, label: "24/7 UK control room" },
    { icon: Truck, label: "Free delivery over £150" },
  ];
  return (
    <ul className={cn("grid gap-px bg-av-line sm:grid-cols-2 lg:grid-cols-4", className)}>
      {items.map(({ icon: Icon, label }) => (
        <li key={label} className="flex items-center gap-3.5 bg-av-canvas px-5 py-5" data-reveal>
          <Icon className="h-4 w-4 shrink-0 text-av-accent" aria-hidden />
          <span className="text-sm font-light leading-snug text-av-mist">{label}</span>
        </li>
      ))}
    </ul>
  );
}
