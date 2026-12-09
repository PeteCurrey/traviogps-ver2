/**
 * Pure catalogue logic: the category tree, search, filtering, sorting and
 * facet counts.
 *
 * The whole active catalogue is loaded once and queried in memory. At this
 * catalogue size (tens to a few hundred SKUs) that makes search and faceting
 * instant, gives exact facet counts, and means the storefront behaves
 * identically against the database and against the seed fallback. If the
 * catalogue ever runs to thousands of SKUs, move `filterProducts` into
 * Postgres and keep this module for the facet maths.
 */

import type { StoreCategory, StoreProduct } from "./types";
import { displayPrice, stockState } from "./format";

// ---------------------------------------------------------------------------
// Category tree
// ---------------------------------------------------------------------------

export interface CategoryNode extends StoreCategory {
  children: CategoryNode[];
  productCount: number;
}

export function buildCategoryTree(
  categories: StoreCategory[],
  products: StoreProduct[] = []
): CategoryNode[] {
  const directCounts = new Map<string, number>();
  for (const p of products) {
    if (!p.category_id) continue;
    directCounts.set(p.category_id, (directCounts.get(p.category_id) ?? 0) + 1);
  }

  const nodes = new Map<string, CategoryNode>(
    categories.map((c) => [c.id, { ...c, children: [], productCount: directCounts.get(c.id) ?? 0 }])
  );

  const roots: CategoryNode[] = [];
  for (const node of nodes.values()) {
    if (node.parent_id && nodes.has(node.parent_id)) {
      nodes.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortTree = (list: CategoryNode[]) => {
    list.sort((a, b) => a.display_order - b.display_order || a.name.localeCompare(b.name));
    for (const n of list) {
      sortTree(n.children);
      n.productCount += n.children.reduce((sum, c) => sum + c.productCount, 0);
    }
  };
  sortTree(roots);
  return roots;
}

/** All descendant ids of a category, including its own. */
export function categoryBranchIds(categories: StoreCategory[], rootId: string): string[] {
  const ids = [rootId];
  let frontier = [rootId];
  while (frontier.length) {
    const next = categories.filter((c) => c.parent_id && frontier.includes(c.parent_id)).map((c) => c.id);
    ids.push(...next);
    frontier = next;
  }
  return ids;
}

export function categoryPath(categories: StoreCategory[], slug: string): StoreCategory[] {
  const bySlug = new Map(categories.map((c) => [c.slug, c]));
  const byId = new Map(categories.map((c) => [c.id, c]));
  const path: StoreCategory[] = [];
  let current = bySlug.get(slug);
  while (current) {
    path.unshift(current);
    current = current.parent_id ? byId.get(current.parent_id) : undefined;
  }
  return path;
}

// ---------------------------------------------------------------------------
// Search
// ---------------------------------------------------------------------------

/** Shopper language -> catalogue language. */
const SYNONYMS: Record<string, string[]> = {
  tracker: ["tracking", "gps", "trackers"],
  trackers: ["tracker", "tracking", "gps"],
  gps: ["tracker", "tracking"],
  camera: ["cam", "dashcam", "dash"],
  cam: ["camera", "dashcam", "dash"],
  dashcam: ["dash", "cam", "camera"],
  insurance: ["thatcham", "s5", "s7", "certified", "approved"],
  thatcham: ["s5", "s7", "insurance", "certified"],
  bike: ["motorcycle", "motorbike"],
  motorbike: ["motorcycle", "bike"],
  motorcycle: ["bike", "motorbike"],
  van: ["vans", "fleet", "commercial"],
  caravan: ["motorhome", "touring", "leisure"],
  motorhome: ["caravan", "touring", "leisure"],
  subscription: ["plan", "monitoring", "licence"],
  plan: ["subscription", "monitoring", "licence"],
  fitting: ["installation", "install", "fitted"],
  install: ["fitting", "installation"],
  installation: ["fitting", "install"],
  cheap: ["budget", "essential", "save", "offer"],
  selffit: ["self", "plug", "diy"],
  diy: ["self", "plug", "self-fit"],
  immobiliser: ["immobilisation", "immobilise"],
};

const tokenise = (q: string): string[] =>
  q
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 1);

function expand(tokens: string[]): string[] {
  const out = new Set<string>();
  for (const t of tokens) {
    out.add(t);
    for (const syn of SYNONYMS[t] ?? []) out.add(syn);
    // crude de-pluralisation so "cameras" matches "camera"
    if (t.endsWith("s") && t.length > 3) out.add(t.slice(0, -1));
  }
  return [...out];
}

interface SearchFields {
  name: string;
  subtitle: string;
  brand: string;
  tags: string;
  body: string;
  category: string;
}

const fieldsOf = (p: StoreProduct, categoryName: string): SearchFields => ({
  name: p.name.toLowerCase(),
  subtitle: (p.subtitle ?? "").toLowerCase(),
  brand: (p.brand ?? "").toLowerCase(),
  tags: p.tags.join(" ").toLowerCase(),
  body: `${p.short_description ?? ""} ${p.description ?? ""} ${p.features.join(" ")}`.toLowerCase(),
  category: categoryName.toLowerCase(),
});

/** 0 means "no match". Higher is a better match. */
export function searchScore(product: StoreProduct, query: string, categoryName = ""): number {
  const raw = tokenise(query);
  if (raw.length === 0) return 1;
  const f = fieldsOf(product, categoryName);
  const whole = query.trim().toLowerCase();

  let score = 0;
  if (f.name === whole) score += 200;
  else if (f.name.includes(whole)) score += 90;
  if (product.sku && product.sku.toLowerCase().includes(whole)) score += 150;

  const expanded = expand(raw);
  let matchedOriginals = 0;

  for (const token of raw) {
    const hit =
      f.name.includes(token) ||
      f.subtitle.includes(token) ||
      f.tags.includes(token) ||
      f.category.includes(token) ||
      f.body.includes(token);
    if (hit) matchedOriginals += 1;
  }

  for (const token of expanded) {
    if (f.name.includes(token)) score += 24;
    if (f.subtitle.includes(token)) score += 12;
    if (f.tags.includes(token)) score += 10;
    if (f.category.includes(token)) score += 8;
    if (f.brand.includes(token)) score += 6;
    if (f.body.includes(token)) score += 3;
  }

  // Require at least half the typed words to land somewhere, so "s5 motorhome"
  // does not return every camera in the shop.
  if (matchedOriginals === 0) return 0;
  if (raw.length > 1 && matchedOriginals / raw.length < 0.5) return 0;

  if (product.is_featured) score += 4;
  if (product.rating) score += product.rating;
  return score;
}

// ---------------------------------------------------------------------------
// Filtering, sorting, faceting
// ---------------------------------------------------------------------------

export type SortKey =
  | "relevance"
  | "featured"
  | "price-asc"
  | "price-desc"
  | "rating"
  | "newest"
  | "name";

export const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Most popular" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating", label: "Highest rated" },
  { value: "newest", label: "Newest in" },
  { value: "name", label: "Name A–Z" },
];

