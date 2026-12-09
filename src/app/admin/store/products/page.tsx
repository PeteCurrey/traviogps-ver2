"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { StoreCategory, StoreProduct } from "@/lib/store/types";
import {
  adminDeleteProduct,
  adminListCategories,
  adminListProducts,
  adminSetProductFlags,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { displayPrice, formatPrice, stockLabel, stockState } from "@/lib/store/format";
import { ProductEditor } from "@/components/admin/store/ProductEditor";
import { ErrorNotice, PageHeader, SchemaNotice, Spinner } from "@/components/admin/store/shared";

type Filter = "all" | "live" | "draft" | "featured" | "out";

export default function AdminProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Partial<StoreProduct> | null>(null);

  const load = useCallback(async () => {
    try {
      const [p, c] = await Promise.all([adminListProducts(), adminListCategories()]);
      setProducts(p);
      setCategories(c);
      setSchemaMissing(false);
      setError(null);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else setError(e instanceof Error ? e.message : "Could not load products.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((p) => {
      if (term && !`${p.name} ${p.sku ?? ""} ${p.slug}`.toLowerCase().includes(term)) return false;
      if (filter === "live") return p.is_active;
      if (filter === "draft") return !p.is_active;
      if (filter === "featured") return p.is_featured;
      if (filter === "out") return p.track_inventory && p.stock_quantity <= 0;
      return true;
    });
  }, [products, search, filter]);

  const categoryName = (id: string | null) => {
    if (!id) return "—";
    const c = categories.find((x) => x.id === id);
    if (!c) return "—";
    const parent = c.parent_id ? categories.find((x) => x.id === c.parent_id) : null;
    return parent ? `${parent.name} › ${c.name}` : c.name;
  };

  const toggle = async (product: StoreProduct, key: "is_active" | "is_featured") => {
    const next = !product[key];
    setProducts((list) => list.map((p) => (p.id === product.id ? { ...p, [key]: next } : p)));
    try {
      await adminSetProductFlags(product.id, { [key]: next });
    } catch {
      toast({ title: "Could not update", variant: "destructive" });
      void load();
    }
  };

  const remove = async (product: StoreProduct) => {
    if (
      !window.confirm(
        `Delete “${product.name}”? This removes it from the store permanently, along with its images and options. Past orders keep their own copy of the line.`
      )
    )
      return;
    try {
      await adminDeleteProduct(product.id);
      setProducts((list) => list.filter((p) => p.id !== product.id));
      toast({ title: "Product deleted", description: `${product.name} is no longer in the store.` });
    } catch (e) {
      toast({
        title: "Could not delete",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  if (isLoading) return <Spinner label="Loading products…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Products" description="Your store catalogue." />
        <SchemaNotice />
      </>
    );

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${products.length} product${products.length === 1 ? "" : "s"} in the catalogue.`}
        action={
          <button
            type="button"
            onClick={() => setEditing({})}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> New product
          </button>
        }
      />

      {error && <ErrorNotice message={error} />}

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex h-10 min-w-60 flex-1 items-center gap-2 rounded-md border border-border bg-background px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, SKU or slug"
            className="w-full bg-transparent text-sm font-light text-foreground placeholder:text-muted-foreground/60 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              ["all", "All"],
              ["live", "Live"],
              ["draft", "Drafts"],
              ["featured", "Featured"],
              ["out", "Out of stock"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-light transition-colors",
                filter === value
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-light text-foreground">
            {products.length === 0 ? "No products yet" : "Nothing matches that"}
          </p>
          <p className="mt-2 text-sm font-light text-muted-foreground">
            {products.length === 0
              ? "Create your first product, or run the seed migration to load the starter catalogue."
              : "Try a different search or filter."}
          </p>
          {products.length === 0 && (
            <button
              type="button"
              onClick={() => setEditing({})}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground"
            >
              <Plus className="h-4 w-4" /> New product
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-[11px] font-light uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="px-5 py-3">Product</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Stock</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((p) => {
                  const state = stockState(p);
                  return (
                    <tr key={p.id} className="transition-colors hover:bg-secondary/50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background">
                            {p.images?.[0]?.url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                            ) : (
                              <span className="text-[10px] font-light text-accent/70">
                                {p.name.slice(0, 2).toUpperCase()}
                              </span>
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-light text-foreground">
                              {p.name}
                            </span>
                            <span className="block truncate text-xs font-light text-muted-foreground">
                              {p.sku ?? p.slug}
                              {(p.variants ?? []).length > 0 &&
                                ` · ${(p.variants ?? []).length} options`}
                            </span>
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                        {categoryName(p.category_id)}
                      </td>
                      <td className="px-5 py-4 text-sm font-light text-foreground">
                        {formatPrice(displayPrice(p))}
                        {p.subscription_required && p.subscription_price_pence ? (
                          <span className="block text-xs text-muted-foreground">
                            + {formatPrice(p.subscription_price_pence)}/
                            {p.subscription_interval === "month" ? "mo" : "yr"}
                          </span>
                        ) : null}
                      </td>
                      <td
                        className={cn(
                          "px-5 py-4 text-sm font-light",
                          state === "out_of_stock"
                            ? "text-[#FF6B6B]"
                            : state === "low_stock"
                              ? "text-[#FFB020]"
                              : "text-muted-foreground"
                        )}
                      >
                        {p.track_inventory ? p.stock_quantity : "—"}
                        <span className="block text-xs">{stockLabel(p)}</span>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full px-2.5 py-1 text-[11px] font-light",
                            p.is_active
                              ? "bg-[#4ADE80]/10 text-[#4ADE80]"
                              : "bg-secondary text-muted-foreground"
                          )}
                        >
                          {p.is_active ? "Live" : "Draft"}
                        </span>
                        {p.is_featured && (
                          <span className="mt-1 block text-[11px] font-light text-accent">Featured</span>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            aria-label={p.is_featured ? "Unfeature" : "Feature"}
                            title={p.is_featured ? "Remove from storefront" : "Feature on storefront"}
                            onClick={() => toggle(p, "is_featured")}
                            className={cn(
                              "rounded p-2 transition-colors hover:bg-secondary",
                              p.is_featured ? "text-accent" : "text-muted-foreground"
                            )}
                          >
                            <Star className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={p.is_active ? "Unpublish" : "Publish"}
                            title={p.is_active ? "Unpublish" : "Publish"}
                            onClick={() => toggle(p, "is_active")}
                            className="rounded p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          >
                            {p.is_active ? (
                              <Eye className="h-4 w-4" />
                            ) : (
                              <EyeOff className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label="Edit"
                            onClick={() => setEditing(p)}
                            className="rounded p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <Link
                            href={`/store/p/${p.slug}`}
                            target="_blank"
                            aria-label="View in store"
                            className="rounded p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                          >
                            <Search className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            aria-label="Delete"
                            onClick={() => remove(p)}
                            className="rounded p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-[#FF6B6B]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <ProductEditor
          product={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={load}
        />
      )}
    </div>
  );
}
