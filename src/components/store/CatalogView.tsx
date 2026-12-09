"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { ChevronRight, LayoutGrid, List, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCatalog } from "./CatalogProvider";
import { ProductCard } from "./ProductCard";
import { FilterPanel } from "./FilterPanel";
import { EmptyState, Overline } from "./ui";
import {
  activeFilterCount,
  categoryPath,
  queryCatalog,
  SORT_OPTIONS,
  type CatalogFilters,
  type SortKey,
} from "@/lib/store/catalog";

const PAGE_SIZE = 12;

/** Filters live in the URL so a filtered view can be shared, bookmarked and indexed. */
function readFilters(params: URLSearchParams): CatalogFilters {
  const list = (key: string) => {
    const raw = params.get(key);
    return raw ? raw.split(",").filter(Boolean) : undefined;
  };
  const num = (key: string) => {
    const raw = params.get(key);
    return raw ? Number(raw) : null;
  };
  return {
    query: params.get("q") ?? "",
    thatcham: list("thatcham"),
    fitting: list("fitting"),
    vehicleTypes: list("vehicle"),
    connectivity: list("conn"),
    brands: list("brand"),
    tags: list("tag"),
    minPence: num("min"),
    maxPence: num("max"),
    inStockOnly: params.get("instock") === "1",
    noSubscription: params.get("nosub") === "1",
    minRating: num("rating"),
    onOfferOnly: params.get("offer") === "1",
  };
}

const PARAM_KEYS: Record<keyof CatalogFilters, string> = {
  categorySlug: "category",
  query: "q",
  thatcham: "thatcham",
  fitting: "fitting",
  vehicleTypes: "vehicle",
  connectivity: "conn",
  brands: "brand",
  tags: "tag",
  minPence: "min",
  maxPence: "max",
  inStockOnly: "instock",
  noSubscription: "nosub",
  minRating: "rating",
  onOfferOnly: "offer",
};

