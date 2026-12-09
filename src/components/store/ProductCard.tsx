"use client";

import Link from "next/link";
import { ShoppingBag, Check } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import type { StoreProduct } from "@/lib/store/types";
import {
  displayPrice,
  discountPercent,
  fittingLabel,
  hasPriceRange,
  isPurchasable,
} from "@/lib/store/format";
import { Badge, PriceBlock, ProductMedia, Rating, StockPill } from "./ui";
import { useCart } from "./CartProvider";

/**
 * A product card.
 *
 * The card is an <article>, not a link wrapping a button: the title and
 * imagery link to the product and the action row sits outside that link, so
 * the markup stays valid and the keyboard order reads title then action.
 * Depth comes from the surface step and an inner accent glow on hover, with
 * no drop shadow and no lift.
 */
export function ProductCard({
  product,
  layout = "grid",
  priority = false,
  className,
}: {
  product: StoreProduct;
  layout?: "grid" | "list";
  priority?: boolean;
  className?: string;
}) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const price = displayPrice(product);
  const off = discountPercent(price, product.compare_at_price_pence);
  const purchasable = isPurchasable(product);
  // A product with variants is a choice, so the card sends you to the page to
  // make it rather than quietly picking the first option for you.
  const needsChoice = (product.variants ?? []).length > 0;

  const handleAdd = () => {
    addItem(product, null, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  };

  const action = needsChoice ? (
    <Link href={`/store/p/${product.slug}`} className="btn btn-sm btn-secondary group/act">
      Choose options
      <span className="btn-arrow" aria-hidden>
        →
      </span>
    </Link>
  ) : (
    <AddButton
      onClick={handleAdd}
      added={added}
      disabled={!purchasable}
      label={`Add ${product.name} to basket`}
    />
  );

  if (layout === "list") {
    return (
      <article
        className={cn(
          "card-interactive group grid gap-6 p-4 sm:grid-cols-[220px_1fr]",
          className
        )}
        data-reveal
      >
        <Link
          href={`/store/p/${product.slug}`}
          className="media-frame block aspect-[4/3] sm:aspect-square"
          tabIndex={-1}
          aria-hidden
        >
          <ProductMedia
            product={product}
            className="h-full w-full"
            imageClassName="media-zoom"
            priority={priority}
          />
        </Link>
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {product.thatcham_category && (
              <Badge tone="neutral">Thatcham {product.thatcham_category}</Badge>
            )}
            {product.badge && <Badge>{product.badge}</Badge>}
          </div>
          <h3 className="t-h4 mt-4">
            <Link
              href={`/store/p/${product.slug}`}
              className="text-av-ivory transition-colors duration-200 hover:text-av-accent"
            >
              {product.name}
            </Link>
          </h3>
          {product.subtitle && <p className="t-small mt-1.5 text-av-mist">{product.subtitle}</p>}
          {product.short_description && (
            <p className="t-small mt-3 line-clamp-2 text-av-graphite">
              {product.short_description}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-end justify-between gap-5">
            <div>
              <Rating value={product.rating} count={product.review_count} className="mb-2.5" />
              <PriceBlock
                pricePence={price}
                compareAtPence={product.compare_at_price_pence}
                fromLabel={hasPriceRange(product)}
                subscriptionPence={
                  product.subscription_required ? product.subscription_price_pence : null
                }
                subscriptionInterval={product.subscription_interval}
              />
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <StockPill product={product} />
              {action}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={cn("card-interactive group flex h-full flex-col", className)}
      data-reveal
    >
      <div className="relative">
        <Link
          href={`/store/p/${product.slug}`}
          className="media-frame block aspect-[4/3] rounded-b-none"
          tabIndex={-1}
          aria-hidden
        >
          <ProductMedia
            product={product}
            className="h-full w-full"
            imageClassName="media-zoom"
            priority={priority}
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-2">
          {product.badge && <Badge>{product.badge}</Badge>}
          {!product.badge && off ? <Badge>{off}% off</Badge> : null}
          {product.is_new && !product.badge && <Badge tone="dark">New in</Badge>}
        </div>
        {product.thatcham_category && (
          <div className="pointer-events-none absolute right-3 top-3">
            <Badge tone="dark">Thatcham {product.thatcham_category}</Badge>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {product.fitting_type && (
          <p className="t-label text-av-graphite">{fittingLabel(product.fitting_type)}</p>
        )}
        <h3 className="mt-2.5 text-base font-light leading-snug">
          <Link
            href={`/store/p/${product.slug}`}
            className="text-av-ivory transition-colors duration-200 hover:text-av-accent"
          >
            {product.name}
          </Link>
        </h3>
        {product.subtitle && (
          <p className="mt-1.5 line-clamp-2 text-sm font-light leading-relaxed text-av-mist">
            {product.subtitle}
          </p>
        )}

        <Rating value={product.rating} count={product.review_count} className="mt-3" />

        <div className="mt-auto pt-6">
          <PriceBlock
            pricePence={price}
            compareAtPence={product.compare_at_price_pence}
            fromLabel={hasPriceRange(product)}
            subscriptionPence={
              product.subscription_required ? product.subscription_price_pence : null
            }
            subscriptionInterval={product.subscription_interval}
          />
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <StockPill product={product} />
            {action}
          </div>
        </div>
      </div>
    </article>
  );
}

function AddButton({
  onClick,
  added,
  disabled,
  label,
}: {
  onClick: () => void;
  added: boolean;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className={cn(
        "btn btn-sm",
        disabled
          ? "btn-disabled"
          : added
            ? "border border-av-ok bg-av-ok/10 text-av-ok"
            : "btn-primary"
      )}
    >
      {added ? (
        <Check className="h-3.5 w-3.5" aria-hidden />
      ) : (
        <ShoppingBag className="h-3.5 w-3.5" aria-hidden />
      )}
      {disabled ? "Sold out" : added ? "Added" : "Add"}
    </button>
  );
}

export function ProductGrid({
  products,
  columns = 4,
  className,
}: {
  products: StoreProduct[];
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid gap-px bg-av-line",
        columns === 2 && "sm:grid-cols-2",
        columns === 3 && "sm:grid-cols-2 lg:grid-cols-3",
        columns === 4 && "sm:grid-cols-2 lg:grid-cols-4",
        className
      )}
    >
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} priority={i < 4} />
      ))}
    </div>
  );
}