export interface CatalogFilters {
  categorySlug?: string | null;
  query?: string;
  thatcham?: string[];
  fitting?: string[];
  vehicleTypes?: string[];
  connectivity?: string[];
  brands?: string[];
  tags?: string[];
  minPence?: number | null;
  maxPence?: number | null;
  inStockOnly?: boolean;
  noSubscription?: boolean;
  minRating?: number | null;
  onOfferOnly?: boolean;
}

export const EMPTY_FILTERS: CatalogFilters = {};

export function activeFilterCount(f: CatalogFilters): number {
  return (
    (f.thatcham?.length ?? 0) +
    (f.fitting?.length ?? 0) +
    (f.vehicleTypes?.length ?? 0) +
    (f.connectivity?.length ?? 0) +
    (f.brands?.length ?? 0) +
    (f.tags?.length ?? 0) +
    (f.minPence != null || f.maxPence != null ? 1 : 0) +
    (f.inStockOnly ? 1 : 0) +
    (f.noSubscription ? 1 : 0) +
    (f.minRating ? 1 : 0) +
    (f.onOfferOnly ? 1 : 0)
  );
}

const anyOf = (selected: string[] | undefined, values: (string | null)[]): boolean => {
  if (!selected || selected.length === 0) return true;
  return selected.some((s) => values.some((v) => v != null && v.toLowerCase() === s.toLowerCase()));
};

