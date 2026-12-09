"use client";

import { useReveal } from "@/components/motion/useReveal";
import Link from "next/link";
import Image from "next/image";
import {
  MapPin,
  Video,
  ClipboardCheck,
  CalendarClock,
  HardHat,
  Truck,
  Package,
  Wrench,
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
    "Live Vehicle Tracking",
    "Connected HD Dash Cams",
    "Digital Driver Checks",
    "Job Scheduling and Dispatch",
    "Route and Fuel Reporting",
    "DVLA Licence Verification",
    "UK Based Support Team",
    "Maintenance Reminders",
    "Geofence Alerts",
    "One Platform",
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
            <span className="text-[#FF6B1A] text-base flex-shrink-0">◆</span>
          </span>
        ))}
      </div>
    </section>
  );
}

/* ─── Proven results ────────────────────────── */

function StatsBand() {
  const ref = useReveal<HTMLElement>();
  const stats = [
    { value: "15%", label: "Average fuel savings" },
    { value: "22,000+", label: "Business fleets" },
    { value: "98%", label: "Customer retention" },
    { value: "£200M+", label: "Calculated savings" },
  ];

  return (
    <section ref={ref} className="section-padding">
      <div className="container-premium">
        <div className="text-center mb-14" data-reveal>
          <p className="overline mb-4">Proven results</p>
          <h2 className="text-4xl md:text-5xl">
            <span className="reveal-mask">
              <span data-reveal="line">Trusted by UK fleets</span>
            </span>
          </h2>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[#262D3D] border border-[#262D3D] rounded-2xl overflow-hidden">
          {stats.map((s) => (
            <div key={s.label} className="bg-[#0B0F19] p-8 text-center" data-reveal="snap">
              <div className="text-4xl md:text-5xl text-av-ivory mb-3">{s.value}</div>
              <div className="text-[#999999] text-sm">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Why Travio ────────────────────────────── */

function WhyTravio() {
  const ref = useReveal<HTMLElement>();
  const points = [
    "See every vehicle and job in one place",
    "Get alerts for delays, maintenance or route deviations",
    "Make fast decisions that keep teams on schedule",
    "Access reports and insights instantly",
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <p className="overline mb-4" data-reveal>Why Travio</p>
          <h2 className="text-4xl md:text-5xl mb-8">
            <span className="reveal-mask">
              <span data-reveal="line">Manage your fleet with confidence</span>
            </span>
          </h2>
          <ul className="space-y-4">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3" data-reveal="snap">
                <Check className="h-5 w-5 text-[#FF6B1A] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="text-[#999999] leading-relaxed">{p}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/about"
            className="hover-rule inline-flex items-center gap-2 mt-9 text-av-ivory"
            data-reveal
          >
            Learn how fleet tracking works
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div
          className="relative rounded-2xl overflow-hidden aspect-[4/3] border border-[#262D3D]"
          data-reveal
        >
          <Image
            src="/media/cards/fleet-manager-about.webp"
            alt="A fleet manager reviewing live vehicle locations on a tablet"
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
    { icon: MapPin, name: "Vehicle Tracking", href: "/vehicle-tracking",
      desc: "Real-time GPS tracking for your entire fleet. Know where every vehicle is, reduce fuel costs, and improve productivity." },
    { icon: Video, name: "Connected Dash Cams", href: "/dash-cams",
      desc: "HD connected cameras that integrate with your tracking data. Protect your drivers and reduce insurance costs." },
    { icon: ClipboardCheck, name: "Driver Checks", href: "/fleet-management",
      desc: "Digital vehicle walk-around checks and DVLA licence verification. Stay compliant and reduce admin." },
    { icon: CalendarClock, name: "Job Management", href: "/fleet-management",
      desc: "Schedule, dispatch, and track jobs from one platform. Complete more jobs per day with smarter planning." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="flex flex-wrap items-end justify-between gap-6 mb-14">
          <div>
            <p className="overline mb-4" data-reveal>Our products</p>
            <h2 className="text-4xl md:text-5xl">
              <span className="reveal-mask">
                <span data-reveal="line">Everything you need to run your fleet</span>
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
              <p.icon className="h-7 w-7 text-[#FF6B1A] mb-5" aria-hidden="true" />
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
    { icon: Navigation, text: "Every vehicle live on one map" },
    { icon: Bell, text: "Alerts for delays, geofences and idling" },
    { icon: ClipboardCheck, text: "Walk-around checks completed in the cab" },
    { icon: Smartphone, text: "Jobs dispatched straight to the driver" },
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
                <p className="overline text-[10px]">Live fleet</p>
                {["FH21 WXR · On route", "LM70 KBD · At depot", "YT19 PCE · Idling 6m"].map((row, i) => (
                  <div key={row} className="flex items-center gap-3 rounded-xl border border-[#262D3D] bg-[#111625] px-3 py-2.5">
                    <span className={`h-2 w-2 rounded-full ${i === 2 ? "bg-[#FF6B1A]" : "bg-[#4ADE80]"}`} />
                    <span className="text-[11px] text-[#999999]">{row}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <p className="overline mb-4" data-reveal>One platform</p>
          <h2 className="text-4xl md:text-5xl mb-8">
            <span className="reveal-mask">
              <span data-reveal="line">Your whole operation, in your pocket</span>
            </span>
          </h2>
          <ul className="space-y-5">
            {features.map((f) => (
              <li key={f.text} className="flex items-start gap-4" data-reveal="snap">
                <f.icon className="h-5 w-5 text-[#FF6B1A] shrink-0 mt-0.5" aria-hidden="true" />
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
  const industries = [
    { icon: HardHat, count: "5,000+ fleets", name: "Construction", href: "/solutions/construction",
      desc: "Track plant, vehicles and equipment across multiple sites. Reduce theft and improve utilisation." },
    { icon: Truck, count: "4,200+ fleets", name: "Logistics & Distribution", href: "/solutions/logistics",
      desc: "Optimise delivery routes, reduce fuel costs and provide accurate ETAs to your customers." },
    { icon: Package, count: "3,800+ fleets", name: "Delivery & Courier", href: "/solutions/delivery",
      desc: "Complete more deliveries per day with smarter scheduling and real-time driver updates." },
    { icon: Wrench, count: "6,100+ fleets", name: "Field Service", href: "/solutions/field-service",
      desc: "Get engineers to jobs faster, improve first-time fix rates and keep customers informed." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="max-w-2xl mb-14">
          <p className="overline mb-4" data-reveal>Industry solutions</p>
          <h2 className="text-4xl md:text-5xl mb-5">
            <span className="reveal-mask">
              <span data-reveal="line">Built for your industry</span>
            </span>
          </h2>
          <p className="text-[#999999] leading-relaxed" data-reveal>
            Whatever industry you are in, our fleet management solutions help you
            reduce costs, improve efficiency and stay compliant.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6">
          {industries.map((ind) => (
            <Link
              key={ind.name}
              href={ind.href}
              className="hover-surface group bg-[#111625] border border-[#262D3D] rounded-2xl p-8"
              data-reveal
            >
              <div className="flex items-center justify-between mb-6">
                <ind.icon className="h-7 w-7 text-[#FF6B1A]" aria-hidden="true" />
                <span className="overline text-[10px]">{ind.count}</span>
              </div>
              <h3 className="text-2xl mb-3 text-av-ivory">{ind.name}</h3>
              <p className="text-[#999999] text-sm leading-relaxed">{ind.desc}</p>
              <span className="inline-flex items-center gap-1.5 mt-6 text-sm text-av-ivory">
                Explore solutions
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
    { name: "Complete more jobs", cta: "Learn more", href: "/fleet-management",
      desc: "Fit two or three extra jobs into your day with smarter scheduling and live updates." },
    { name: "Ongoing support", cta: "Get in touch", href: "/contact",
      desc: "Our UK based team helps you get up and running and keeps you moving." },
    { name: "Proven savings", cta: "See how", href: "/vehicle-tracking",
      desc: "Cut waste and reduce running costs with insights into driver behaviour." },
    { name: "Stay compliant", cta: "Learn more", href: "/fleet-management",
      desc: "Automatic records and digital checks reduce admin and risk." },
  ];

  return (
    <section ref={ref} className="section-padding border-t border-[#262D3D]">
      <div className="container-premium">
        <div className="text-center mb-14">
          <p className="overline mb-4" data-reveal>Key benefits</p>
          <h2 className="text-4xl md:text-5xl">
            <span className="reveal-mask">
              <span data-reveal="line">Why choose Travio</span>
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
            <span data-reveal="line">Ready to take control of your fleet?</span>
          </span>
        </h2>
        <p className="text-[#999999] leading-relaxed max-w-xl mx-auto mb-10" data-reveal>
          Join the businesses that trust Travio to manage their fleet. Get a quote
          today or book a free demo.
        </p>
        <div className="flex flex-wrap justify-center gap-5" data-reveal>
          <Link href="/get-quote" className="btn-gold text-base py-4 px-8">
            Get a quote
          </Link>
          <Link href="/book-demo" className="btn-ghost text-base py-4 px-8">
            Book a demo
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
      <StatsBand />
      <WhyTravio />
      <Products />
      <PlatformPreview />
      <IndustrySolutions />
      <KeyBenefits />
      <FinalCTA />
    </PageWrapper>
  );
}
