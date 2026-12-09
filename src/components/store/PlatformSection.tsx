"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Bell, Clock, Map, Smartphone, ShieldCheck, Users, Gauge } from "lucide-react";
import { Overline } from "./ui";
import { useCatalog } from "./CatalogProvider";
import { queryCatalog } from "@/lib/store/catalog";
import { displayPrice, formatPrice } from "@/lib/store/format";

const PILLARS = [
  {
    icon: Map,
    title: "Live map, ten-second refresh",
    body: "Every vehicle on one map, with trip replay you can scrub through street by street.",
  },
  {
    icon: Bell,
    title: "Alerts that mean something",
    body: "Geofences, curfews, tow detection and battery tampering, pushed to your phone rather than buried in a report.",
  },
  {
    icon: Gauge,
    title: "Driver scoring",
    body: "Harsh braking, speed and idling scored per driver, so coaching starts with facts.",
  },
  {
    icon: Clock,
    title: "History when you need it",
    body: "Ninety days as standard and up to seven years on Pro: the audit trail insurers and HMRC ask for.",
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
 * The software half of the proposition.
 *
 * Hardware is what goes in the basket; this is what customers live with
 * afterwards, so the storefront says so plainly rather than leaving it to the
 * product pages. The live dot is the section's one living element, at whisper
 * level, and it stops when the section leaves the screen.
 */
export function PlatformSection() {
  const { products, categories } = useCatalog();

  const licenceFrom = useMemo(() => {
    const licences = queryCatalog(
      products,
      categories,
      { categorySlug: "platform-licences" },
      "price-asc"
    ).products;
    if (!licences.length) return null;
    const cheapest = licences[0];
    return cheapest.subscription_price_pence ?? displayPrice(cheapest);
  }, [products, categories]);

  return (
    <section className="relative overflow-hidden border-y border-av-line bg-av-abyss" data-living>
      <div className="section-rhythm container-premium relative">
        <div className="max-w-4xl">
          <div className="flex items-center gap-3">
            <span className="relative flex h-2 w-2" aria-hidden>
              <span className="living-dot absolute inset-0 rounded-full bg-av-accent" />
              <span className="absolute inset-0 rounded-full bg-av-accent/60" />
            </span>
            <Overline>The Travio platform</Overline>
          </div>
          <h2 className="t-display mt-6 text-av-ivory" data-split>
            Every device in this shop reports into one platform.
          </h2>
          <p className="t-lead mt-8 text-av-mist" data-reveal>
            A tracker is only as good as the software behind it. Whether you buy one S5 for a
            weekend car or forty OBD units for a van fleet, you get the same platform: live
            positions, honest history, and alerts that fire while something can still be done
            about it.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal>
            <Link href="/app" className="btn btn-primary">
              <Smartphone className="h-4 w-4" aria-hidden />
              See the app
            </Link>
            <Link href="/store/c/platform-licences" className="btn btn-secondary group">
              {licenceFrom != null
                ? `Platform licences from ${formatPrice(licenceFrom)} a month`
                : "Platform licences"}
              <span className="btn-arrow" aria-hidden>
                →
              </span>
            </Link>
          </div>
        </div>

        {/* Six numbered rows. Hairlines carry the structure, so nothing floats. */}
        <ol className="mt-20 grid gap-x-16 md:grid-cols-2">
          {PILLARS.map(({ icon: Icon, title, body }, i) => (
            <li
              key={title}
              className="flex gap-6 border-t border-av-line py-7 last:border-b md:[&:nth-last-child(2)]:border-b"
              data-reveal
            >
              <span className="t-num t-label shrink-0 pt-1 text-av-graphite">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="flex items-center gap-2.5 text-base font-light text-av-ivory">
                  <Icon className="h-4 w-4 shrink-0 text-av-accent" aria-hidden />
                  {title}
                </h3>
                <p className="t-small mt-2 text-av-mist">{body}</p>
              </div>
            </li>
          ))}
        </ol>

        <p className="t-small mt-14 border-l border-av-accent pl-5 text-av-mist" data-reveal>
          Included with every monitoring subscription. iOS, Android and web. No per-user fees.
          Data exports and API access on Pro. Cancel any time.
        </p>
      </div>
    </section>
  );
}
