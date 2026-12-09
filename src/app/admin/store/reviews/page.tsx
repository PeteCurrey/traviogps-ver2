"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, EyeOff, Star, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { StoreProduct, StoreReview } from "@/lib/store/types";
import {
  adminDeleteReview,
  adminListProducts,
  adminListReviews,
  adminSetReviewPublished,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { PageHeader, SchemaNotice, Spinner } from "@/components/admin/store/shared";

export default function AdminReviewsPage() {
  const { toast } = useToast();
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [filter, setFilter] = useState<"pending" | "published" | "all">("pending");

  const load = useCallback(async () => {
    try {
      const [r, p] = await Promise.all([adminListReviews(), adminListProducts()]);
      setReviews(r);
      setProducts(p);
      setSchemaMissing(false);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else
        toast({
          title: "Could not load reviews",
          description: e instanceof Error ? e.message : undefined,
          variant: "destructive",
        });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void load();
  }, [load]);

  const visible = reviews.filter((r) =>
    filter === "all" ? true : filter === "pending" ? !r.is_published : r.is_published
  );

  const setPublished = async (review: StoreReview, published: boolean) => {
    setReviews((list) =>
      list.map((r) => (r.id === review.id ? { ...r, is_published: published } : r))
    );
    try {
      await adminSetReviewPublished(review.id, published);
      toast({ title: published ? "Review published" : "Review hidden" });
    } catch {
      toast({ title: "Could not update the review", variant: "destructive" });
      void load();
    }
  };

  const remove = async (review: StoreReview) => {
    if (!window.confirm("Delete this review permanently?")) return;
    await adminDeleteReview(review.id);
    setReviews((list) => list.filter((r) => r.id !== review.id));
  };

  if (isLoading) return <Spinner label="Loading reviews…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Reviews" description="Customer reviews awaiting moderation." />
        <SchemaNotice />
      </>
    );

  const pendingCount = reviews.filter((r) => !r.is_published).length;

  return (
    <div>
      <PageHeader
        title="Reviews"
        description="Reviews submitted on product pages arrive unpublished. Nothing reaches the storefront until you approve it."
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["pending", `Awaiting approval${pendingCount ? ` (${pendingCount})` : ""}`],
            ["published", "Published"],
            ["all", "All"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            className={cn(
              "rounded-full border px-4 py-2 text-xs font-light transition-colors",
              filter === value
                ? "border-accent bg-accent/10 text-accent"
                : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-light text-foreground">Nothing here</p>
          <p className="mt-2 text-sm font-light text-muted-foreground">
            {filter === "pending"
              ? "No reviews are waiting for approval."
              : "No reviews match that filter yet."}
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {visible.map((r) => (
            <li key={r.id} className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-light text-foreground">
                    {r.author_name}
                    {r.author_vehicle && (
                      <span className="text-muted-foreground"> · {r.author_vehicle}</span>
                    )}
                  </p>
                  <p className="mt-1 text-xs font-light text-muted-foreground">
                    {products.find((p) => p.id === r.product_id)?.name ?? "Unknown product"} ·{" "}
                    {new Date(r.created_at).toLocaleDateString("en-GB")}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-3.5 w-3.5",
                        i <= r.rating ? "fill-accent text-accent" : "text-border"
                      )}
                    />
                  ))}
                </div>
              </div>

              {r.title && <p className="mt-4 text-sm font-light text-foreground">{r.title}</p>}
              {r.body && (
                <p className="mt-2 text-sm font-light leading-relaxed text-muted-foreground">{r.body}</p>
              )}

              <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
                {r.is_published ? (
                  <button
                    type="button"
                    onClick={() => setPublished(r, false)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-light text-muted-foreground hover:text-foreground"
                  >
                    <EyeOff className="h-3.5 w-3.5" /> Hide
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPublished(r, true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-light text-accent-foreground hover:opacity-90"
                  >
                    <Check className="h-3.5 w-3.5" /> Publish
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => remove(r)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-xs font-light text-muted-foreground hover:border-[#FF6B6B] hover:text-[#FF6B6B]"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