export function CatalogView({
  categorySlug,
  heading,
  description,
  mode = "category",
}: {
  categorySlug?: string;
  heading?: string;
  description?: string | null;
  mode?: "category" | "search";
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { products, categories, tree, isLoading } = useCatalog();

  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [layout, setLayout] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);

  const filters = useMemo<CatalogFilters>(
    () => ({ ...readFilters(new URLSearchParams(searchParams.toString())), categorySlug }),
    [searchParams, categorySlug]
  );
  const sort = (searchParams.get("sort") as SortKey) || (mode === "search" ? "relevance" : "featured");

  const result = useMemo(
    () => queryCatalog(products, categories, filters, sort),
    [products, categories, filters, sort]
  );

  const pushParams = useCallback(
    (mutate: (p: URLSearchParams) => void) => {
      const next = new URLSearchParams(searchParams.toString());
      mutate(next);
      setPage(1);
      router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
    },
    [router, pathname, searchParams]
  );

  const applyPatch = useCallback(
    (patch: Partial<CatalogFilters>) => {
      pushParams((p) => {
        for (const [key, value] of Object.entries(patch)) {
          const param = PARAM_KEYS[key as keyof CatalogFilters];
          if (!param) continue;
          if (Array.isArray(value)) {
            if (value.length) p.set(param, value.join(","));
            else p.delete(param);
          } else if (typeof value === "boolean") {
            if (value) p.set(param, "1");
            else p.delete(param);
          } else if (value === null || value === undefined || value === "") {
            p.delete(param);
          } else {
            p.set(param, String(value));
          }
        }
      });
    },
    [pushParams]
  );

  const resetFilters = useCallback(() => {
    pushParams((p) => {
      const keep = p.get("q");
      const sortValue = p.get("sort");
      for (const key of [...p.keys()]) p.delete(key);
      if (keep) p.set("q", keep);
      if (sortValue) p.set("sort", sortValue);
    });
  }, [pushParams]);

  const path = categorySlug ? categoryPath(categories, categorySlug) : [];
  const current = path[path.length - 1];
  const siblings = current?.parent_id
    ? categories.filter((c) => c.parent_id === current.parent_id && c.is_active)
    : current
      ? categories.filter((c) => c.parent_id === current.id && c.is_active)
      : [];

  const activeCount = activeFilterCount(filters);
  const pageCount = Math.max(Math.ceil(result.total / PAGE_SIZE), 1);
  const visible = result.products.slice(0, page * PAGE_SIZE);

  const title = heading ?? current?.name ?? "All products";
  const blurb = description ?? current?.description ?? null;

  return (
    <div className="bg-[#0B0F19]">
      {/* Breadcrumb + heading */}
      <header className="border-b border-[#262D3D]">
        <div className="container-premium py-10 md:py-14">
          <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-light text-[#777E8E]">
            <Link href="/store" className="transition-colors hover:text-[#FF6B1A]">
              Store
            </Link>
            {mode === "search" && (
              <>
                <ChevronRight className="h-3 w-3" />
                <span className="text-[#C9CFDB]">Search</span>
              </>
            )}
            {path.map((c, i) => (
              <span key={c.id} className="flex items-center gap-1.5">
                <ChevronRight className="h-3 w-3" />
                {i === path.length - 1 ? (
                  <span className="text-[#C9CFDB]">{c.name}</span>
                ) : (
                  <Link href={`/store/c/${c.slug}`} className="transition-colors hover:text-[#FF6B1A]">
                    {c.name}
                  </Link>
                )}
              </span>
            ))}
          </nav>

          {current?.headline && <Overline className="mb-3">{current.headline}</Overline>}
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-extralight leading-tight text-[#F5F5F5] md:text-5xl">
                {mode === "search" && filters.query
                  ? `“${filters.query}”`
                  : title}
              </h1>
              {blurb && (
                <p className="mt-4 text-base font-light leading-relaxed text-[#999999]">{blurb}</p>
              )}
            </div>
            <p className="text-sm font-light text-[#777E8E]">
              {isLoading && result.total === 0
                ? "Loading…"
                : `${result.total} product${result.total === 1 ? "" : "s"}`}
            </p>
          </div>

          {/* Sibling / child category chips */}
          {siblings.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2">
              {current?.parent_id && (
                <Link
                  href={`/store/c/${categories.find((c) => c.id === current.parent_id)?.slug ?? ""}`}
                  className="rounded-full border border-[#262D3D] px-4 py-2 text-sm font-light text-[#999999] transition-colors hover:border-[#3A4253] hover:text-[#F5F5F5]"
                >
                  All {categories.find((c) => c.id === current.parent_id)?.name}
                </Link>
              )}
              {siblings.map((c) => (
                <Link
                  key={c.id}
                  href={`/store/c/${c.slug}`}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-light transition-colors",
                    c.slug === categorySlug
                      ? "border-[#FF6B1A] bg-[#FF6B1A]/10 text-[#FF6B1A]"
                      : "border-[#262D3D] text-[#999999] hover:border-[#3A4253] hover:text-[#F5F5F5]"
                  )}
                >
                  {c.name}
                </Link>
              ))}
            </div>
          )}

          {/* Department chips when browsing everything */}
          {!current && mode === "search" && (
            <div className="mt-8 flex flex-wrap gap-2">
              {tree.map((dept) => (
                <Link
                  key={dept.id}
                  href={`/store/c/${dept.slug}`}
                  className="rounded-full border border-[#262D3D] px-4 py-2 text-sm font-light text-[#999999] transition-colors hover:border-[#3A4253] hover:text-[#F5F5F5]"
                >
                  {dept.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="container-premium py-10">
        <div className="lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-10">
          {/* Desktop filters */}
          <aside className="hidden lg:block">
            <div className="sticky top-[180px]">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">Filter</h2>
                {activeCount > 0 && (
                  <span className="rounded-full bg-[#FF6B1A] px-2 py-0.5 text-[11px] text-[#0B0F19]">
                    {activeCount}
                  </span>
                )}
              </div>
              <FilterPanel
                filters={filters}
                facets={result.facets}
                onChange={applyPatch}
                onReset={resetFilters}
              />
            </div>
          </aside>

          <div>
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setIsFilterOpen(true)}
                className="inline-flex items-center gap-2 rounded-full border border-[#262D3D] px-4 py-2.5 text-sm font-light text-[#F5F5F5] lg:hidden"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filter
                {activeCount > 0 && (
                  <span className="rounded-full bg-[#FF6B1A] px-2 text-[11px] text-[#0B0F19]">
                    {activeCount}
                  </span>
                )}
              </button>

              <div className="ml-auto flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs font-light text-[#777E8E]">
                  Sort
                  <select
                    value={sort}
                    onChange={(e) => pushParams((p) => p.set("sort", e.target.value))}
                    className="rounded-full border border-[#262D3D] bg-[#111625] px-3 py-2 text-sm font-light text-[#F5F5F5] focus:border-[#FF6B1A] focus:outline-none"
                  >
                    {mode === "search" && <option value="relevance">Best match</option>}
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="hidden items-center rounded-full border border-[#262D3D] sm:flex">
                  <button
                    type="button"
                    aria-label="Grid view"
                    aria-pressed={layout === "grid"}
                    onClick={() => setLayout("grid")}
                    className={cn(
                      "px-3 py-2 transition-colors",
                      layout === "grid" ? "text-[#FF6B1A]" : "text-[#777E8E] hover:text-[#F5F5F5]"
                    )}
                  >
                    <LayoutGrid className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="List view"
                    aria-pressed={layout === "list"}
                    onClick={() => setLayout("list")}
                    className={cn(
                      "px-3 py-2 transition-colors",
                      layout === "list" ? "text-[#FF6B1A]" : "text-[#777E8E] hover:text-[#F5F5F5]"
                    )}
                  >
                    <List className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active filter chips */}
            {activeCount > 0 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {([
                  ["thatcham", filters.thatcham],
                  ["fitting", filters.fitting],
                  ["vehicleTypes", filters.vehicleTypes],
                  ["connectivity", filters.connectivity],
                ] as const).map(([key, values]) =>
                  (values ?? []).map((value) => (
                    <button
                      key={`${key}-${value}`}
                      type="button"
                      onClick={() =>
                        applyPatch({
                          [key]: (values ?? []).filter((v) => v !== value),
                        } as Partial<CatalogFilters>)
                      }
                      className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                    >
                      {value}
                      <X className="h-3 w-3" />
                    </button>
                  ))
                )}
                {(filters.minPence != null || filters.maxPence != null) && (
                  <button
                    type="button"
                    onClick={() => applyPatch({ minPence: null, maxPence: null })}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                  >
                    Price
                    <X className="h-3 w-3" />
                  </button>
                )}
                {filters.inStockOnly && (
                  <button
                    type="button"
                    onClick={() => applyPatch({ inStockOnly: false })}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                  >
                    In stock
                    <X className="h-3 w-3" />
                  </button>
                )}
                {filters.noSubscription && (
                  <button
                    type="button"
                    onClick={() => applyPatch({ noSubscription: false })}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                  >
                    No subscription
                    <X className="h-3 w-3" />
                  </button>
                )}
                {filters.onOfferOnly && (
                  <button
                    type="button"
                    onClick={() => applyPatch({ onOfferOnly: false })}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                  >
                    On offer
                    <X className="h-3 w-3" />
                  </button>
                )}
                {filters.minRating && (
                  <button
                    type="button"
                    onClick={() => applyPatch({ minRating: null })}
                    className="inline-flex items-center gap-2 rounded-full border border-[#FF6B1A]/40 bg-[#FF6B1A]/10 px-3 py-1.5 text-xs font-light text-[#FF6B1A]"
                  >
                    {filters.minRating}★ and up
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}

            {/* Results */}
            {result.total === 0 ? (
              <EmptyState
                title={
                  filters.query
                    ? `Nothing matched “${filters.query}”`
                    : "Nothing matches those filters"
                }
                description="Try removing a filter, or tell us the vehicle and what your insurer asked for — we will point you at the right product."
                action={
                  <div className="flex flex-wrap justify-center gap-3">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="rounded-full border border-[#262D3D] px-5 py-2.5 text-sm font-light text-[#F5F5F5] transition-colors hover:border-[#FF6B1A]/50"
                    >
                      Clear filters
                    </button>
                    <Link
                      href="/get-quote"
                      className="rounded-full bg-[#FF6B1A] px-5 py-2.5 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533]"
                    >
                      Ask us what fits
                    </Link>
                  </div>
                }
              />
            ) : (
              <>
                <div
                  className={cn(
                    layout === "grid" ? "grid gap-5 sm:grid-cols-2 xl:grid-cols-3" : "flex flex-col gap-4"
                  )}
                >
                  {visible.map((p, i) => (
                    <ProductCard key={p.id} product={p} layout={layout} priority={i < 6} />
                  ))}
                </div>

                {visible.length < result.total && (
                  <div className="mt-10 flex flex-col items-center gap-3">
                    <p className="text-xs font-light text-[#777E8E]">
                      Showing {visible.length} of {result.total}
                    </p>
                    <button
                      type="button"
                      onClick={() => setPage((p) => Math.min(p + 1, pageCount))}
                      className="rounded-full border border-[#262D3D] px-7 py-3 text-sm font-light text-[#F5F5F5] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                    >
                      Load more
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile filter sheet */}
      {isFilterOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setIsFilterOpen(false)} />
          <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col border-l border-[#262D3D] bg-[#111625]">
            <div className="flex items-center justify-between border-b border-[#262D3D] px-5 py-4">
              <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">Filter</h2>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setIsFilterOpen(false)}
                className="p-1 text-[#999999] hover:text-[#F5F5F5]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5">
              <FilterPanel
                filters={filters}
                facets={result.facets}
                onChange={applyPatch}
                onReset={resetFilters}
              />
            </div>
            <div className="border-t border-[#262D3D] p-5">
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-full rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-light text-[#0B0F19]"
              >
                Show {result.total} product{result.total === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
