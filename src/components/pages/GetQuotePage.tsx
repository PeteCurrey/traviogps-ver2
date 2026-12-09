"use client";

import { useState, useRef } from "react";
import { Check, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { gsap } from "gsap";
import { supabase } from "@/integrations/supabase/client";

const FLEET_SIZES = ["1 to 5", "6 to 20", "21 to 50", "51 to 200", "200+"];
const INDUSTRIES = [
  "Construction",
  "Logistics & Distribution",
  "Delivery & Courier",
  "Field Service",
  "Other",
];
const VEHICLE_TYPES = ["Vans", "HGVs", "Cars", "Plant & equipment", "Trailers"];
const PRODUCTS = [
  "Vehicle tracking",
  "Connected dash cams",
  "Driver checks",
  "Job management",
];
const PROVIDER = ["No tracking yet", "Switching provider", "Not sure"];
const CONTACT_TIMES = ["Morning", "Afternoon", "Any time"];

function toggle(list: string[], v: string) {
  return list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
}

function Choice({
  label, selected, onClick,
}: { label: string; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`rounded-xl border px-4 py-3 text-sm transition-colors duration-200 ${
        selected
          ? "border-av-accent bg-av-accent/10 text-av-ivory"
          : "border-[#262D3D] bg-[#0B0F19] text-[#999999] hover:border-[#3A4252]"
      }`}
    >
      {label}
    </button>
  );
}

