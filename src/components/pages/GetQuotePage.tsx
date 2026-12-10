"use client";

import { useState, useRef } from "react";
import { Check, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { gsap } from "gsap";
import { submitLead } from "@/lib/leads";

/**
 * The questions a private owner can answer, and that actually change the
 * recommendation. Value band and keyless entry decide whether an insurer
 * will want Thatcham S5 rather than S7; where the vehicle sleeps decides
 * what the install looks like.
 */
const VEHICLES = [
  "Supercar or prestige car",
  "Luxury SUV",
  "Motorhome or campervan",
  "Caravan or trailer",
  "Motorcycle",
  "Other vehicle",
];
const VALUES = [
  "Under \u00a325,000",
  "\u00a325,000 to \u00a350,000",
  "\u00a350,000 to \u00a3100,000",
  "\u00a3100,000 to \u00a3250,000",
  "Over \u00a3250,000",
];
const KEYLESS = ["Yes", "No", "Not sure"];
const STORAGE = [
  "Private driveway",
  "Locked garage",
  "Gated property",
  "On the street",
  "Storage or compound",
];
const EXISTING = ["No tracker fitted", "Yes, and it is expiring", "Not sure"];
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

  const [vehicle, setVehicle] = useState("");
  const [value, setValue] = useState("");
  const [keyless, setKeyless] = useState("");

  const [storage, setStorage] = useState("");
  const [existing, setExisting] = useState("");

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [postcode, setPostcode] = useState("");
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

  const step1Valid = vehicle && value && keyless;
  const step2Valid = storage && existing;
  const step3Valid = firstName && lastName && postcode && email && phone && contactTime;

  /**
   * Which Thatcham level the answers point at, shown before they submit.
   * Insurers generally require S5 above \u00a350,000, and keyless entry is the
   * other thing that pushes a car up. Worded as what insurers usually ask
   * for, not as a promise about their specific policy.
   */
  const suggested =
    value === "Under \u00a325,000" && keyless !== "Yes" ? "S7" : "S5";

  /**
   * Hands the answers to submitLead, which writes whatever columns this
   * database has and puts the rest into a readable summary on the lead.
   *
   * For a private enquiry that is the whole set: the only typed columns the
   * migrations add are the fleet ones, so everything here lands in message
   * until a private_lead_fields migration exists. Nothing is lost, it is
   * just not yet filterable in the admin list.
   */
  const submit = async () => {
    setSubmitting(true);
    setError(null);

    const result = await submitLead({
      kind: "private",
      firstName,
      lastName,
      email,
      phone,
      source: "private-quote-form",
      intent: "quote",
      vehicleType: vehicle,
      vehicleValue: value,
      keylessEntry: keyless,
      overnightStorage: storage,
      existingTracker: existing,
      postcode,
      contactTime,
      notes: `Suggested level from answers: Thatcham ${suggested}`,
    });

    setSubmitting(false);

    if (!result.saved) {
      // Never show a success screen for an enquiry that was not saved.
      setError(
        "We could not send your enquiry just now. Please try again, or call us on 0330 060 0499."
      );
      return;
    }
    goToStep(4);
  };

  const labels = ["Your vehicle", "Where it lives", "Your details", "Confirmed"];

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
                  <h1 className="text-3xl mb-2">Your vehicle</h1>
                  <p className="text-[#999999]">Three answers tell us which Thatcham level your insurer will want.</p>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">What do you drive?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {VEHICLES.map((v) => (
                      <Choice key={v} label={v} selected={vehicle === v} onClick={() => setVehicle(v)} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Roughly what is it worth?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {VALUES.map((v) => (
                      <Choice key={v} label={v} selected={value === v} onClick={() => setValue(v)} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Does it have keyless entry?</span>
                  <div className="grid grid-cols-3 gap-3">
                    {KEYLESS.map((v) => (
                      <Choice key={v} label={v} selected={keyless === v} onClick={() => setKeyless(v)} />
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
                  <h2 className="text-3xl mb-2">Where it lives</h2>
                  <p className="text-[#999999]">Where a vehicle sleeps changes both the risk and the install.</p>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Where is it kept overnight?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {STORAGE.map((v) => (
                      <Choice key={v} label={v} selected={storage === v} onClick={() => setStorage(v)} />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="mb-3 block text-xs uppercase tracking-widest text-[#999999]">Is a tracker fitted today?</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {EXISTING.map((v) => (
                      <Choice key={v} label={v} selected={existing === v} onClick={() => setExisting(v)} />
                    ))}
                  </div>
                </div>

                <p className="rounded-xl border border-[#262D3D] bg-[#0B0F19] px-4 py-3 text-sm text-[#999999]">
                  From your answers, insurers usually ask for{" "}
                  <span className="text-av-ivory">Thatcham {suggested}</span> on a
                  vehicle like this. We will confirm it against your policy when we call.
                </p>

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
                    <Field label="Postcode where the vehicle is kept">
                      <input className={inputCls} value={postcode} onChange={(e) => setPostcode(e.target.value)} autoComplete="postal-code" />
                    </Field>
                  </div>
                  <Field label="Email">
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
                    Thanks {firstName}. We have your details and know you are
                    looking to protect a {vehicle.toLowerCase()}.
                  </p>
                </div>
                <p className="text-[#999999] max-w-lg mx-auto leading-relaxed">
                  One of our UK team will call you in the {contactTime.toLowerCase()} to
                  confirm whether Thatcham {suggested} is what your insurer needs, and
                  to arrange fitting near {postcode.toUpperCase()}.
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
