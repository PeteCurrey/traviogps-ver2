"use client";

import { useReveal } from "@/components/motion/useReveal";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  ShieldCheck,
  PowerOff,
  KeyRound,
  Car,
  Caravan,
  Bike,
  Truck,
  ChevronRight,
  Check,
  Bell,
  Navigation,
  Smartphone,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { HeroFilm } from "@/components/hero/HeroFilm";
import { HeroBands } from "@/components/hero/HeroBands";
import "@/components/hero/hero.css";

/* ─── The scrolling banner ──────────────────── */

function TrustMarquee() {
  const items = [
    "Thatcham Approved S5 and S7",
    "24/7 UK Control Centre",
    "Remote Immobilisation",
    "Driver ID Tags",
    "Police Liaison on Theft",
    "Live Location in the App",
    "Movement and Tamper Alerts",
    "Geofence Alerts",
    "Insurance Approved Install",
    "Nationwide Fitting",
  ];
  const doubled = [...items, ...items];

  return (
    <section className="bg-[#111625] border-y border-[#262D3D] py-4 overflow-hidden">
      <div className="flex animate-marquee whitespace-nowrap">
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center flex-shrink-0">
            <span className="text-[#999999] uppercase tracking-widest text-[11px] px-6">
              {item}
            </span>
            <span className="text-av-accent text-base flex-shrink-0">◆</span>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ─── Stats band removed ────────────────────
   The fleet version claimed 15% fuel saving, 22,000+ businesses, 98%
   recovery and £200M+ recovered. Those are fleet figures and some are
   business-wide; none has been verified for a private-owner page, so the
   band is out rather than reworded. Put it back once the real consumer
   figures are to hand.                                              */

/* ─── Why Travio ────────────────────────────── */

function WhyTravio() {
  const ref = useReveal<HTMLElement>();
  const points = [
    "Know where your vehicle is, to the metre, at any hour",
    "Be told the moment it moves without your Driver ID tag",
    "Disable the engine from the app, wherever you are",
    "A UK control centre that calls the police, not just you",
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="overline mb-4" data-reveal>Why Travio</p>
          <h2 className="text-4xl md:text-5xl mb-8">
            <span className="reveal-mask">
              <span data-reveal="line">The car you worry about, watched all night</span>
            </span>
          </h2>
          <ul className="space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3" data-reveal="snap">
                <Check className="h-5 w-5 text-av-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-[#999999] leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/how-it-works"
            className="hover-rule inline-flex items-center gap-2 mt-9 text-av-ivory"
            data-reveal
          >
            See how Travio protects a vehicle
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#262D3D]"
          data-reveal
        >
          <Image
            src="/media/cards/private-driveway.webp"
            alt="A low sports car parked on a private driveway behind closed gates before dawn"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
}

/* ─── Products ──────────────────────────────── */

function Products() {
  const ref = useReveal<HTMLElement>();
  const products = [
    { icon: ShieldCheck, name: "Thatcham S5", href: "/products/s5-protection",
      desc: "The highest Thatcham certification, and what most insurers ask for above \u00a350,000. Tracking, Driver ID and 24/7 monitoring." },
    { icon: MapPin, name: "Thatcham S7", href: "/products/s7-protection",
      desc: "Live location anywhere in the world, with an immediate response from the Secure Control Centre if the vehicle moves unexpectedly." },
    { icon: PowerOff, name: "Remote Immobilisation", href: "/products/remote-immobilisation",
      desc: "Disable the engine from the app. It will not restart even if the ignition is bypassed, and we coordinate with the police." },
    { icon: KeyRound, name: "Driver ID", href: "/products/s5-protection",
      desc: "Your phone or tag becomes the key. Move the car without it and the alert is raised before it reaches the end of the road." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
          <div>
            <p className="overline mb-4" data-reveal>Our products</p>
            <h2 className="text-4xl md:text-5xl">
              <span className="reveal-mask">
                <span data-reveal="line">Protection matched to what you drive</span>
              </span>
            </h2>
          </div>
          <Link href="/get-quote" className="btn-gold inline-flex" data-reveal>
            Get a quote
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((p) => (
            <Link
              key={p.name}
              href={p.href}
              className="hover-surface group bg-[#111625] border border-[#262D3D] rounded-2xl p-7 flex flex-col"
              data-reveal
            >
              <p.icon className="h-7 w-7 text-av-accent mb-5" aria-hidden="true" />
              <h3 className="text-xl mb-3 text-av-ivory">{p.name}</h3>
              <p className="text-[#999999] text-sm leading-relaxed grow">{p.desc}</p>
              <span className="inline-flex items-center gap-1.5 mt-6 text-sm text-av-ivory">
                Learn more
                <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── The platform in the hand ──────────────── */

function PlatformPreview() {
  const ref = useReveal<HTMLElement>();
  const features = [
    { icon: Navigation, text: "Your vehicle live on the map, indoors and out" },
    { icon: Bell, text: "Movement, tamper and geofence alerts as they happen" },
    { icon: PowerOff, text: "Immobilise the engine from the app, anywhere" },
    { icon: Smartphone, text: "Trip history and alerts in one place" },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium grid lg:grid-cols-2 gap-16 items-center">
        <div className="order-2 lg:order-1 flex justify-center">
          {/* Device shell, drawn rather than photographed so it stays sharp. */}
          <div className="relative w-[280px] h-[570px] rounded-[2.5rem] border border-[#262D3D] bg-[#111625] p-3 shadow-2xl" data-reveal>
            <div className="w-full h-full rounded-[2rem] bg-[#0B0F19] overflow-hidden relative">
              <div className="absolute top-0 inset-x-0 h-7 bg-[#111625] flex items-center justify-center">
                <div className="w-20 h-1.5 rounded-full bg-[#262D3D]" />
              </div>
              <div className="pt-12 px-5 space-y-3">
                <p className="overline text-[10px]">Your vehicle</p>
                {["Parked · Home", "Armed · Driver ID required", "Movement alert · 02:14"].map((row, i) => (
                  <div key={row} className="flex items-center gap-3 rounded-xl border border-[#262D3D] bg-[#111625] px-3 py-2.5">
                    <span className={`h-2 w-2 rounded-full ${i === 2 ? "bg-av-accent" : "bg-[#4ADE80]"}`} />
                    <span className="text-[11px] text-[#999999]">{row}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="overline mb-4" data-reveal>The Travio app</p>
          <h2 className="text-4xl md:text-5xl mb-8">
            <span className="reveal-mask">
              <span data-reveal="line">Your car, in your pocket</span>
            </span>
          </h2>
          <ul className="space-y-5">
            {features.map((f) => (
              <li key={f.text} className="flex items-start gap-4" data-reveal="snap">
                <f.icon className="h-5 w-5 text-av-accent shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-[#999999] leading-relaxed">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ─── Industry solutions ────────────────────── */

function IndustrySolutions() {
  const ref = useReveal<HTMLElement>();
  // No counts on these cards. The fleet version carried a figure per
  // industry; there is no verified equivalent for private owners, and a
  // made up one would read as fact.
  const segments = [
    { icon: Car, name: "Supercars & prestige", href: "/products/s5-protection",
      desc: "Above \u00a350,000 most insurers require Thatcham S5. Tracking, Driver ID, remote immobilisation and 24/7 monitoring." },
    { icon: Truck, name: "Luxury SUVs", href: "/products/s5-protection",
      desc: "The most taken vehicles in the UK, and the most often keyless. S5 raises the alert before the car leaves the street." },
    { icon: Caravan, name: "Motorhomes & caravans", href: "/store",
      desc: "Long periods parked up and out of sight. Battery trackers and geofences tell you the moment something shifts." },
    { icon: Bike, name: "Motorcycles", href: "/store",
      desc: "Small, light and lifted in seconds. A compact S7 tracker keeps working after the bike is in the van." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="max-w-2xl mb-14">
          <p className="overline mb-4" data-reveal>What you drive</p>
          <h2 className="text-4xl md:text-5xl mb-5">
            <span className="reveal-mask">
              <span data-reveal="line">Built around your vehicle</span>
            </span>
          </h2>
          <p className="text-[#999999] leading-relaxed" data-reveal>
            What your insurer asks for depends on what sits on your drive.
            These are the four we are asked about most.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {segments.map((ind) => (
            <Link
              key={ind.name}
              href={ind.href}
              className="hover-surface group bg-[#111625] border border-[#262D3D] rounded-2xl p-8"
              data-reveal
            >
              <div className="flex items-center justify-between mb-6">
                <ind.icon className="h-7 w-7 text-av-accent" aria-hidden="true" />
              </div>
              <h3 className="text-2xl mb-3 text-av-ivory">{ind.name}</h3>
              <p className="text-[#999999] text-sm leading-relaxed">{ind.desc}</p>
              <span className="inline-flex items-center gap-1.5 mt-6 text-sm text-av-ivory">
                Learn more
                <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Key benefits ──────────────────────────── */

function KeyBenefits() {
  const ref = useReveal<HTMLElement>();
  const benefits = [
    { name: "Approved by insurers", cta: "Compare S5 and S7", href: "/products/s5-protection",
      desc: "Thatcham certified installs, fitted to the standard your policy asks for." },
    { name: "Watched around the clock", cta: "How it works", href: "/how-it-works",
      desc: "A UK control centre monitors your vehicle and acts the moment it moves without you." },
    { name: "Police liaison", cta: "Learn more", href: "/products/remote-immobilisation",
      desc: "We work directly with UK forces on recovery, rather than leaving you to report it." },
    { name: "Fitted where you are", cta: "Get in touch", href: "/contact",
      desc: "Nationwide installation, at home or at work, by approved engineers." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="text-center mb-14">
          <p className="overline mb-4" data-reveal>Key benefits</p>
          <h2 className="text-4xl md:text-5xl">
            <span className="reveal-mask">
              <span data-reveal="line">Why owners choose Travio</span>
            </span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {benefits.map((b) => (
            <div
              key={b.name}
              className="hover-surface bg-[#111625] border border-[#262D3D] rounded-2xl p-7 flex flex-col"
              data-reveal
            >
              <h3 className="text-xl mb-3 text-av-ivory">{b.name}</h3>
              <p className="text-[#999999] text-sm leading-relaxed grow">{b.desc}</p>
              <Link href={b.href} className="hover-rule self-start mt-6 text-sm text-av-ivory">
                {b.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Final CTA ─────────────────────────────── */

function FinalCTA() {
  const ref = useReveal<HTMLElement>();

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D] text-center">
      <div className="container-premium">
        <p className="overline mb-5" data-reveal>Get started today</p>
        <h2 className="text-5xl md:text-6xl lg:text-7xl mb-6 max-w-3xl mx-auto leading-tight">
          <span className="reveal-mask">
            <span data-reveal="line">Sleep through the night.</span>
          </span>
        </h2>
        <p className="text-[#999999] leading-relaxed max-w-xl mx-auto mb-10" data-reveal>
          Tell us what you drive and where it is kept, and we will tell you
          which Thatcham level your insurer will want.
        </p>
        <div className="flex flex-wrap justify-center gap-5" data-reveal>
          <Link href="/get-quote" className="btn-gold text-base py-4 px-8">
            Get a quote
          </Link>
          <Link href="/contact" className="btn-ghost text-base py-4 px-8">
            Talk to us
          </Link>
        </div>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <PageWrapper>
      <HeroFilm>
        <HeroBands />
      </HeroFilm>
      <TrustMarquee />
      <WhyTravio />
      <Products />
      <PlatformPreview />
      <IndustrySolutions />
      <KeyBenefits />
      <FinalCTA />
    </PageWrapper>
  );
}