function Field({
  label, children,
}: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs uppercase tracking-widest text-[#999999]">
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-[#262D3D] bg-[#0B0F19] px-4 py-3 text-av-ivory placeholder:text-[#555555] focus:border-av-accent focus:outline-none transition-colors duration-200";

export function GetQuotePage() {
  const [step, setStep] = useState(1);
  const containerRef = useRef<HTMLDivElement>(null);

  const [fleetSize, setFleetSize] = useState("");
  const [industry, setIndustry] = useState("");
  const [vehicleTypes, setVehicleTypes] = useState<string[]>([]);

  const [products, setProducts] = useState<string[]>([]);
  const [provider, setProvider] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [contactTime, setContactTime] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goToStep = (next: number) => {
    if (!containerRef.current) {
      setStep(next);
      return;
    }
    const direction = next > step ? -100 : 100;
    gsap.to(containerRef.current, {
      x: direction, opacity: 0, duration: 0.3,
      onComplete: () => {
        setStep(next);
        gsap.fromTo(containerRef.current,
          { x: -direction, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.4, ease: "power2.out" });
      },
    });
  };

  const step1Valid = fleetSize && industry && vehicleTypes.length > 0;
  const step2Valid = products.length > 0 && provider;
  const step3Valid = firstName && lastName && company && email && phone && contactTime;

  /**
   * Writes only columns the live database actually has.
   *
   * src/integrations/supabase/types.ts describes vehicle_make,
   * preferred_contact_time, a vehicle_type enum and lead_type values of
   * "quote" and "demo". None of them exist: the estate-to-vehicle purge
   * migration was written but never applied, so production still has
   * property_id, valuation_address and lead_type of
   * enquiry | general | valuation | viewing.
   *
   * Code written against those generated types compiles and then fails with
   * a 400 at runtime, which is exactly how this form first failed. Until the
   * purge migration runs, everything the fleet form asks goes into message,
   * and lead_type stays on the one value that exists.
   */
  const submit = async () => {
    setSubmitting(true);
    setError(null);

    const summary = [
      "Fleet quote enquiry",
      `Company: ${company}`,
      `Fleet size: ${fleetSize} vehicles`,
      `Industry: ${industry}`,
      `Vehicle types: ${vehicleTypes.join(", ")}`,
      `Interested in: ${products.join(", ")}`,
      `Current tracking: ${provider}`,
      `Best time to call: ${contactTime}`,
    ].join("\n");

    const { error: insertError } = await supabase.from("leads").insert({
      first_name: firstName.trim(),
      last_name: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      lead_type: "enquiry",
      source: "fleet-quote-form",
      message: summary,
    });

    setSubmitting(false);

    if (insertError) {
      // Never show a success screen for an enquiry that was not saved.
      setError(
        "We could not send your enquiry just now. Please try again, or call us on 0330 060 0499."
      );
      return;
    }
    goToStep(4);
  };

  const labels = ["Your fleet", "Your needs", "Your details", "Confirmed"];

  return (
    <PageWrapper>
      <section className="min-h-screen bg-[#0B0F19] pt-32 pb-24">
        <div className="container-premium max-w-3xl">
          <div className="mb-12">
            <div className="flex justify-between mb-4">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex flex-col items-center gap-2">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-light transition-colors ${
                      step >= s
                        ? "bg-av-accent text-[#0B0F19]"
                        : "bg-[#111625] text-[#555555] border border-[#262D3D]"
                    }`}
                  >
                    {step > s ? <Check className="w-4 h-4" /> : s}
                  </div>
                  <span
                    className={`text-xs uppercase tracking-wider hidden sm:block ${
                      step >= s ? "text-av-accent" : "text-[#555555]"
                    }`}
                  >
                    {labels[s - 1]}
                  </span>
                </div>
              ))}
            </div>
            <div className="h-1 bg-[#111625] rounded-full overflow-hidden">
              <div
                className="h-full bg-av-accent transition-all duration-500 ease-in-out"
                style={{ width: `${(step / 4) * 100}%` }}
              />
            </div>
          </div>

          <div
            ref={containerRef}
            className="bg-[#111625] border border-[#262D3D] rounded-3xl p-8 md:p-12 shadow-2xl"
          >
            {step === 1 && (
              <div className="space-y-8">
                <div>
                  <h1 className="text-3xl mb-2">Your fleet</h1>
                  <p className="text-[#999999]">Tell us what you run, so we can size the right package.</p>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">How many vehicles?</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {FLEET_SIZES.map((s) => (
                      <Choice key={s} label={s} selected={fleetSize === s} onClick={() => setFleetSize(s)} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Your industry</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {INDUSTRIES.map((s) => (
                      <Choice key={s} label={s} selected={industry === s} onClick={() => setIndustry(s)} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">
                    Vehicle types <span className="normal-case tracking-normal text-[#555555]">(select all that apply)</span>
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {VEHICLE_TYPES.map((s) => (
                      <Choice key={s} label={s} selected={vehicleTypes.includes(s)} onClick={() => setVehicleTypes(toggle(vehicleTypes, s))} />
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button onClick={() => goToStep(2)} disabled={!step1Valid} className="btn-gold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                    Next step <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl mb-2">Your needs</h2>
                  <p className="text-[#999999]">Pick what matters most. You can change this later.</p>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">
                    What are you interested in? <span className="normal-case tracking-normal text-[#555555]">(select all that apply)</span>
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PRODUCTS.map((s) => (
                      <Choice key={s} label={s} selected={products.includes(s)} onClick={() => setProducts(toggle(products, s))} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Do you track your vehicles today?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {PROVIDER.map((s) => (
                      <Choice key={s} label={s} selected={provider === s} onClick={() => setProvider(s)} />
                    ))}
                  </div>
                </div>

                <div className="flex justify-between pt-2">
                  <button onClick={() => goToStep(1)} className="btn-ghost inline-flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button onClick={() => goToStep(3)} disabled={!step2Valid} className="btn-gold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                    Next step <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-8">
                <div>
                  <h2 className="text-3xl mb-2">Your details</h2>
                  <p className="text-[#999999]">So the right person can come back to you with a price.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <Field label="First name">
                    <input className={inputCls} value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" />
                  </Field>
                  <Field label="Last name">
                    <input className={inputCls} value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" />
                  </Field>
                  <div className="sm:col-span-2">
                    <Field label="Company">
                      <input className={inputCls} value={company} onChange={(e) => setCompany(e.target.value)} autoComplete="organization" />
                    </Field>
                  </div>
                  <Field label="Work email">
                    <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
                  </Field>
                  <Field label="Phone">
                    <input type="tel" className={inputCls} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" />
                  </Field>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Best time to call</span>
                  <div className="grid grid-cols-3 gap-3">
                    {CONTACT_TIMES.map((s) => (
                      <Choice key={s} label={s} selected={contactTime === s} onClick={() => setContactTime(s)} />
                    ))}
                  </div>
                </div>

                {error && (
                  <p role="alert" className="rounded-xl border border-[#FF4444]/40 bg-[#FF4444]/10 px-4 py-3 text-sm text-[#FF9A9A]">
                    {error}
                  </p>
                )}

                <div className="flex justify-between pt-2">
                  <button onClick={() => goToStep(2)} className="btn-ghost inline-flex items-center gap-2" disabled={submitting}>
                    <ArrowLeft className="w-4 h-4" /> Back
                  </button>
                  <button onClick={submit} disabled={!step3Valid || submitting} className="btn-gold inline-flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                    {submitting ? (<><Loader2 className="w-4 h-4 animate-spin" /> Sending</>) : (<>Send enquiry <ArrowRight className="w-4 h-4" /></>)}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-7 text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-av-accent/10 text-av-accent">
                  <Check className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-3xl mb-4">Enquiry received</h2>
                  <p className="text-av-ivory text-lg max-w-lg mx-auto leading-relaxed">
                    Thanks {firstName}. We have your details for {company} and a
                    fleet of {fleetSize} vehicles.
                  </p>
                </div>
                <p className="text-[#999999] max-w-lg mx-auto leading-relaxed">
                  One of our UK team will call you in the {contactTime.toLowerCase()} to
                  talk through {products.length === 1 ? products[0].toLowerCase() : "your requirements"} and
                  put together a price for your fleet.
                </p>
                <p className="text-[#555555] text-sm">
                  Need us sooner? Call <a href="tel:03300600499" className="text-av-ivory hover-rule">0330 060 0499</a>.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
