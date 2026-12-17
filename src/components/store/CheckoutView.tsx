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
  Package,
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
import { bookSlot, selfFitBlockedReason, WINDOW_LABELS } from "@/lib/store/fitting";
import { FittingSlotPicker, type SlotSelection } from "./FittingSlotPicker";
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
  const {
    lines,
    subtotalPence,
    subscriptionTotals,
    clear,
    requiresFitting,
    canSelfFitBasket,
    selfFitBlockedBy,
  } = useCart();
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
  const [slot, setSlot] = useState<SlotSelection | null>(null);
  // True when there is no live diary to book against: tables not migrated, or
  // an area with no capacity set. The written preference comes back for those.
  const [diaryUnavailable, setDiaryUnavailable] = useState(false);
  // Self-fit is only ever an option when every line allows it.
  const [selfFit, setSelfFit] = useState(false);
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
        <h1 className="mb-10 text-3xl font-extralight text-av-ivory md:text-4xl">Checkout</h1>
        <EmptyState
          title="There is nothing to check out"
          description="Add a tracker, camera or plan to your basket and we will take it from there."
          action={
            <Link
              href="/store"
              className="btn btn-primary"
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
    if (fulfilment === "mobile_fitting" && !selfFit && !diaryUnavailable && !slot)
      next.slot = "Choose an installation date and window.";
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

    // Hold the slot first. If the order were placed first and the slot had
    // gone, the customer would own an order with no visit against it; this way
    // the worst case is being asked to pick again before paying anything.
    let bookingId: string | null = null;
    if (slot && fulfilment === "mobile_fitting" && !selfFit) {
      const held = await bookSlot({
        areaId: slot.areaId,
        date: slot.date,
        window: slot.window,
        customerName: customer.name.trim(),
        phone: customer.phone.trim(),
        email: customer.email.trim(),
        address: address as Record<string, unknown>,
        postcode: address.postcode ?? "",
        vehicle: vehicle as Record<string, unknown>,
        products: lines.map((l) => `${l.quantity} x ${l.name}`).join(", "),
        notes: note || undefined,
      });

      if (!held.booked) {
        setIsSubmitting(false);
        setSubmitError(held.reason ?? "We could not hold that slot.");
        if (held.slotTaken) setSlot(null);
        return;
      }
      bookingId = held.bookingId ?? null;
    }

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
      fitting_preference: slot
        ? `${slot.date} ${slot.window} (${slot.areaName})${bookingId ? ` booking ${bookingId}` : ""}`
        : selfFit
          ? "Customer is fitting this themselves"
          : fittingPreference || undefined,
      discount_code: applied?.code ?? null,
      customer_note: [note, `Payment preference: ${paymentMethod === "bank_transfer" ? "bank transfer" : "card when we call"}`]
        .filter(Boolean)
        .join(" · "),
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
    // address does not belong in a URL, so it is handed over in sessionStorage.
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
      <h1 className="text-3xl font-extralight text-av-ivory md:text-4xl">Checkout</h1>
      <p className="mt-2 flex items-center gap-2 text-sm font-light text-av-graphite">
        <Lock className="h-3.5 w-3.5 text-av-accent" />
        Your details are sent over an encrypted connection. We never store card numbers.
      </p>

      {submitError && (
        <div className="mt-8 flex items-start gap-3 r-card border border-av-bad/40 bg-av-bad/10 px-5 py-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-av-bad" />
          <p className="text-sm font-light text-av-bad">{submitError}</p>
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
                  onClick={() => {
                    setFulfilment(value);
                    setSelfFit(false);
                  }}
                  className={cn(
                    "flex flex-col r-card border p-5 text-left transition-colors",
                    fulfilment === value && !selfFit
                      ? "border-av-accent bg-av-accent/10"
                      : "border-av-line hover:border-av-line-strong"
                  )}
                >
                  <Icon className="h-4 w-4 text-av-accent" />
                  <span className="mt-3 text-sm font-light text-av-ivory">{title}</span>
                  <span className="mt-1.5 text-xs font-light leading-relaxed text-av-mist">{body}</span>
                </button>
              ))}

              {/*
                Self-fit is offered only when every line allows it. The rule is
                in canSelfFit: an insurance-approved tracker is never
                self-fittable, because an insurer wants a certificate from a
                recognised engineer and a self-fitted one is worthless at the
                moment of a claim.
              */}
              {canSelfFitBasket && (
                <button
                  type="button"
                  onClick={() => {
                    setSelfFit(true);
                    setFulfilment("delivery");
                    setSlot(null);
                  }}
                  className={cn(
                    "flex flex-col r-card border p-5 text-left transition-colors",
                    selfFit
                      ? "border-av-accent bg-av-accent/10"
                      : "border-av-line hover:border-av-line-strong"
                  )}
                >
                  <Package className="h-4 w-4 text-av-accent" />
                  <span className="mt-3 text-sm font-light text-av-ivory">
                    I'll fit it myself
                  </span>
                  <span className="mt-1.5 text-xs font-light leading-relaxed text-av-mist">
                    Posted to you with instructions. No engineer, no fitting charge, and
                    nothing to book.
                  </span>
                </button>
              )}
            </div>

            {!canSelfFitBasket && selfFitBlockedBy && (
              <p className="mt-4 r-card border border-av-line bg-av-panel px-4 py-3 text-xs font-light leading-relaxed text-av-mist">
                <strong className="font-normal text-av-ivory">
                  {selfFitBlockedBy.name} has to be fitted by us.
                </strong>{" "}
                {selfFitBlockedReason({
                  thatcham_category: selfFitBlockedBy.thatchamCategory ?? null,
                  fitting_type: selfFitBlockedBy.fittingType ?? null,
                })}
              </p>
            )}

            {requiresFitting && fulfilment === "delivery" && !selfFit && (
              <p className="mt-4 flex items-start gap-2 r-card border border-av-warn/40 bg-av-warn/10 px-4 py-3 text-xs font-light leading-relaxed text-av-warn">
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
                      "flex items-center justify-between r-card border px-4 py-3 text-left transition-colors",
                      shippingOption === value
                        ? "border-av-accent bg-av-accent/10"
                        : "border-av-line hover:border-av-line-strong"
                    )}
                  >
                    <span>
                      <span className="block text-sm font-light text-av-ivory">{title}</span>
                      <span className="block text-xs font-light text-av-graphite">{body}</span>
                    </span>
                    <span className="text-sm font-light text-av-mist">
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

            <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-light text-av-mist">
              <input
                type="checkbox"
                checked={billingSame}
                onChange={(e) => setBillingSame(e.target.checked)}
                className="h-4 w-4 accent-av-accent"
              />
              Billing address is the same
            </label>

            {!billingSame && (
              <div className="mt-5 grid gap-4 border-t border-av-line pt-5 sm:grid-cols-2">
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
            </Section>
          )}

          {/* Installation date. Only when an engineer is actually coming. */}
          {fulfilment === "mobile_fitting" && !selfFit && (
            <Section step={5} title="When shall we come?">
              <FittingSlotPicker
                postcode={address.postcode ?? ""}
                value={slot}
                onChange={setSlot}
                onUnavailable={setDiaryUnavailable}
              />
              {errors.slot && (
                <p className="mt-3 text-sm text-destructive">{errors.slot}</p>
              )}
              {diaryUnavailable && (
                <Field
                  label="Preferred fitting days or times"
                  value={fittingPreference}
                  onChange={setFittingPreference}
                  hint="For example: weekday mornings, or after 5pm."
                  className="mt-4"
                />
              )}
            </Section>
          )}

          {/* 5. Payment */}
          <Section step={fulfilment === "mobile_fitting" ? 5 : 4} title="Payment">
            <p className="mb-4 text-sm font-light leading-relaxed text-av-mist">
              Card payment is not taken on this page. Place the order and we will confirm stock and
              your fitting slot, then take payment by the method you choose here.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  [
                    "card_on_fitting",
                    "Card, we call you",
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
                    "flex flex-col r-card border p-5 text-left transition-colors",
                    paymentMethod === value
                      ? "border-av-accent bg-av-accent/10"
                      : "border-av-line hover:border-av-line-strong"
                  )}
                >
                  <Icon className="h-4 w-4 text-av-accent" />
                  <span className="mt-3 text-sm font-light text-av-ivory">{title}</span>
                  <span className="mt-1.5 text-xs font-light leading-relaxed text-av-mist">{body}</span>
                </button>
              ))}
            </div>

            <label className="mt-6 block">
              <span className="mb-2 block t-label text-av-graphite">
                Anything we should know? (optional)
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="field"
                placeholder="Gated driveway, parking restrictions, insurer requirements…"
              />
            </label>
          </Section>
        </div>

        {/* Summary */}
        <aside>
          <div className="lg:sticky lg:top-[180px]">
            <div className="r-card border border-av-line bg-av-panel p-6">
              <h2 className="t-label-lg text-av-ivory">
                Order summary
              </h2>

              <ul className="mt-5 space-y-4 border-b border-av-line pb-5">
                {lines.map((l) => (
                  <li
                    key={`${l.productId}-${l.variantId ?? "base"}`}
                    className="flex items-start justify-between gap-4 text-sm font-light"
                  >
                    <span className="min-w-0">
                      <span className="block text-av-ivory">
                        {l.quantity} × {l.name}
                      </span>
                      {l.variantName && (
                        <span className="block text-xs text-av-graphite">{l.variantName}</span>
                      )}
                    </span>
                    <span className="shrink-0 text-av-mist">
                      {formatPrice(l.pricePence * l.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-3 text-sm font-light">
                <div className="flex justify-between">
                  <span className="text-av-mist">Subtotal</span>
                  <span className="text-av-ivory">{formatPrice(subtotalPence)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <span className="text-av-mist">Discount ({applied?.code})</span>
                    <span className="text-av-ok">−{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-av-mist">{isDelivery ? "Delivery" : "Fitting"}</span>
                  <span className={shipping === 0 ? "text-av-ok" : "text-av-ivory"}>
                    {shipping === 0 ? (isDelivery ? "Free" : "Included") : formatPrice(shipping)}
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-baseline justify-between border-t border-av-line pt-5">
                <span className="text-sm font-light text-av-mist">Total today</span>
                <span className="text-2xl font-extralight text-av-ivory">{formatPrice(total)}</span>
              </div>
              <p className="mt-1 text-xs font-light text-av-graphite">
                Includes {formatPrice(vat)} VAT
              </p>

              {(subscriptionTotals.yearly > 0 || subscriptionTotals.monthly > 0) && (
                <p className="mt-3 text-xs font-light text-av-graphite">
                  Monitoring starts after installation:{" "}
                  {subscriptionTotals.yearly > 0 && `${formatPrice(subscriptionTotals.yearly)} a year`}
                  {subscriptionTotals.yearly > 0 && subscriptionTotals.monthly > 0 && " and "}
                  {subscriptionTotals.monthly > 0 &&
                    `${formatPrice(subscriptionTotals.monthly)} a month`}
                  .
                </p>
              )}

              {/* Discount */}
              <div className="mt-6 border-t border-av-line pt-6">
                <label
                  htmlFor="checkout-code"
                  className="mb-2 flex items-center gap-2 t-label text-av-graphite"
                >
                  <Tag className="h-3 w-3" /> Discount code
                </label>
                <div className="flex gap-2">
                  <input
                    id="checkout-code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    className="field min-w-0 flex-1 uppercase"
                  />
                  <button
                    type="button"
                    onClick={applyCode}
                    className="btn btn-secondary shrink-0"
                  >
                    Apply
                  </button>
                </div>
                {codeError && <p className="mt-2 text-xs font-light text-av-bad">{codeError}</p>}
                {applied && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-light text-av-ok">
                    <Check className="h-3 w-3" />
                    {applied.freeShipping ? "Free delivery applied" : `${applied.code} applied`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={submit}
                disabled={isSubmitting}
                className="btn btn-primary w-full mt-6 disabled:opacity-60"
              >
                {isSubmitting ? "Placing order…" : "Place order"}
              </button>
              <p className="mt-3 text-center text-xs font-light text-av-graphite">
                By placing this order you accept our{" "}
                <Link href="/terms" className="underline hover:text-av-mist">
                  terms
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="underline hover:text-av-mist">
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
    <section className="r-card border border-av-line bg-av-panel p-6 md:p-8">
      <h2 className="mb-6 flex items-center gap-3 text-lg font-light text-av-ivory">
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-av-accent/40 text-xs font-light text-av-accent">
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
        className="mb-2 block t-label text-av-graphite"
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
          "field",
          error && "field-invalid"
        )}
      />
      {error ? (
        <p className="mt-1.5 text-xs font-light text-av-bad">{error}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs font-light text-av-graphite">{hint}</p>
      ) : null}
    </div>
  );
}
