"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  CreditCard,
  Landmark,
  Lock,
  Tag,
  Truck,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "./CartProvider";
import { useCatalog } from "./CatalogProvider";
import { formatPrice } from "@/lib/store/format";
import { placeOrder, validateDiscount } from "@/lib/store/queries";
import type { Address, FulfilmentMethod, VehicleDetails } from "@/lib/store/types";
import { EmptyState } from "./ui";

type ShippingOption = "standard" | "express";

const FULFILMENT: {
  value: FulfilmentMethod;
  title: string;
  body: string;
  icon: typeof Truck;
}[] = [
  {
    value: "mobile_fitting",
    title: "Fitted at my address",
    body: "A Thatcham-trained engineer comes to you, usually within 48 hours. No delivery charge.",
    icon: Wrench,
  },
  {
    value: "delivery",
    title: "Deliver to me",
    body: "Next working day on orders placed before 2pm. Free over £150.",
    icon: Truck,
  },
];

export function CheckoutView() {
  const router = useRouter();
  const { lines, subtotalPence, subscriptionTotals, clear, requiresFitting } = useCart();
  const { settings } = useCatalog();

  const [customer, setCustomer] = useState({ name: "", email: "", phone: "" });
  const [address, setAddress] = useState<Address>({ country: "United Kingdom" });
  const [billingSame, setBillingSame] = useState(true);
  const [billing, setBilling] = useState<Address>({ country: "United Kingdom" });
  const [vehicle, setVehicle] = useState<VehicleDetails>({});
  const [fulfilment, setFulfilment] = useState<FulfilmentMethod>(
    requiresFitting ? "mobile_fitting" : "delivery"
  );
  const [shippingOption, setShippingOption] = useState<ShippingOption>("standard");
  const [paymentMethod, setPaymentMethod] = useState<"card_on_fitting" | "bank_transfer">(
    "card_on_fitting"
  );
  const [fittingPreference, setFittingPreference] = useState("");
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<{ code: string; amount: number; freeShipping: boolean } | null>(
    null
  );
  const [codeError, setCodeError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isDelivery = fulfilment === "delivery";
  const shipping = !isDelivery
    ? 0
    : applied?.freeShipping || subtotalPence >= settings.free_shipping_threshold_pence
      ? 0
      : shippingOption === "express"
        ? settings.express_shipping_pence
        : settings.standard_shipping_pence;
  const discount = applied?.amount ?? 0;
  const total = Math.max(subtotalPence - discount, 0) + shipping;
  const vat = Math.round((total * settings.vat_rate) / (1 + settings.vat_rate));

  if (lines.length === 0) {
    return (
      <div className="container-premium py-20">
        <h1 className="mb-10 text-3xl font-extralight text-[#F5F5F5] md:text-4xl">Checkout</h1>
        <EmptyState
          title="There is nothing to check out"
          description="Add a tracker, camera or plan to your basket and we will take it from there."
          action={
            <Link
              href="/store"
              className="inline-flex rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-light text-[#0B0F19] hover:bg-[#FF8533]"
            >
              Back to the store
            </Link>
          }
        />
      </div>
    );
  }

  const applyCode = async () => {
    if (!code.trim()) return;
    setCodeError(null);
    const result = await validateDiscount(code.trim(), subtotalPence);
    if (!result.valid) {
      setApplied(null);
      setCodeError(result.reason ?? "That code is not recognised.");
      return;
    }
    setApplied({
      code: result.code ?? code.trim().toUpperCase(),
      amount: result.discount_pence ?? 0,
      freeShipping: result.kind === "free_shipping",
    });
  };

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!customer.name.trim()) next.name = "We need a name for the order.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email.trim()))
      next.email = "Enter a valid email address.";
    if (!customer.phone.trim()) next.phone = "We call before fitting, so a number is required.";
    if (!address.line1?.trim()) next.line1 = "Enter the first line of the address.";
    if (!address.city?.trim()) next.city = "Enter a town or city.";
    if (!address.postcode?.trim()) next.postcode = "Enter a postcode.";
    if (!billingSame && !billing.postcode?.trim())
      next.billingPostcode = "Enter the billing postcode.";
    if (fulfilment === "mobile_fitting" && !vehicle.registration?.trim())
      next.registration = "We need the registration to prepare the install.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    setSubmitError(null);
    if (!validate()) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setIsSubmitting(true);

    const result = await placeOrder({
      customer: {
        name: customer.name.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
      },
      shipping_address: address,
      billing_address: billingSame ? address : billing,
      vehicle_details: vehicle,
      fulfilment_method: fulfilment,
      shipping_option: shippingOption,
      fitting_preference: fittingPreference || undefined,
      discount_code: applied?.code ?? null,
      customer_note: [note, `Payment preference: ${paymentMethod === "bank_transfer" ? "bank transfer" : "card when we call"}`]
        .filter(Boolean)
        .join(" — "),
      items: lines.map((l) => ({
        product_id: l.productId,
        variant_id: l.variantId,
        quantity: l.quantity,
      })),
    });

    setIsSubmitting(false);

    if (!result.ok || !result.order_number) {
      setSubmitError(result.error ?? "We could not place that order.");
      return;
    }

    // The confirmation page needs the email to look the order up, but an email
    // address does not belong in a URL — hand it over in sessionStorage instead.
    try {
      window.sessionStorage.setItem(
        "travio.store.last-order",
        JSON.stringify({ orderNumber: result.order_number, email: customer.email.trim() })
      );
    } catch {
      /* the confirmation page falls back to asking for the email */
    }

    clear();
    router.push(`/store/order/${result.order_number}?placed=1`);
  };

  return (
    <div className="container-premium py-14 md:py-20">
      <h1 className="text-3xl font-extralight text-[#F5F5F5] md:text-4xl">Checkout</h1>
      <p className="mt-2 flex items-center gap-2 text-sm font-light text-[#777E8E]">
        <Lock className="h-3.5 w-3.5 text-[#FF6B1A]" />
        Your details are sent over an encrypted connection. We never store card numbers.
      </p>

      {submitError && (
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-[#FF6B6B]/40 bg-[#FF6B6B]/10 px-5 py-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF6B6B]" />
          <p className="text-sm font-light text-[#FFC9C9]">{submitError}</p>
        </div>
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {/* 1. Contact */}
          <Section step={1} title="Your details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Full name"
                value={customer.name}
                error={errors.name}
                onChange={(v) => setCustomer({ ...customer, name: v })}
                autoComplete="name"
              />
              <Field
                label="Email"
                type="email"
                value={customer.email}
                error={errors.email}
                onChange={(v) => setCustomer({ ...customer, email: v })}
                autoComplete="email"
              />
              <Field
                label="Phone"
                type="tel"
                value={customer.phone}
                error={errors.phone}
                onChange={(v) => setCustomer({ ...customer, phone: v })}
                autoComplete="tel"
                hint="We call to book your fitting slot."
              />
            </div>
          </Section>

          {/* 2. Fulfilment */}
          <Section step={2} title="Fitting or delivery">
            <div className="grid gap-3 sm:grid-cols-2">
              {FULFILMENT.map(({ value, title, body, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFulfilment(value)}
                  className={cn(
                    "flex flex-col rounded-2xl border p-5 text-left transition-colors",
                    fulfilment === value
                      ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                      : "border-[#262D3D] hover:border-[#3A4253]"
                  )}
                >
                  <Icon className="h-4 w-4 text-[#FF6B1A]" />
                  <span className="mt-3 text-sm font-light text-[#F5F5F5]">{title}</span>
                  <span className="mt-1.5 text-xs font-light leading-relaxed text-[#999999]">{body}</span>
                </button>
              ))}
            </div>

            {requiresFitting && fulfilment === "delivery" && (
              <p className="mt-4 flex items-start gap-2 rounded-xl border border-[#FFB020]/40 bg-[#FFB020]/10 px-4 py-3 text-xs font-light leading-relaxed text-[#FFD79A]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Your basket includes hardware that must be fitted by a Thatcham-trained engineer for
                your insurer to accept it. Choose “Fitted at my address” unless you have your own
                installer.
              </p>
            )}

            {isDelivery && (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["standard", "Standard", "Next working day", settings.standard_shipping_pence],
                    ["express", "Express", "Pre-noon next working day", settings.express_shipping_pence],
                  ] as const
                ).map(([value, title, body, price]) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setShippingOption(value)}
                    className={cn(
                      "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors",
                      shippingOption === value
                        ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                        : "border-[#262D3D] hover:border-[#3A4253]"
                    )}
                  >
                    <span>
                      <span className="block text-sm font-light text-[#F5F5F5]">{title}</span>
                      <span className="block text-xs font-light text-[#777E8E]">{body}</span>
                    </span>
                    <span className="text-sm font-light text-[#C9CFDB]">
                      {subtotalPence >= settings.free_shipping_threshold_pence
                        ? "Free"
                        : formatPrice(price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </Section>

          {/* 3. Address */}
          <Section step={3} title={isDelivery ? "Delivery address" : "Where should we come?"}>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Address line 1"
                value={address.line1 ?? ""}
                error={errors.line1}
                onChange={(v) => setAddress({ ...address, line1: v })}
                autoComplete="address-line1"
                className="sm:col-span-2"
              />
              <Field
                label="Address line 2 (optional)"
                value={address.line2 ?? ""}
                onChange={(v) => setAddress({ ...address, line2: v })}
                autoComplete="address-line2"
                className="sm:col-span-2"
              />
              <Field
                label="Town or city"
                value={address.city ?? ""}
                error={errors.city}
                onChange={(v) => setAddress({ ...address, city: v })}
                autoComplete="address-level2"
              />
              <Field
                label="County (optional)"
                value={address.county ?? ""}
                onChange={(v) => setAddress({ ...address, county: v })}
              />
              <Field
                label="Postcode"
                value={address.postcode ?? ""}
                error={errors.postcode}
                onChange={(v) => setAddress({ ...address, postcode: v.toUpperCase() })}
                autoComplete="postal-code"
              />
              <Field
                label="Country"
                value={address.country ?? ""}
                onChange={(v) => setAddress({ ...address, country: v })}
                autoComplete="country-name"
              />
            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-light text-[#C9CFDB]">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
                className="h-4 w-4 accent-[#FF6B1A]"
              />
              Billing address is the same
            </label>

            {!billingSame && (
              <div className="mt-5 grid gap-4 border-t border-[#262D3D] pt-5 sm:grid-cols-2">
                <Field
                  label="Billing address line 1"
                  value={billing.line1 ?? ""}
                  onChange={(v) => setBilling({ ...billing, line1: v })}
                  className="sm:col-span-2"
                />
                <Field
                  label="Billing town or city"
                  value={billing.city ?? ""}
                  onChange={(v) => setBilling({ ...billing, city: v })}
                />
                <Field
                  label="Billing postcode"
                  value={billing.postcode ?? ""}
                  error={errors.billingPostcode}
                  onChange={(v) => setBilling({ ...billing, postcode: v.toUpperCase() })}
                />
              </div>
            )}
          </Section>

          {/* 4. Vehicle */}
          {fulfilment === "mobile_fitting" && (
            <Section step={4} title="The vehicle">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field
                  label="Registration"
                  value={vehicle.registration ?? ""}
                  error={errors.registration}
                  onChange={(v) => setVehicle({ ...vehicle, registration: v.toUpperCase() })}
                />
                <Field
                  label="Make"
                  value={vehicle.make ?? ""}
                  onChange={(v) => setVehicle({ ...vehicle, make: v })}
                />
                <Field
                  label="Model"
                  value={vehicle.model ?? ""}
                  onChange={(v) => setVehicle({ ...vehicle, model: v })}
                />
                <Field
                  label="Year"
                  value={vehicle.year ?? ""}
                  onChange={(v) => setVehicle({ ...vehicle, year: v })}
                />
              </div>
              <Field
                label="Preferred fitting days or times (optional)"
                value={fittingPreference}
                onChange={setFittingPreference}
                hint="For example: weekday mornings, or after 5pm."
                className="mt-4"
              />
            </Section>
          )}

          {/* 5. Payment */}
          <Section step={fulfilment === "mobile_fitting" ? 5 : 4} title="Payment">
            <p className="mb-4 text-sm font-light leading-relaxed text-[#999999]">
              Card payment is not taken on this page. Place the order and we will confirm stock and
              your fitting slot, then take payment by the method you choose here.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  [
                    "card_on_fitting",
                    "Card — we call you",
                    "We ring to confirm the slot and take payment by card on a recorded line.",
                    CreditCard,
                  ],
                  [
                    "bank_transfer",
                    "Bank transfer",
                    "We email an invoice with our account details. Fitting is booked once it clears.",
                    Landmark,
                  ],
                ] as const
              ).map(([value, title, body, Icon]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPaymentMethod(value)}
                  className={cn(
                    "flex flex-col rounded-2xl border p-5 text-left transition-colors",
                    paymentMethod === value
                      ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                      : "border-[#262D3D] hover:border-[#3A4253]"
                  )}
                >
                  <Icon className="h-4 w-4 text-[#FF6B1A]" />
                  <span className="mt-3 text-sm font-light text-[#F5F5F5]">{title}</span>
                  <span className="mt-1.5 text-xs font-light leading-relaxed text-[#999999]">{body}</span>
                </button>
              ))}
            </div>

            <label className="mt-6 block">
              <span className="mb-2 block text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]">
                Anything we should know? (optional)
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="w-full rounded-xl border border-[#262D3D] bg-[#0B0F19] px-4 py-3 text-sm font-light text-[#F5F5F5] placeholder:text-[#555C6B] focus:border-[#FF6B1A] focus:outline-none"
                placeholder="Gated driveway, parking restrictions, insurer requirements…"
              />
            </label>
          </Section>
        </div>

        {/* Summary */}
        <aside>
          <div className="lg:sticky lg:top-[180px]">
            <div className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6">
              <h2 className="text-sm font-light uppercase tracking-[0.18em] text-[#F5F5F5]">
                Order summary
              </h2>

              <ul className="mt-5 space-y-4 border-b border-[#262D3D] pb-5">
                {lines.map((l) => (
                  <li
                    key={`${l.productId}-${l.variantId ?? "base"}`}
                    className="flex items-start justify-between gap-4 text-sm font-light"
                  >
                    <span className="min-w-0">
                      <span className="block text-[#F5F5F5]">
                        {l.quantity} × {l.name}
                      </span>
                      {l.variantName && (
                        <span className="block text-xs text-[#777E8E]">{l.variantName}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-[#C9CFDB]">
                      {formatPrice(l.pricePence * l.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-3 text-sm font-light">
                <div className="flex justify-between">
                  <span className="text-[#999999]">Subtotal</span>
                  <span className="text-[#F5F5F5]">{formatPrice(subtotalPence)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[#999999]">Discount ({applied?.code})</span>
                    <span className="text-[#4ADE80]">−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-[#999999]">{isDelivery ? "Delivery" : "Fitting"}</span>
                  <span className={shipping === 0 ? "text-[#4ADE80]" : "text-[#F5F5F5]"}>
                    {shipping === 0 ? (isDelivery ? "Free" : "Included") : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between border-t border-[#262D3D] pt-5">
                <span className="text-sm font-light text-[#999999]">Total today</span>
                <span className="text-2xl font-extralight text-[#F5F5F5]">{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-xs font-light text-[#555C6B]">
                Includes {formatPrice(vat)} VAT
              </p>

              {(subscriptionTotals.yearly > 0 || subscriptionTotals.monthly > 0) && (
                <p className="mt-3 text-xs font-light text-[#777E8E]">
                  Monitoring starts after installation:{" "}
                  {subscriptionTotals.yearly > 0 && `${formatPrice(subscriptionTotals.yearly)} a year`}
                  {subscriptionTotals.yearly > 0 && subscriptionTotals.monthly > 0 && " and "}
                  {subscriptionTotals.monthly > 0 &&
                    `${formatPrice(subscriptionTotals.monthly)} a month`}
                  .
                </p>
              )}

              {/* Discount */}
              <div className="mt-6 border-t border-[#262D3D] pt-6">
                <label
                  htmlFor="checkout-code"
                  className="mb-2 flex items-center gap-2 text-[11px] font-light uppercase tracking-[0.18em] text-[#777E8E]"
                >
                  <Tag className="h-3 w-3" /> Discount code
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="h-11 min-w-0 flex-1 rounded-full border border-[#262D3D] bg-[#0B0F19] px-4 text-sm font-light uppercase text-[#F5F5F5] focus:border-[#FF6B1A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyCode}
                    className="shrink-0 rounded-full border border-[#262D3D] px-4 text-sm font-light text-[#F5F5F5] hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                  >
                    Apply
                  </button>
                </div>
                {codeError && <p className="mt-2 text-xs font-light text-[#FF6B6B]">{codeError}</p>}
                {applied && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-light text-[#4ADE80]">
                    <Check className="h-3 w-3" />
                    {applied.freeShipping ? "Free delivery applied" : `${applied.code} applied`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={submit}
                disabled={isSubmitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-4 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533] disabled:opacity-60"
              >
                {isSubmitting ? "Placing order…" : "Place order"}
              </button>
              <p className="mt-3 text-center text-xs font-light text-[#555C6B]">
                By placing this order you accept our{" "}
                <Link href="/terms" className="underline hover:text-[#999999]">
                  terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline hover:text-[#999999]">
                  privacy policy
                </Link>
                .
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function Section({
  step,
  title,
  children,
}: {
  step: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#262D3D] bg-[#111625] p-6 md:p-8">
      <h2 className="mb-6 flex items-center gap-3 text-lg font-light text-[#F5F5F5]">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#FF6B1A]/40 text-xs font-light text-[#FF6B1A]">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  hint,
  type = "text",
  autoComplete,
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  type?: string;
  autoComplete?: string;
  className?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-2 block text-[11px] font-light uppercase tracking-[0.14em] text-[#777E8E]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "h-12 w-full rounded-xl border bg-[#0B0F19] px-4 text-sm font-light text-[#F5F5F5] transition-colors focus:outline-none",
          error ? "border-[#FF6B6B]" : "border-[#262D3D] focus:border-[#FF6B1A]"
        )}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-light text-[#FF6B6B]">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs font-light text-[#555C6B]">{hint}</p>
      ) : null}
    </div>
  );
}
