"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Plus, Star, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { StoreCategory, StoreProduct, StoreProductVariant, SpecRow } from "@/lib/store/types";
import {
  adminAddProductImage,
  adminDeleteProductImage,
  adminDeleteVariant,
  adminSaveProduct,
  adminSaveVariant,
  adminSetPrimaryImage,
  adminUploadProductImage,
} from "@/lib/store/admin";
import {
  LinesField,
  ListField,
  MoneyInput,
  NumberField,
  SelectField,
  TextArea,
  TextField,
  Toggle,
} from "./shared";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const BLANK: Partial<StoreProduct> = {
  name: "",
  slug: "",
  brand: "Travio",
  price_pence: 0,
  features: [],
  specs: [],
  in_the_box: [],
  vehicle_types: [],
  connectivity: [],
  tags: [],
  track_inventory: true,
  stock_quantity: 0,
  low_stock_threshold: 5,
  is_active: true,
  subscription_interval: "year",
};

type Tab = "basics" | "pricing" | "inventory" | "media" | "variants" | "details" | "seo";

const TABS: { key: Tab; label: string }[] = [
  { key: "basics", label: "Basics" },
  { key: "pricing", label: "Pricing" },
  { key: "inventory", label: "Inventory" },
  { key: "media", label: "Images" },
  { key: "variants", label: "Options" },
  { key: "details", label: "Details" },
  { key: "seo", label: "SEO" },
];

