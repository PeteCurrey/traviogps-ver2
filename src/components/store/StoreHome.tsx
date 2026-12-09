"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Bike,
  Car,
  Caravan,
  Truck,
  Boxes,
  Check,
  Quote,
  Sparkles,
  PackageSearch,
  Phone,
} from "lucide-react";
import { useCatalog } from "./CatalogProvider";
import { ProductCard } from "./ProductCard";
import { PlatformSection } from "./PlatformSection";
import { Badge, CategoryIcon, Overline, PriceBlock, ProductMedia, Rating, SectionHeading, TrustRow } from "./ui";
import { displayPrice, formatPrice, hasPriceRange } from "@/lib/store/format";
import { queryCatalog } from "@/lib/store/catalog";

const VEHICLE_SHORTCUTS = [
  { label: "Supercars", icon: Car, vehicle: "Supercars" },
  { label: "Luxury SUVs", icon: Car, vehicle: "Luxury SUVs" },
  { label: "Motorcycles", icon: Bike, vehicle: "Motorcycles" },
  { label: "Motorhomes", icon: Caravan, vehicle: "Motorhomes" },
  { label: "Vans & fleet", icon: Truck, vehicle: "Vans" },
  { label: "Plant & trailers", icon: Boxes, vehicle: "Plant" },
];

