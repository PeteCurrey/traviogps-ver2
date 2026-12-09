"use client";

import { useCallback, useEffect, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { StoreCategory } from "@/lib/store/types";
import {
  adminDeleteCategory,
  adminListCategories,
  adminListProducts,
  adminSaveCategory,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { buildCategoryTree, type CategoryNode } from "@/lib/store/catalog";
import {
  NumberField,
  PageHeader,
  SchemaNotice,
  SelectField,
  Spinner,
  TextArea,
  TextField,
  Toggle,
} from "@/components/admin/store/shared";

const slugify = (v: string) =>
  v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [tree, setTree] = useState<CategoryNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [editing, setEditing] = useState<Partial<StoreCategory> | null>(null);

  const load = useCallback(async () => {
    try {
      const [c, p] = await Promise.all([adminListCategories(), adminListProducts()]);
      setCategories(c);
      setTree(buildCategoryTree(c, p));
      setSchemaMissing(false);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else
        toast({
          title: "Could not load categories",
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

  const remove = async (category: CategoryNode) => {
    if (
      !window.confirm(
        `Delete “${category.name}”?${
          category.children.length
            ? ` Its ${category.children.length} sub-categories are deleted too.`
            : ""
        } Products in it are kept but left uncategorised.`
      )
    )
      return;
    try {
      await adminDeleteCategory(category.id);
      toast({ title: "Category deleted" });
      void load();
    } catch (e) {
      toast({
        title: "Could not delete",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    }
  };

  if (isLoading) return <Spinner label="Loading categories…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Categories" description="How the store is organised." />
        <SchemaNotice />
      </>
    );

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Two levels: departments, and the sub-categories inside them. Keep it shallow — shoppers filter rather than dig."
        action={
          <button
            type="button"
            onClick={() => setEditing({ display_order: (categories.length + 1) * 10 })}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> New category
          </button>
        }
      />

      {tree.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-light text-foreground">No categories yet</p>
          <p className="mt-2 text-sm font-light text-muted-foreground">
            Create your departments first, then add sub-categories inside them.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {tree.map((dept) => (
            <section key={dept.id} className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-4">
                <div>
                  <h2 className="text-sm font-light text-foreground">
                    {dept.name}
                    {!dept.is_active && (
                      <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[11px] text-muted-foreground">
                        Hidden
                      </span>
                    )}
                    {dept.is_featured && (
                      <span className="ml-2 text-[11px] text-accent">Featured</span>
                    )}
                  </h2>
                  <p className="mt-1 text-xs font-light text-muted-foreground">
                    /store/c/{dept.slug} · {dept.productCount} product
                    {dept.productCount === 1 ? "" : "s"}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Add sub-category"
                    onClick={() =>
                      setEditing({
                        parent_id: dept.id,
                        display_order: dept.display_order + dept.children.length + 1,
                      })
                    }
                    className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Edit"
                    onClick={() => setEditing(dept)}
                    className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete"
                    onClick={() => remove(dept)}
                    className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-[#FF6B6B]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {dept.children.length > 0 && (
                <ul className="divide-y divide-border">
                  {dept.children.map((child) => (
                    <li
                      key={child.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-3 pl-10"
                    >
                      <div>
                        <p className="text-sm font-light text-foreground">
                          {child.name}
                          {!child.is_active && (
                            <span className="ml-2 text-[11px] text-muted-foreground">Hidden</span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs font-light text-muted-foreground">
                          /store/c/{child.slug} · {child.productCount} product
                          {child.productCount === 1 ? "" : "s"}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Edit"
                          onClick={() => setEditing(child)}
                          className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          onClick={() => remove(child)}
                          className="rounded p-2 text-muted-foreground hover:bg-secondary hover:text-[#FF6B6B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      )}

      {editing && (
        <CategoryEditor
          category={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            void load();
          }}
        />
      )}
    </div>
  );
}

function CategoryEditor({
  category,
  categories,
  onClose,
  onSaved,
}: {
  category: Partial<StoreCategory>;
  categories: StoreCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Partial<StoreCategory>>({ is_active: true, ...category });
  const [isSaving, setIsSaving] = useState(false);

  const set = <K extends keyof StoreCategory>(key: K, value: StoreCategory[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const parents = [
    { value: "", label: "— Top level department —" },
    ...categories
      .filter((c) => !c.parent_id && c.id !== draft.id)
      .map((c) => ({ value: c.id, label: c.name })),
  ];

  const save = async () => {
    if (!draft.name?.trim()) {
      toast({ title: "Name required", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await adminSaveCategory({ ...draft, slug: draft.slug?.trim() || slugify(draft.name) });
      toast({ title: draft.id ? "Category updated" : "Category created" });
      onSaved();
    } catch (e) {
      toast({
        title: "Could not save",
        description: e instanceof Error ? e.message : undefined,
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto flex h-full w-full max-w-xl flex-col border-l border-border bg-card">
        <header className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-lg font-light text-foreground">
            {draft.id ? "Edit category" : "New category"}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <TextField
            label="Name"
            required
            value={draft.name ?? ""}
            onChange={(v) => setDraft((d) => ({ ...d, name: v, slug: d.id ? d.slug : slugify(v) }))}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="URL slug"
              value={draft.slug ?? ""}
              onChange={(v) => set("slug", slugify(v))}
              hint="/store/c/your-slug"
            />
            <SelectField
              label="Sits inside"
              value={draft.parent_id ?? ""}
              options={parents}
              onChange={(v) => set("parent_id", v || null)}
            />
          </div>
          <TextField
            label="Headline"
            value={draft.headline ?? ""}
            onChange={(v) => set("headline", v)}
            hint="One line shown in the menu and above the category title"
          />
          <TextArea
            label="Description"
            rows={3}
            value={draft.description ?? ""}
            onChange={(v) => set("description", v)}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Banner image URL"
              value={draft.image_url ?? ""}
              onChange={(v) => set("image_url", v)}
              hint="Used on the storefront department tile"
            />
            <SelectField
              label="Icon"
              value={draft.icon ?? ""}
              options={[
                { value: "", label: "— Default —" },
                { value: "Satellite", label: "Satellite (trackers)" },
                { value: "Video", label: "Video (cameras)" },
                { value: "Truck", label: "Truck (fleet)" },
                { value: "ShieldCheck", label: "Shield (plans)" },
                { value: "Cable", label: "Cable (accessories)" },
                { value: "Wrench", label: "Wrench (services)" },
                { value: "Package", label: "Package (bundles)" },
              ]}
              onChange={(v) => set("icon", v || null)}
            />
          </div>
          <NumberField
            label="Display order"
            value={draft.display_order ?? 0}
            onChange={(v) => set("display_order", v)}
            hint="Lower numbers appear first"
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Toggle
              label="Visible in the store"
              checked={draft.is_active ?? true}
              onChange={(v) => set("is_active", v)}
            />
            <Toggle
              label="Feature on the storefront"
              checked={draft.is_featured ?? false}
              onChange={(v) => set("is_featured", v)}
            />
          </div>
          <TextField
            label="SEO page title"
            value={draft.seo_title ?? ""}
            onChange={(v) => set("seo_title", v)}
          />
          <TextArea
            label="SEO meta description"
            rows={2}
            value={draft.seo_description ?? ""}
            onChange={(v) => set("seo_description", v)}
          />
        </div>

        <footer className="flex items-center justify-between border-t border-border p-6">
          <button
            type="button"
            onClick={onClose}
            className="text-sm font-light text-muted-foreground hover:text-foreground"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={isSaving}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90 disabled:opacity-60"
          >
            {draft.id ? "Save changes" : "Create category"}
          </button>
        </footer>
      </div>
    </div>
  );
}