export function ProductEditor({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Partial<StoreProduct> | null;
  categories: StoreCategory[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Partial<StoreProduct>>({ ...BLANK, ...(product ?? {}) });
  const [tab, setTab] = useState<Tab>("basics");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraft({ ...BLANK, ...(product ?? {}) });
    setTab("basics");
  }, [product]);

  const set = <K extends keyof StoreProduct>(key: K, value: StoreProduct[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const categoryOptions = [
    { value: "", label: "No category" },
    ...categories
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .map((c) => ({
        value: c.id,
        label: c.parent_id
          ? `   ${categories.find((p) => p.id === c.parent_id)?.name ?? "?"} › ${c.name}`
          : c.name,
      })),
  ];

  const save = async () => {
    if (!draft.name?.trim()) {
      toast({ title: "Name required", description: "Give the product a name.", variant: "destructive" });
      setTab("basics");
      return;
    }
    const slug = draft.slug?.trim() || slugify(draft.name);
    setIsSaving(true);
    try {
      const saved = await adminSaveProduct({ ...draft, slug });
      setDraft((d) => ({ ...d, ...saved }));
      toast({
        title: draft.id ? "Product updated" : "Product created",
        description: `${saved.name} is ${saved.is_active ? "live in the store" : "saved as a draft"}.`,
      });
      onSaved();
      if (!draft.id) setTab("media");
    } catch (error) {
      toast({
        title: "Could not save",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    if (!draft.id) {
      toast({
        title: "Save first",
        description: "Save the product before adding images so they can be attached to it.",
        variant: "destructive",
      });
      return;
    }
    setIsUploading(true);
    try {
      const existing = draft.images ?? [];
      const added = [];
      for (const [i, file] of Array.from(files).entries()) {
        const url = await adminUploadProductImage(file, draft.slug ?? "product");
        const image = await adminAddProductImage(
          draft.id,
          url,
          draft.name ?? null,
          existing.length === 0 && i === 0,
          existing.length + i
        );
        added.push(image);
      }
      setDraft((d) => ({ ...d, images: [...(d.images ?? []), ...added] }));
      toast({ title: "Images uploaded", description: `${added.length} image(s) added.` });
      onSaved();
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeImage = async (id: string) => {
    await adminDeleteProductImage(id);
    setDraft((d) => ({ ...d, images: (d.images ?? []).filter((i) => i.id !== id) }));
    onSaved();
  };

  const makePrimary = async (id: string) => {
    if (!draft.id) return;
    await adminSetPrimaryImage(draft.id, id);
    setDraft((d) => ({
      ...d,
      images: (d.images ?? []).map((i) => ({ ...i, is_primary: i.id === id })),
    }));
    onSaved();
  };

  const saveVariant = async (variant: Partial<StoreProductVariant>) => {
    if (!draft.id) return;
    const saved = await adminSaveVariant(draft.id, variant);
    setDraft((d) => {
      const list = d.variants ?? [];
      const exists = list.some((v) => v.id === saved.id);
      return {
        ...d,
        variants: exists ? list.map((v) => (v.id === saved.id ? saved : v)) : [...list, saved],
      };
    });
    onSaved();
  };

  const removeVariant = async (id: string) => {
    await adminDeleteVariant(id);
    setDraft((d) => ({ ...d, variants: (d.variants ?? []).filter((v) => v.id !== id) }));
    onSaved();
  };

  return (
    <div className="fixed inset-0 z-[80] flex">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto flex h-full w-full max-w-3xl flex-col border-l border-border bg-card">
        <header className="flex items-start justify-between gap-4 border-b border-border p-6">
          <div>
            <h2 className="text-lg font-light text-foreground">
              {draft.id ? "Edit product" : "New product"}
            </h2>
            <p className="mt-1 text-xs font-light text-muted-foreground">
              {draft.id ? `/store/p/${draft.slug}` : "Fill in the basics, save, then add images and options."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <nav className="flex gap-1 overflow-x-auto border-b border-border px-6">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                "-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm font-light transition-colors",
                tab === t.key
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="flex-1 overflow-y-auto p-6">
          {tab === "basics" && (
            <div className="space-y-5">
              <TextField
                label="Product name"
                required
                value={draft.name ?? ""}
                onChange={(v) =>
                  setDraft((d) => ({
                    ...d,
                    name: v,
                    slug: d.id ? d.slug : slugify(v),
                  }))
                }
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="URL slug"
                  value={draft.slug ?? ""}
                  onChange={(v) => set("slug", slugify(v))}
                  hint="Appears as /store/p/your-slug"
                />
                <TextField label="SKU" value={draft.sku ?? ""} onChange={(v) => set("sku", v)} />
              </div>
              <TextField
                label="Subtitle"
                value={draft.subtitle ?? ""}
                onChange={(v) => set("subtitle", v)}
                hint="One line under the name, shown on cards"
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField label="Brand" value={draft.brand ?? ""} onChange={(v) => set("brand", v)} />
                <SelectField
                  label="Category"
                  value={draft.category_id ?? ""}
                  options={categoryOptions}
                  onChange={(v) => set("category_id", v || null)}
                />
              </div>
              <TextArea
                label="Short description"
                rows={3}
                value={draft.short_description ?? ""}
                onChange={(v) => set("short_description", v)}
                hint="Shown in the buy box and on listing cards"
              />
              <TextArea
                label="Full description"
                rows={8}
                value={draft.description ?? ""}
                onChange={(v) => set("description", v)}
                hint="Leave a blank line between paragraphs"
              />
              <div className="grid gap-3 sm:grid-cols-3">
                <Toggle
                  label="Live in the store"
                  checked={draft.is_active ?? true}
                  onChange={(v) => set("is_active", v)}
                />
                <Toggle
                  label="Featured"
                  checked={draft.is_featured ?? false}
                  onChange={(v) => set("is_featured", v)}
                  hint="Appears on the storefront"
                />
                <Toggle
                  label="New in"
                  checked={draft.is_new ?? false}
                  onChange={(v) => set("is_new", v)}
                />
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <TextField
                  label="Badge"
                  value={draft.badge ?? ""}
                  onChange={(v) => set("badge", v)}
                  hint="e.g. Best seller, Save £149"
                />
                <NumberField
                  label="Display order"
                  value={draft.display_order ?? 0}
                  onChange={(v) => set("display_order", v)}
                  hint="Lower numbers come first"
                />
              </div>
            </div>
          )}

          {tab === "pricing" && (
            <div className="space-y-6">
              <div className="grid gap-5 sm:grid-cols-3">
                <MoneyInput
                  label="Price (inc VAT)"
                  pence={draft.price_pence ?? 0}
                  onChange={(v) => set("price_pence", v ?? 0)}
                />
                <MoneyInput
                  label="Was price"
                  pence={draft.compare_at_price_pence}
                  allowEmpty
                  onChange={(v) => set("compare_at_price_pence", v)}
                  hint="Shows a strike-through and % off"
                />
                <MoneyInput
                  label="Cost to us"
                  pence={draft.cost_pence}
                  allowEmpty
                  onChange={(v) => set("cost_pence", v)}
                  hint="Used for margin and stock value"
                />
              </div>

              <div className="r-card border border-border p-5">
                <h3 className="mb-4 text-sm font-light text-foreground">Monitoring subscription</h3>
                <Toggle
                  label="Requires a subscription"
                  checked={draft.subscription_required ?? false}
                  onChange={(v) => set("subscription_required", v)}
                />
                {draft.subscription_required && (
                  <div className="mt-4 grid gap-5 sm:grid-cols-2">
                    <MoneyInput
                      label="Subscription price"
                      pence={draft.subscription_price_pence}
                      allowEmpty
                      onChange={(v) => set("subscription_price_pence", v)}
                    />
                    <SelectField
                      label="Billed"
                      value={draft.subscription_interval ?? "year"}
                      options={[
                        { value: "year", label: "Yearly" },
                        { value: "month", label: "Monthly" },
                      ]}
                      onChange={(v) => set("subscription_interval", v as "year" | "month")}
                    />
                  </div>
                )}
              </div>

              <div className="r-card border border-border p-5">
                <h3 className="mb-4 text-sm font-light text-foreground">Installation</h3>
                <Toggle
                  label="Must be fitted by an engineer"
                  checked={draft.installation_required ?? false}
                  onChange={(v) => set("installation_required", v)}
                  hint="Checkout then defaults to mobile fitting"
                />
                {draft.installation_required && (
                  <MoneyInput
                    label="Fitting charge"
                    className="mt-4 max-w-xs"
                    pence={draft.installation_price_pence ?? 0}
                    allowEmpty
                    onChange={(v) => set("installation_price_pence", v)}
                    hint="Set £0 to show “fitting included”"
                  />
                )}
              </div>
            </div>
          )}

          {tab === "inventory" && (
            <div className="space-y-5">
              <Toggle
                label="Track stock for this product"
                checked={draft.track_inventory ?? true}
                onChange={(v) => set("track_inventory", v)}
                hint="Turn off for services and subscriptions"
              />
              {draft.track_inventory && (
                <>
                  <div className="grid gap-5 sm:grid-cols-3">
                    <NumberField
                      label="Stock on hand"
                      value={draft.stock_quantity ?? 0}
                      onChange={(v) => set("stock_quantity", v)}
                      hint={draft.id ? "Use Inventory for audited changes" : undefined}
                    />
                    <NumberField
                      label="Low stock warning at"
                      value={draft.low_stock_threshold ?? 5}
                      onChange={(v) => set("low_stock_threshold", v)}
                    />
                    <NumberField
                      label="Weight (grams)"
                      value={draft.weight_grams ?? 0}
                      onChange={(v) => set("weight_grams", v)}
                    />
                  </div>
                  <Toggle
                    label="Allow orders when out of stock"
                    checked={draft.allow_backorder ?? false}
                    onChange={(v) => set("allow_backorder", v)}
                  />
                </>
              )}
            </div>
          )}

          {tab === "media" && (
            <div>
              {!draft.id ? (
                <p className="r-card border border-border bg-background p-5 text-sm font-light text-muted-foreground">
                  Save the product first, then come back to upload images.
                </p>
              ) : (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => upload(e.target.files)}
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={isUploading}
                    className="flex w-full flex-col items-center justify-center gap-3 r-card border border-dashed border-border py-12 text-sm font-light text-muted-foreground transition-colors hover:border-accent hover:text-foreground"
                  >
                    {isUploading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-accent" />
                    ) : (
                      <ImagePlus className="h-5 w-5 text-accent" />
                    )}
                    {isUploading ? "Uploading…" : "Click to upload product images"}
                    <span className="text-xs text-muted-foreground/70">
                      JPG, PNG or WebP · the first image becomes the main one
                    </span>
                  </button>

                  {(draft.images ?? []).length > 0 && (
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      {(draft.images ?? []).map((img) => (
                        <div
                          key={img.id}
                          className="group relative overflow-hidden r-card border border-border"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={img.url} alt={img.alt ?? ""} className="aspect-square w-full object-cover" />
                          {img.is_primary && (
                            <span className="absolute left-2 top-2 rounded-full bg-accent px-2 py-0.5 text-[10px] text-accent-foreground">
                              Main
                            </span>
                          )}
                          <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-background/90 p-2 opacity-0 transition-opacity group-hover:opacity-100">
                            <button
                              type="button"
                              onClick={() => makePrimary(img.id)}
                              className="flex items-center gap-1 text-[11px] font-light text-muted-foreground hover:text-accent"
                            >
                              <Star className="h-3 w-3" /> Main
                            </button>
                            <button
                              type="button"
                              onClick={() => removeImage(img.id)}
                              className="flex items-center gap-1 text-[11px] font-light text-muted-foreground hover:text-av-bad"
                            >
                              <Trash2 className="h-3 w-3" /> Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === "variants" && (
            <VariantEditor
              productId={draft.id}
              variants={draft.variants ?? []}
              basePrice={draft.price_pence ?? 0}
              onSave={saveVariant}
              onDelete={removeVariant}
            />
          )}

          {tab === "details" && (
            <div className="space-y-5">
              <LinesField
                label="Key features"
                values={draft.features ?? []}
                onChange={(v) => set("features", v)}
                rows={6}
              />
              <LinesField
                label="What's in the box"
                values={draft.in_the_box ?? []}
                onChange={(v) => set("in_the_box", v)}
              />
              <SpecEditor specs={draft.specs ?? []} onChange={(v) => set("specs", v)} />
              <div className="grid gap-5 sm:grid-cols-2">
                <SelectField
                  label="Thatcham category"
                  value={draft.thatcham_category ?? ""}
                  options={[
                    { value: "", label: "Not certified" },
                    { value: "S5", label: "S5" },
                    { value: "S7", label: "S7" },
                  ]}
                  onChange={(v) => set("thatcham_category", v || null)}
                />
                <SelectField
                  label="How it is fitted"
                  value={draft.fitting_type ?? ""}
                  options={[
                    { value: "", label: "Not applicable" },
                    { value: "professional", label: "Fitted by Travio" },
                    { value: "self-fit", label: "Self-fit" },
                    { value: "plug-and-play", label: "Plug & play" },
                  ]}
                  onChange={(v) => set("fitting_type", (v || null) as StoreProduct["fitting_type"])}
                />
              </div>
              <ListField
                label="Vehicle types"
                values={draft.vehicle_types ?? []}
                onChange={(v) => set("vehicle_types", v)}
                hint="Used by the vehicle filter, e.g. Supercars, Vans, Motorcycles"
              />
              <ListField
                label="Connectivity"
                values={draft.connectivity ?? []}
                onChange={(v) => set("connectivity", v)}
                hint="e.g. 4G LTE, GPS, Wi-Fi"
              />
              <ListField
                label="Search tags"
                values={draft.tags ?? []}
                onChange={(v) => set("tags", v)}
                hint="Words shoppers might type that are not in the name"
              />
            </div>
          )}

          {tab === "seo" && (
            <div className="space-y-5">
              <TextField
                label="Page title"
                value={draft.seo_title ?? ""}
                onChange={(v) => set("seo_title", v)}
                hint="Leave blank to use the product name"
              />
              <TextArea
                label="Meta description"
                rows={3}
                value={draft.seo_description ?? ""}
                onChange={(v) => set("seo_description", v)}
                hint="Around 155 characters. Blank falls back to the short description."
              />
              <p className="r-card border border-border bg-background p-4 text-xs font-light leading-relaxed text-muted-foreground">
                Product pages publish Product schema with price, availability and rating, and are
                added to the sitemap automatically once live.
              </p>
            </div>
          )}
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-border p-6">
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
            className="inline-flex items-center gap-2 r-control bg-accent px-6 py-2.5 text-sm font-light text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {draft.id ? "Save changes" : "Create product"}
          </button>
        </footer>
      </div>
    </div>
  );
}

function SpecEditor({
  specs,
  onChange,
}: {
  specs: SpecRow[];
  onChange: (specs: SpecRow[]) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-light text-muted-foreground">
        Specification table
      </label>
      <div className="space-y-2">
        {specs.map((row, i) => (
          <div key={i} className="flex gap-2">
            <input
              value={row.label}
              placeholder="Label"
              onChange={(e) =>
                onChange(specs.map((r, j) => (i === j ? { ...r, label: e.target.value } : r)))
              }
              className="h-10 w-1/3 r-control border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
            />
            <input
              value={row.value}
              placeholder="Value"
              onChange={(e) =>
                onChange(specs.map((r, j) => (i === j ? { ...r, value: e.target.value } : r)))
              }
              className="h-10 flex-1 r-control border border-border bg-background px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
            />
            <button
              type="button"
              aria-label="Remove row"
              onClick={() => onChange(specs.filter((_, j) => j !== i))}
              className="px-2 text-muted-foreground hover:text-av-bad"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...specs, { label: "", value: "" }])}
        className="mt-3 inline-flex items-center gap-1.5 text-sm font-light text-accent hover:underline"
      >
        <Plus className="h-3.5 w-3.5" /> Add a row
      </button>
    </div>
  );
}

function VariantEditor({
  productId,
  variants,
  basePrice,
  onSave,
  onDelete,
}: {
  productId?: string;
  variants: StoreProductVariant[];
  basePrice: number;
  onSave: (variant: Partial<StoreProductVariant>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [draft, setDraft] = useState<Partial<StoreProductVariant>>({
    name: "",
    price_pence: basePrice,
    stock_quantity: 0,
    track_inventory: true,
  });
  const [isBusy, setIsBusy] = useState(false);

  if (!productId) {
    return (
      <p className="r-card border border-border bg-background p-5 text-sm font-light text-muted-foreground">
        Save the product first, then add its options (for example 1-year, 3-year and 5-year
        monitoring terms).
      </p>
    );
  }

  const add = async () => {
    if (!draft.name?.trim()) return;
    setIsBusy(true);
    await onSave({ ...draft, display_order: variants.length + 1 });
    setDraft({ name: "", price_pence: basePrice, stock_quantity: 0, track_inventory: true });
    setIsBusy(false);
  };

  return (
    <div className="space-y-6">
      <p className="text-sm font-light leading-relaxed text-muted-foreground">
        Options replace the single price on the product page. Each option carries its own price and
        stock, and the cheapest one is the “from” price shown on listing cards.
      </p>

      {variants.length > 0 && (
        <ul className="space-y-2">
          {variants.map((v) => (
            <li
              key={v.id}
              className="flex flex-wrap items-center gap-3 r-card border border-border bg-background p-4"
            >
              <input
                value={v.name}
                onChange={(e) => onSave({ ...v, name: e.target.value })}
                className="h-9 min-w-40 flex-1 r-control border border-border bg-card px-3 text-sm font-light text-foreground focus:border-accent focus:outline-none"
              />
              <MoneyInput
                label=""
                pence={v.price_pence}
                onChange={(pence) => onSave({ ...v, price_pence: pence ?? 0 })}
                className="w-32"
              />
              <NumberField
                label=""
                value={v.stock_quantity}
                onChange={(n) => onSave({ ...v, stock_quantity: n })}
                className="w-24"
              />
              <button
                type="button"
                aria-label="Delete option"
                onClick={() => onDelete(v.id)}
                className="text-muted-foreground hover:text-av-bad"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="r-card border border-border p-5">
        <h3 className="mb-4 text-sm font-light text-foreground">Add an option</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField
            label="Option name"
            value={draft.name ?? ""}
            onChange={(v) => setDraft((d) => ({ ...d, name: v }))}
            placeholder="3 years monitoring"
          />
          <MoneyInput
            label="Price"
            pence={draft.price_pence ?? 0}
            onChange={(v) => setDraft((d) => ({ ...d, price_pence: v ?? 0 }))}
          />
          <NumberField
            label="Stock"
            value={draft.stock_quantity ?? 0}
            onChange={(v) => setDraft((d) => ({ ...d, stock_quantity: v }))}
          />
        </div>
        <button
          type="button"
          onClick={add}
          disabled={isBusy || !draft.name?.trim()}
          className="mt-4 inline-flex items-center gap-1.5 r-control border border-border px-4 py-2 text-sm font-light text-foreground hover:border-accent hover:text-accent disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5" /> Add option
        </button>
      </div>
    </div>
  );
}