/**
 * `skip` leaves one facet out of the predicate so that facet's own counts
 * stay meaningful once the shopper has ticked something in it.
 */
function matches(
  product: StoreProduct,
  f: CatalogFilters,
  categoryIds: Set<string> | null,
  skip?: keyof CatalogFilters
): boolean {
  if (!product.is_active) return false;
  if (categoryIds && (!product.category_id || !categoryIds.has(product.category_id))) return false;

  const price = displayPrice(product);

  if (skip !== "thatcham" && !anyOf(f.thatcham, [product.thatcham_category])) return false;
  if (skip !== "fitting" && !anyOf(f.fitting, [product.fitting_type])) return false;
  if (skip !== "vehicleTypes" && !anyOf(f.vehicleTypes, product.vehicle_types)) return false;
  if (skip !== "connectivity" && !anyOf(f.connectivity, product.connectivity)) return false;
  if (skip !== "brands" && !anyOf(f.brands, [product.brand])) return false;
  if (skip !== "tags" && !anyOf(f.tags, product.tags)) return false;

  if (skip !== "minPence" && f.minPence != null && price < f.minPence) return false;
  if (skip !== "maxPence" && f.maxPence != null && price > f.maxPence) return false;

  if (skip !== "inStockOnly" && f.inStockOnly) {
    const s = stockState(product);
    if (s === "out_of_stock") return false;
  }
  if (skip !== "noSubscription" && f.noSubscription && product.subscription_required) return false;
  if (skip !== "minRating" && f.minRating && (product.rating ?? 0) < f.minRating) return false;
  if (skip !== "onOfferOnly" && f.onOfferOnly) {
    const onOffer =
      (product.compare_at_price_pence ?? 0) > price || (product.badge ?? "").toLowerCase().includes("save");
    if (!onOffer) return false;
  }
  return true;
}

export interface FacetValue {
  value: string;
  label: string;
  count: number;
}

export interface Facets {
  thatcham: FacetValue[];
  fitting: FacetValue[];
  vehicleTypes: FacetValue[];
  connectivity: FacetValue[];
  brands: FacetValue[];
  priceBounds: { min: number; max: number };
}

const FITTING_LABEL: Record<string, string> = {
  professional: "Fitted by Travio",
  "self-fit": "Self-fit",
  "plug-and-play": "Plug & play",
};