export function StoreHome() {
  const { products, categories, tree } = useCatalog();

  const featured = useMemo(
    () => queryCatalog(products, categories, {}, "featured").products.slice(0, 8),
    [products, categories]
  );
  const hero = featured[0];
  const bundles = useMemo(
    () => queryCatalog(products, categories, { categorySlug: "bundles" }, "featured").products.slice(0, 2),
    [products, categories]
  );
  const selfFit = useMemo(
    () =>
      queryCatalog(products, categories, { fitting: ["self-fit", "plug-and-play"] }, "rating").products.slice(
        0,
        4
      ),
    [products, categories]
  );
  const newIn = useMemo(
    () => queryCatalog(products, categories, {}, "newest").products.slice(0, 4),
    [products, categories]
  );

  return (
    <div className="bg-[#0B0F19]">
      {/* ---------------------------------------------------------------- Hero */}
      <section className="relative overflow-hidden border-b border-[#262D3D]">
        <div className="pointer-events-none absolute -left-40 -top-24 h-[30rem] w-[30rem] rounded-full bg-[#FF6B1A]/[0.08] blur-3xl" />
        <div className="container-premium relative py-16 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center">
            <div>
              <Overline>The Travio store</Overline>
              <h1 className="mt-5 text-4xl font-extralight leading-[1.05] text-[#F5F5F5] md:text-6xl">
                Hardware that keeps
                <br />
                the car on your drive.
              </h1>
              <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-[#999999]">
                Thatcham-approved trackers, evidence-grade cameras and the monitoring behind them.
                Fitted by our own engineers, usually within 48 hours, anywhere in mainland UK.
              </p>

              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                {[
                  "Insurance-approved S5 and S7",
                  "Fitting included, not an extra",
                  "Self-fit options from £89",
                  "Cancel monitoring any time",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5 text-sm font-light text-[#C9CFDB]">
                    <Check className="h-4 w-4 shrink-0 text-[#FF6B1A]" />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link
                  href="/store/c/vehicle-trackers"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF6B1A] px-7 py-3.5 text-sm font-light text-[#0B0F19] transition-colors hover:bg-[#FF8533]"
                >
                  Shop trackers
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/store/c/bundles"
                  className="inline-flex items-center gap-2 rounded-full border border-[#262D3D] px-7 py-3.5 text-sm font-light text-[#F5F5F5] transition-colors hover:border-[#FF6B1A]/50 hover:text-[#FF6B1A]"
                >
                  See bundles
                </Link>
              </div>
            </div>

            {/* Hero product */}
            {hero && (
              <Link
                href={`/store/p/${hero.slug}`}
                className="group relative overflow-hidden rounded-3xl border border-[#262D3D] bg-[#111625]"
              >
                <ProductMedia
                  product={hero}
                  className="aspect-[4/3]"
                  imageClassName="transition-transform duration-[1200ms] group-hover:scale-105"
                  priority
                  sizes="(min-width: 1024px) 45vw, 100vw"
                />
                <div className="absolute left-5 top-5 flex gap-2">
                  <Badge>{hero.badge ?? "Most fitted"}</Badge>
                  {hero.thatcham_category && <Badge tone="dark">Thatcham {hero.thatcham_category}</Badge>}
                </div>
                <div className="border-t border-[#262D3D] p-6">
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <h2 className="text-xl font-light text-[#F5F5F5] group-hover:text-[#FF6B1A]">
                        {hero.name}
                      </h2>
                      {hero.subtitle && (
                        <p className="mt-1 text-sm font-light text-[#999999]">{hero.subtitle}</p>
                      )}
                      <Rating value={hero.rating} count={hero.review_count} className="mt-3" />
                    </div>
                    <PriceBlock
                      pricePence={displayPrice(hero)}
                      compareAtPence={hero.compare_at_price_pence}
                      fromLabel={hasPriceRange(hero)}
                      subscriptionPence={hero.subscription_required ? hero.subscription_price_pence : null}
                      subscriptionInterval={hero.subscription_interval}
                    />
                  </div>
                </div>
              </Link>
            )}
          </div>

          <TrustRow className="mt-14" />
        </div>
      </section>

      {/* ------------------------------------------------------- Departments */}
      <section className="container-premium py-20 md:py-24">
        <SectionHeading
          overline="Browse"
          title="Shop by department"
          description="Seven departments, no maze. Every product says plainly whether we fit it or you do, and whether a subscription is required."
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tree.map((dept, index) => (
            <Link
              key={dept.id}
              href={`/store/c/${dept.slug}`}
              className={`group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#262D3D] bg-[#111625] p-6 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#3A4253] ${
                index === 0 ? "lg:col-span-2 lg:row-span-2 lg:p-8" : ""
              }`}
            >
              {index === 0 && dept.image_url && (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={dept.image_url}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-25 transition-transform duration-[1200ms] group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/80 to-transparent" />
                </>
              )}
              <div className="relative">
                <CategoryIcon name={dept.icon} className="h-5 w-5 text-[#FF6B1A]" />
                <h3
                  className={`mt-5 font-light text-[#F5F5F5] transition-colors group-hover:text-[#FF6B1A] ${
                    index === 0 ? "text-2xl md:text-3xl" : "text-lg"
                  }`}
                >
                  {dept.name}
                </h3>
                {dept.headline && (
                  <p className="mt-2 max-w-md text-sm font-light leading-relaxed text-[#999999]">
                    {dept.headline}
                  </p>
                )}
              </div>
              <div className="relative mt-8 flex items-center justify-between">
                <span className="text-xs font-light text-[#777E8E]">
                  {dept.productCount} product{dept.productCount === 1 ? "" : "s"}
                </span>
                <ArrowRight className="h-4 w-4 text-[#777E8E] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#FF6B1A]" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ----------------------------------------------------- By vehicle */}
      <section className="border-y border-[#262D3D] bg-[#111625]/50">
        <div className="container-premium py-14">
          <div className="flex flex-wrap items-center justify-between gap-6">
            <div>
              <Overline>Start with the vehicle</Overline>
              <h2 className="mt-3 text-2xl font-extralight text-[#F5F5F5] md:text-3xl">
                What are we protecting?
              </h2>
            </div>
            <Link
              href="/get-quote"
              className="text-sm font-light text-[#FF6B1A] hover:underline"
            >
              Not sure? Tell us the vehicle →
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {VEHICLE_SHORTCUTS.map(({ label, icon: Icon, vehicle }) => (
              <Link
                key={label}
                href={`/store/search?vehicle=${encodeURIComponent(vehicle)}`}
                className="group flex flex-col items-center gap-3 rounded-2xl border border-[#262D3D] bg-[#0B0F19] px-4 py-6 text-center transition-all duration-300 hover:-translate-y-0.5 hover:border-[#FF6B1A]/40"
              >
                <Icon className="h-5 w-5 text-[#777E8E] transition-colors group-hover:text-[#FF6B1A]" />
                <span className="text-sm font-light text-[#C9CFDB] group-hover:text-[#F5F5F5]">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------ Featured products */}
      <section className="container-premium py-20 md:py-24">
        <SectionHeading
          overline="Fitted most often"
          title="Our engineers' most-fitted hardware"
          description="Ranked by what actually goes on driveways each month, not by what we would like to shift."
          href="/store/search"
          hrefLabel="Shop everything"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.slice(0, 8).map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      </section>

      {/* ------------------------------------------------- S5 vs S7 editorial */}
      <section className="border-y border-[#262D3D] bg-[#111625]">
        <div className="container-premium py-20 md:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <Overline>Buying guide</Overline>
              <h2 className="mt-4 text-3xl font-extralight leading-tight text-[#F5F5F5] md:text-4xl">
                S5 or S7? Your insurer has
                <br />
                already decided.
              </h2>
              <p className="mt-6 text-base font-light leading-relaxed text-[#999999]">
                The two Thatcham categories are not better and worse — they answer different
                requirements. Check your policy wording, or send it to us and we will read it for
                you.
              </p>
              <Link
                href="/how-it-works"
                className="mt-7 inline-flex items-center gap-2 text-sm font-light text-[#FF6B1A] hover:underline"
              >
                How tracking and recovery actually works
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {[
                {
                  tag: "Thatcham S5",
                  title: "Driver tags included",
                  points: [
                    "Usually required above £50,000",
                    "Detects a tow or relay theft instantly",
                    "Remote immobilisation available",
                  ],
                  href: "/store/c/thatcham-s5-trackers",
                  from: 49900,
                },
                {
                  tag: "Thatcham S7",
                  title: "Certified essentials",
                  points: [
                    "The common requirement under £50,000",
                    "Live tracking and movement alerts",
                    "Lower annual monitoring cost",
                  ],
                  href: "/store/c/thatcham-s7-trackers",
                  from: 24900,
                },
              ].map((card) => (
                <Link
                  key={card.tag}
                  href={card.href}
                  className="group flex flex-col rounded-2xl border border-[#262D3D] bg-[#0B0F19] p-6 transition-colors hover:border-[#FF6B1A]/40"
                >
                  <Badge tone="neutral">{card.tag}</Badge>
                  <h3 className="mt-4 text-lg font-light text-[#F5F5F5] group-hover:text-[#FF6B1A]">
                    {card.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {card.points.map((p) => (
                      <li key={p} className="flex gap-2 text-sm font-light leading-relaxed text-[#999999]">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF6B1A]" />
                        {p}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-6 text-sm font-light text-[#777E8E]">
                    From <span className="text-[#F5F5F5]">{formatPrice(card.from)}</span> fitted
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Bundles */}
      {bundles.length > 0 && (
        <section className="container-premium py-20 md:py-24">
          <SectionHeading
            overline="Bundles"
            title="Priced together, fitted together"
            description="One visit, two devices, one invoice — and less than buying the parts separately."
            href="/store/c/bundles"
            hrefLabel="All bundles"
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-2">
            {bundles.map((p) => (
              <Link
                key={p.id}
                href={`/store/p/${p.slug}`}
                className="group grid overflow-hidden rounded-3xl border border-[#262D3D] bg-[#111625] sm:grid-cols-2"
              >
                <ProductMedia
                  product={p}
                  className="aspect-[4/3] sm:aspect-auto sm:h-full"
                  imageClassName="transition-transform duration-[1200ms] group-hover:scale-105"
                  sizes="(min-width: 1024px) 25vw, 50vw"
                />
                <div className="flex flex-col p-7">
                  {p.badge && <Badge className="self-start">{p.badge}</Badge>}
                  <h3 className="mt-4 text-xl font-light text-[#F5F5F5] group-hover:text-[#FF6B1A]">
                    {p.name}
                  </h3>
                  {p.short_description && (
                    <p className="mt-3 line-clamp-3 text-sm font-light leading-relaxed text-[#999999]">
                      {p.short_description}
                    </p>
                  )}
                  <div className="mt-auto pt-6">
                    <PriceBlock
                      pricePence={displayPrice(p)}
                      compareAtPence={p.compare_at_price_pence}
                      subscriptionPence={p.subscription_required ? p.subscription_price_pence : null}
                      subscriptionInterval={p.subscription_interval}
                      size="md"
                    />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------ Platform */}
      <PlatformSection />

      {/* ------------------------------------------------------- Self-fit */}
      {selfFit.length > 0 && (
        <section className="container-premium py-20 md:py-24">
          <SectionHeading
            overline="No installer needed"
            title="Fit it yourself this afternoon"
            description="Plug-in and battery trackers that need no wiring. Not insurance-certified — but live in minutes, and they move between vehicles freely."
            href="/store/c/self-fit-trackers"
            hrefLabel="All self-fit"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {selfFit.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- Reviews */}
      <section className="border-y border-[#262D3D] bg-[#111625]">
        <div className="container-premium py-20">
          <SectionHeading
            overline="From the driveway"
            title="What owners say after the first year"
          />
          <div className="mt-10 grid gap-5 lg:grid-cols-3">
            {[
              {
                quote:
                  "Bike was lifted into a van at 4am. Control room had the police at the lock-up before 6. I had it back the same day.",
                name: "Daniel R.",
                vehicle: "Ducati Panigale · Moto S7",
              },
              {
                quote:
                  "Insurer wanted S5 before they would quote. Travio fitted it two days after I ordered and sent the certificate while the engineer was still on the drive.",
                name: "Priya N.",
                vehicle: "Range Rover Sport · S5 Pro",
              },
              {
                quote:
                  "Nineteen vans on the platform. Idling alone paid for the whole thing in about four months.",
                name: "Mark T.",
                vehicle: "Fleet of 19 · Fleet OBD",
              },
            ].map((r) => (
              <figure
                key={r.name}
                className="flex flex-col rounded-2xl border border-[#262D3D] bg-[#0B0F19] p-7"
              >
                <Quote className="h-5 w-5 text-[#FF6B1A]" />
                <blockquote className="mt-5 flex-1 text-sm font-light leading-relaxed text-[#C9CFDB]">
                  “{r.quote}”
                </blockquote>
                <figcaption className="mt-6 border-t border-[#262D3D] pt-4">
                  <p className="text-sm font-light text-[#F5F5F5]">{r.name}</p>
                  <p className="mt-0.5 text-xs font-light text-[#777E8E]">{r.vehicle}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- New in */}
      {newIn.length > 0 && (
        <section className="container-premium py-20 md:py-24">
          <SectionHeading
            overline="New in"
            title="Just added to the range"
            href="/store/search?sort=newest"
            hrefLabel="See what's new"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newIn.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* -------------------------------------------------------- Concierge */}
      <section className="border-t border-[#262D3D] bg-[#0B0F19]">
        <div className="container-premium py-20">
          <div className="grid gap-px overflow-hidden rounded-3xl bg-[#262D3D] md:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Tell us the vehicle",
                body: "Send the make, model and what your insurer asked for. We will name one product, not five.",
                href: "/get-quote",
                cta: "Get a recommendation",
              },
              {
                icon: Phone,
                title: "Talk to an engineer",
                body: "The people who answer the phone are the people who fit the hardware. 0330 060 0499.",
                href: "/contact",
                cta: "Contact us",
              },
              {
                icon: PackageSearch,
                title: "Track an order",
                body: "Order number and email is all it takes — see fitting dates, dispatch and tracking.",
                href: "/store/order",
                cta: "Track my order",
              },
            ].map(({ icon: Icon, title, body, href, cta }) => (
              <Link key={title} href={href} className="group bg-[#111625] p-8 transition-colors hover:bg-[#1E2533]">
                <Icon className="h-5 w-5 text-[#FF6B1A]" />
                <h3 className="mt-5 text-lg font-light text-[#F5F5F5]">{title}</h3>
                <p className="mt-3 text-sm font-light leading-relaxed text-[#999999]">{body}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-light text-[#FF6B1A]">
                  {cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
