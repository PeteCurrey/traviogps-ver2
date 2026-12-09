"use client";

import Link from "next/link";
import {
  Activity,
  Bell,
  Clock,
  Map,
  Smartphone,
  ShieldCheck,
  Users,
  Gauge,
} from "lucide-react";
import { Overline } from "./ui";

const PILLARS = [
  {
    icon: Map,
    title: "Live map, 10-second refresh",
    body: "Every vehicle on one map, with trip replay you can scrub through street by street.",
  },
  {
    icon: Bell,
    title: "Alerts that mean something",
    body: "Geofences, curfews, tow detection and battery tampering — pushed to your phone, not buried in a report.",
  },
  {
    icon: Gauge,
    title: "Driver scoring",
    body: "Harsh braking, speed and idling scored per driver, so coaching conversations start with facts.",
  },
  {
    icon: Clock,
    title: "History when you need it",
    body: "90 days as standard, up to seven years on Pro — the audit trail insurers and HMRC ask for.",
  },
  {
    icon: Users,
    title: "Unlimited users",
    body: "Add the whole family or the whole depot. Permissions decide who sees which vehicles.",
  },
  {
    icon: ShieldCheck,
    title: "Control room connected",
    body: "On S5 and S7 hardware the same feed reaches our 24/7 UK control room, who act before you call.",
  },
];

/**
 * The software half of the proposition. Hardware is what customers put in the
 * basket; this is what they live with afterwards, so the storefront says so
 * plainly rather than leaving it to the product pages.
 */
export function PlatformSection() {
  return (
    <section className="relative overflow-hidden border-y border-[#262D3D] bg-[#0B0F19]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(#FF6B1A_1px,transparent_1px),linear-gradient(90deg,#FF6B1A_1px,transparent_1px)] [background-size:56px_56px]" />
      <div className="pointer-events-none absolute -right-40 top-0 h-[32rem] w-[32rem] rounded-full bg-[#FF6B1A]/[0.07] blur-3xl" />

      <div className="container-premium relative py-20 md:py-28">
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
          <div>
            <Overline>The Travio platform</Overline>
            <h2 className="mt-4 text-3xl font-extralight leading-tight text-[#F5F5F5] md:text-5xl">
              Every device in this shop
              <br />
              reports into one platform.
            </h2>
            <p className="mt-6 max-w-xl text-base font-light leading-relaxed text-[#999999] md:text-lg">
              A tracker is only as good as the software behind it. Whether you buy one S5 for a
              weekend car or forty OBD units for a van fleet, you get the same platform: live
              positions, honest history, and alerts that fire while something can still be done
              about it.
            </p>

            <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl bg-[#262D3D]">
              {[
                { value: "10s", label: "Live refresh" },
                { value: "99.98%", label: "Platform uptime" },
                { value: "24/7", label: "UK control room" },
              ].map((stat) => (
                <div key={stat.label} className="bg-[#111625] px-4 py-5 text-center">
                  <dt className="text-2xl font-extralight text-[#FF6B1A]">{stat.value}</dt>
                  <dd className="mt-1 text-[11px] font-light uppercase tracking-[0.14em] text-[#777E8E]">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-6 py-3 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533]"
              >
                <Smartphone className="h-4 w-4" />
                See the app
              </Link>
              <Link
                href="/store/c/platform-licences"
                className="inline-flex items-center gap-2 rounded-full border border-[#262D3D] px-6 py-3 text-sm font-light text-[#F5F5F5] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
              >
                Platform licences from £12 a month
              </Link>
            </div>
          </div>

          <div className="grid gap-px overflow-hidden rounded-3xl bg-[#262D3D] sm:grid-cols-2">
            {PILLARS.map(({ icon: Icon, title, body }) => (
              <div key={title} className="group bg-[#111625] p-6 transition-colors hover:bg-[#1E2533]">
                <Icon className="h-5 w-5 text-[#FF6B1A]" />
                <h3 className="mt-4 text-sm font-light text-[#F5F5F5]">{title}</h3>
                <p className="mt-2 text-sm font-light leading-relaxed text-[#777E8E]">{body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-3 rounded-2xl border border-[#262D3D] bg-[#111625]/70 px-6 py-5">
          <span className="flex items-center gap-2 text-sm font-light text-[#C9CFDB]">
            <Activity className="h-4 w-4 text-[#FF6B1A]" />
            Included free with every subscription
          </span>
          <span className="text-sm font-light text-[#777E8E]">
            iOS, Android and web · No per-user fees · Data exports and API on Pro · Cancel any time
          </span>
        </div>
      </div>
    </section>
  );
}