function countFacet(
  products: StoreProduct[],
  f: CatalogFilters,
  categoryIds: Set<string> | null,
  key: keyof CatalogFilters,
  pick: (p: StoreProduct) => (string | null)[],
  label: (v: string) => string = (v) => v
): FacetValue[] {
  const counts = new Map<string, number>();
  for (const p of products) {
    if (!matches(p, f, categoryIds, key)) continue;
    for (const v of pick(p)) {
      if (!v) continue;
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: label(value), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
}

export interface CatalogQueryResult {
  products: StoreProduct[];
  total: number;
  facets: Facets;
}

export function queryCatalog(
  allProducts: StoreProduct[],
  allCategories: StoreCategory[],
  filters: CatalogFilters,
  sort: SortKey = "featured"
): CatalogQueryResult {
  const categoryNames = new Map(allCategories.map((c) => [c.id, c.name]));

  let categoryIds: Set<string> | null = null;
  if (filters.categorySlug) {
    const root = allCategories.find((c) => c.slug === filters.categorySlug);
    categoryIds = root ? new Set(categoryBranchIds(allCategories, root.id)) : new Set<string>();
  }

  const matched = allProducts.filter((p) => matches(p, filters, categoryIds));

  const query = (filters.query ?? "").trim();
  const scored = query
    ? matched
        .map((p) => ({ p, score: searchScore(p, query, categoryNames.get(p.category_id ?? "") ?? "") }))
        .filter((x) => x.score > 0)
    : matched.map((p) => ({ p, score: 0 }));

  const effectiveSort: SortKey = sort === "relevance" && !query ? "featured" : sort;

  scored.sort((a, b) => {
    switch (effectiveSort) {
      case "price-asc":
        return displayPrice(a.p) - displayPrice(b.p);
      case "price-desc":
        return displayPrice(b.p) - displayPrice(a.p);
      case "rating":
        return (b.p.rating ?? 0) - (a.p.rating ?? 0) || b.p.review_count - a.p.review_count;
      case "newest":
        return (
          Number(b.p.is_new) - Number(a.p.is_new) ||
          String(b.p.created_at ?? "").localeCompare(String(a.p.created_at ?? ""))
        );
      case "name":
        return a.p.name.localeCompare(b.p.name);
      case "relevance":
        return b.score - a.score;
      default:
        // Featured: hand-picked first, then the editorial display order.
        return (
          Number(b.p.is_featured) - Number(a.p.is_featured) ||
          (query ? b.score - a.score : 0) ||
          a.p.display_order - b.p.display_order
        );
    }
  });

  // Facet counts respect every other active filter, and the search query.
  const searchPool = query
    ? allProducts.filter((p) => searchScore(p, query, categoryNames.get(p.category_id ?? "") ?? "") > 0)
    : allProducts;

  const prices = matched.map(displayPrice);
  const facets: Facets = {
    thatcham: countFacet(searchPool, filters, categoryIds, "thatcham", (p) => [p.thatcham_category], (v) =>
      `Thatcham ${v}`
    ),
    fitting: countFacet(
      searchPool,
      filters,
      categoryIds,
      "fitting",
      (p) => [p.fitting_type],
      (v) => FITTING_LABEL[v] ?? v
    ),
    vehicleTypes: countFacet(searchPool, filters, categoryIds, "vehicleTypes", (p) => p.vehicle_types),
    connectivity: countFacet(searchPool, filters, categoryIds, "connectivity", (p) => p.connectivity),
    brands: countFacet(searchPool, filters, categoryIds, "brands", (p) => [p.brand]),
    priceBounds: {
      min: prices.length ? Math.min(...prices) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    },
  };

  return { products: scored.map((x) => x.p), total: scored.length, facets };
}

/** Typeahead suggestions: products, then categories, then saved searches. */
export interface Suggestion {
  kind: "product" | "category" | "term";
  label: string;
  sublabel?: string;
  href: string;
  pricePence?: number;
  imageUrl?: string | null;
}

export function suggest(
  query: string,
  products: StoreProduct[],
  categories: StoreCategory[],
  limit = 8
): Suggestion[] {
  const q = query.trim();
  if (q.length < 2) return [];
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]));

  const productHits = products
    .map((p) => ({ p, score: searchScore(p, q, categoryNames.get(p.category_id ?? "") ?? "") }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit - 2)
    .map<Suggestion>(({ p }) => ({
      kind: "product",
      label: p.name,
      sublabel: categoryNames.get(p.category_id ?? "") ?? p.brand ?? undefined,
      href: `/store/p/${p.slug}`,
      pricePence: displayPrice(p),
      imageUrl: p.images?.[0]?.url ?? null,
    }));

  const lower = q.toLowerCase();
  const categoryHits = categories
    .filter((c) => c.is_active && c.name.toLowerCase().includes(lower))
    .slice(0, 3)
    .map<Suggestion>((c) => ({
      kind: "category",
      label: c.name,
      sublabel: "Category",
      href: `/store/c/${c.slug}`,
    }));

  return [...productHits, ...categoryHits].slice(0, limit);
}

/** Related products: same category first, then shared tags. */
export function relatedProducts(product: StoreProduct, all: StoreProduct[], limit = 4): StoreProduct[] {
  const scored = all
    .filter((p) => p.id !== product.id && p.is_active)
    .map((p) => {
      let score = 0;
      if (p.category_id && p.category_id === product.category_id) score += 10;
      score += p.tags.filter((t) => product.tags.includes(t)).length * 3;
      score += p.vehicle_types.filter((t) => product.vehicle_types.includes(t)).length * 2;
      if (p.thatcham_category && p.thatcham_category === product.thatcham_category) score += 2;
      if (p.is_featured) score += 1;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.p.rating ?? 0) - (a.p.rating ?? 0));

  return scored.slice(0, limit).map((x) => x.p);
}

export const PRICE_BUCKETS = [
  { label: "Under £100", min: null, max: 9999 },
  { label: "£100 – £300", min: 10000, max: 30000 },
  { label: "£300 – £600", min: 30000, max: 60000 },
  { label: "£600 – £900", min: 60000, max: 90000 },
  { label: "£900+", min: 90000, max: null },
] as const;
