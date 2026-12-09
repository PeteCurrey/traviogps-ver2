"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { StoreSettings } from "@/lib/store/types";
import { adminGetSettings, adminSaveSettings, StoreSchemaMissingError } from "@/lib/store/admin";
import { DEFAULT_SETTINGS } from "@/lib/store/queries";
import {
  MoneyInput,
  PageHeader,
  SchemaNotice,
  Spinner,
  TextArea,
  Toggle,
} from "@/components/admin/store/shared";

export default function AdminStoreSettingsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [schemaMissing, setSchemaMissing] = useState(false);

  useEffect(() => {
    adminGetSettings()
      .then(setSettings)
      .catch((e) => {
        if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      })
      .finally(() => setIsLoading(false));
  }, []);

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) =>
    setSettings((s) => ({ ...s, [key]: value }));

  const save = async () => {
    setIsSaving(true);
    try {
      await adminSaveSettings(settings);
      toast({
        title: "Store settings saved",
        description: "The storefront picks these up on the next page load.",
      });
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

  if (isLoading) return <Spinner label="Loading store settings…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Store settings" description="Delivery, VAT and the announcement bar." />
        <SchemaNotice />
      </>
    );

  return (
    <div className="max-w-2xl">
      <PageHeader
        title="Store settings"
        description="Delivery charges, VAT and the message across the top of the store. Prices everywhere are entered and shown including VAT."
      />

      <div className="space-y-6">
        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-5 text-sm font-light text-foreground">Delivery</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            <MoneyInput
              label="Standard delivery"
              pence={settings.standard_shipping_pence}
              onChange={(v) => set("standard_shipping_pence", v ?? 0)}
            />
            <MoneyInput
              label="Express delivery"
              pence={settings.express_shipping_pence}
              onChange={(v) => set("express_shipping_pence", v ?? 0)}
            />
            <MoneyInput
              label="Free delivery over"
              pence={settings.free_shipping_threshold_pence}
              onChange={(v) => set("free_shipping_threshold_pence", v ?? 0)}
            />
          </div>
          <p className="mt-4 text-xs font-light leading-relaxed text-muted-foreground">
            Orders fitted by an engineer never carry a delivery charge — the fitting visit replaces it.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-5 text-sm font-light text-foreground">VAT</h2>
          <label className="block max-w-xs">
            <span className="mb-1.5 block text-xs font-light text-muted-foreground">VAT rate</span>
            <div className="flex items-center rounded-md border border-border bg-background focus-within:border-accent">
              <input
                type="number"
                step="0.5"
                min="0"
                max="100"
                value={(settings.vat_rate * 100).toString()}
                onChange={(e) => set("vat_rate", Number(e.target.value) / 100)}
                className="h-10 w-full bg-transparent px-3 text-sm font-light text-foreground focus:outline-none"
              />
              <span className="pr-3 text-sm font-light text-muted-foreground">%</span>
            </div>
          </label>
          <p className="mt-4 text-xs font-light leading-relaxed text-muted-foreground">
            Product prices are VAT inclusive. This rate is used to show the VAT element on orders and
            invoices, not to add tax on top.
          </p>
        </section>

        <section className="rounded-xl border border-border bg-card p-6">
          <h2 className="mb-5 text-sm font-light text-foreground">Storefront</h2>
          <TextArea
            label="Announcement bar"
            rows={2}
            value={settings.announcement ?? ""}
            onChange={(v) => set("announcement", v)}
            hint="Shown across the top of every store page. Leave empty to hide it."
          />
          <div className="mt-5">
            <Toggle
              label="Checkout open"
              checked={settings.is_checkout_enabled}
              onChange={(v) => set("is_checkout_enabled", v)}
              hint="Turn off to stop taking orders while keeping the catalogue browsable."
            />
          </div>
        </section>

        <button
          type="button"
          onClick={save}
          disabled={isSaving}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-light text-accent-foreground hover:opacity-90 disabled:opacity-60"
        >
          {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Save settings
        </button>
      </div>
    </div>
  );
}
