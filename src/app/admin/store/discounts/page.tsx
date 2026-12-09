"use client";

import { useCallback, useEffect, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { StoreDiscountCode } from "@/lib/store/types";
import {
  adminDeleteDiscount,
  adminListDiscounts,
  adminSaveDiscount,
  StoreSchemaMissingError,
} from "@/lib/store/admin";
import { formatPrice } from "@/lib/store/format";
import {
  MoneyInput,
  NumberField,
  PageHeader,
  SchemaNotice,
  SelectField,
  Spinner,
  TextField,
  Toggle,
} from "@/components/admin/store/shared";

export default function AdminDiscountsPage() {
  const { toast } = useToast();
  const [codes, setCodes] = useState<StoreDiscountCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [schemaMissing, setSchemaMissing] = useState(false);
  const [editing, setEditing] = useState<Partial<StoreDiscountCode> | null>(null);

  const load = useCallback(async () => {
    try {
      setCodes(await adminListDiscounts());
      setSchemaMissing(false);
    } catch (e) {
      if (e instanceof StoreSchemaMissingError) setSchemaMissing(true);
      else
        toast({
          title: "Could not load discount codes",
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

  const describe = (c: StoreDiscountCode) => {
    if (c.kind === "percent") return `${c.value}% off`;
    if (c.kind === "fixed") return `${formatPrice(c.value)} off`;
    return "Free delivery";
  };

  const remove = async (c: StoreDiscountCode) => {
    if (!window.confirm(`Delete the code ${c.code}? Orders that already used it keep their discount.`))
      return;
    await adminDeleteDiscount(c.id);
    toast({ title: "Code deleted" });
    void load();
  };

  if (isLoading) return <Spinner label="Loading discount codes…" />;
  if (schemaMissing)
    return (
      <>
        <PageHeader title="Discount codes" description="Promotions for the storefront." />
        <SchemaNotice />
      </>
    );

  return (
    <div>
      <PageHeader
        title="Discount codes"
        description="Codes are validated on the server at checkout, so the amount cannot be tampered with in the browser."
        action={
          <button
            type="button"
            onClick={() => setEditing({ kind: "percent", value: 10, is_active: true })}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90"
          >
            <Plus className="h-4 w-4" /> New code
          </button>
        }
      />

      {codes.length === 0 ? (
        <div className="rounded-xl border border-border bg-card px-6 py-16 text-center">
          <p className="text-sm font-light text-foreground">No discount codes yet</p>
          <p className="mt-2 text-sm font-light text-muted-foreground">
            Create one and customers can enter it in the basket or at checkout.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border text-[11px] font-light uppercase tracking-[0.14em] text-muted-foreground">
                  <th className="px-5 py-3">Code</th>
                  <th className="px-5 py-3">Discount</th>
                  <th className="px-5 py-3">Minimum spend</th>
                  <th className="px-5 py-3">Used</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {codes.map((c) => (
                  <tr key={c.id} className="transition-colors hover:bg-secondary/50">
                    <td className="px-5 py-4">
                      <span className="block font-mono text-sm text-foreground">{c.code}</span>
                      {c.description && (
                        <span className="block text-xs font-light text-muted-foreground">
                          {c.description}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-foreground">{describe(c)}</td>
                    <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                      {c.min_subtotal_pence ? formatPrice(c.min_subtotal_pence) : "—"}
                    </td>
                    <td className="px-5 py-4 text-sm font-light text-muted-foreground">
                      {c.times_used}
                      {c.usage_limit ? ` / ${c.usage_limit}` : ""}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2.5 py-1 text-[11px] font-light",
                          c.is_active
                            ? "bg-[#4ADE80]/10 text-[#4ADE80]"
                            : "bg-secondary text-muted-foreground"
                        )}
                      >
                        {c.is_active ? "Active" : "Off"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(c)}
                          className="text-sm font-light text-muted-foreground hover:text-foreground"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          onClick={() => remove(c)}
                          className="rounded p-2 text-muted-foreground hover:text-[#FF6B6B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editing && (
        <DiscountEditor
          code={editing}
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

function DiscountEditor({
  code,
  onClose,
  onSaved,
}: {
  code: Partial<StoreDiscountCode>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Partial<StoreDiscountCode>>(code);
  const [isSaving, setIsSaving] = useState(false);

  const set = <K extends keyof StoreDiscountCode>(key: K, value: StoreDiscountCode[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const save = async () => {
    if (!draft.code?.trim()) {
      toast({ title: "A code is required", variant: "destructive" });
      return;
    }
    setIsSaving(true);
    try {
      await adminSaveDiscount(draft);
      toast({ title: draft.id ? "Code updated" : "Code created" });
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
      <div className="relative ml-auto flex h-full w-full max-w-lg flex-col border-l border-border bg-card">
        <header className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-lg font-light text-foreground">
            {draft.id ? "Edit code" : "New discount code"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-muted-foreground hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          <TextField
            label="Code"
            required
            value={draft.code ?? ""}
            onChange={(v) => set("code", v.toUpperCase().replace(/\s+/g, ""))}
            hint="Customers type this exactly, case does not matter"
          />
          <TextField
            label="Internal description"
            value={draft.description ?? ""}
            onChange={(v) => set("description", v)}
          />
          <SelectField
            label="Type"
            value={draft.kind ?? "percent"}
            options={[
              { value: "percent", label: "Percentage off the basket" },
              { value: "fixed", label: "Fixed amount off" },
              { value: "free_shipping", label: "Free delivery" },
            ]}
            onChange={(v) => set("kind", v as StoreDiscountCode["kind"])}
          />
          {draft.kind === "percent" && (
            <NumberField
              label="Percentage off"
              value={draft.value ?? 0}
              onChange={(v) => set("value", Math.min(Math.max(v, 0), 100))}
            />
          )}
          {draft.kind === "fixed" && (
            <MoneyInput
              label="Amount off"
              pence={draft.value ?? 0}
              onChange={(v) => set("value", v ?? 0)}
            />
          )}
          <MoneyInput
            label="Minimum basket value"
            pence={draft.min_subtotal_pence ?? 0}
            onChange={(v) => set("min_subtotal_pence", v ?? 0)}
            hint="Set £0 for no minimum"
          />
          <NumberField
            label="Usage limit"
            value={draft.usage_limit ?? 0}
            onChange={(v) => set("usage_limit", v > 0 ? v : null)}
            hint="0 means unlimited"
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField
              label="Starts"
              type="date"
              value={draft.starts_at?.slice(0, 10) ?? ""}
              onChange={(v) => set("starts_at", v ? new Date(v).toISOString() : null)}
            />
            <TextField
              label="Ends"
              type="date"
              value={draft.ends_at?.slice(0, 10) ?? ""}
              onChange={(v) => set("ends_at", v ? new Date(v).toISOString() : null)}
            />
          </div>
          <Toggle
            label="Active"
            checked={draft.is_active ?? true}
            onChange={(v) => set("is_active", v)}
          />
        </div>

        <footer className="flex items-center justify-between border-t border-border p-6">
          <button type="button" onClick={onClose} className="text-sm font-light text-muted-foreground hover:text-foreground">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            disabled={isSaving}
            className="rounded-full bg-accent px-6 py-2.5 text-sm font-light text-accent-foreground hover:opacity-90 disabled:opacity-60"
          >
            {draft.id ? "Save changes" : "Create code"}
          </button>
        </footer>
      </div>
    </div>
  );
}
