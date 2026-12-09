"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Bike,
  Car,
  Caravan,
  Truck,
  Boxes,
  Quote,
  Sparkles,
  PackageSearch,
  Phone,
} from "lucide-react";
import { useCatalog } from "./CatalogProvider";
import { ProductCard } from "./ProductCard";
import { PlatformSection } from "./PlatformSection";
import { ProtectionFinder } from "./ProtectionFinder";
import {
  Badge,
  CategoryIcon,
  Overline,
  PriceBlock,
  ProductMedia,
  Rating,
  SectionHeading,
  TrustRow,
} from "./ui";
import { displayPrice, formatPrice, hasPriceRange } from "@/lib/store/format";
import { queryCatalog } from "@/lib/store/catalog";
import { fetchLatestReviews } from "@/lib/store/queries";
import type { StoreReview } from "@/lib/store/types";

const VEHICLE_SHORTCUTS = [
  { label: "Supercars", icon: Car, vehicle: "Supercars" },
  { label: "Luxury SUVs", icon: Car, vehicle: "Luxury SUVs" },
  { label: "Motorcycles", icon: Bike, vehicle: "Motorcycles" },
  { label: "Motorhomes", icon: Caravan, vehicle: "Motorhomes" },
  { label: "Vans and fleet", icon: Truck, vehicle: "Vans" },
  { label: "Plant and trailers", icon: Boxes, vehicle: "Plant" },
];

const THATCHAM_GUIDE = [
  {
    tag: "S5",
    title: "Driver recognition included",
    href: "/store/c/thatcham-s5-trackers",
    points: [
      "The usual requirement above £50,000 of value",
      "Reads a tow or a relay attack as it happens",
      "Remote immobilisation available",
    ],
  },
  {
    tag: "S7",
    title: "Certified essentials",
    href: "/store/c/thatcham-s7-trackers",
    points: [
      "The common requirement below £50,000",
      "Live position and movement alerts",
      "Lower annual monitoring cost",
    ],
  },
];

export function StoreHome() {
  const { products, categories, tree } = useCatalog();

  const featured = useMemo(
    () => queryCatalog(products, categories, {}, "featured").products.slice(0, 6),
    [products, categories]
  );
  const hero = featured[0];
  const bundles = useMemo(
    () =>
      queryCatalog(products, categories, { categorySlug: "bundles" }, "featured").products.slice(
        0,
        2
      ),
    [products, categories]
  );
  const selfFit = useMemo(
    () =>
      queryCatalog(
        products,
        categories,
        { fitting: ["self-fit", "plug-and-play"] },
        "price-asc"
      ).products.slice(0, 3),
    [products, categories]
  );
  const newIn = useMemo(
    () => queryCatalog(products, categories, {}, "newest").products.slice(0, 3),
    [products, categories]
  );

  /** The cheapest live price in a category, so no price is ever hardcoded. */
  const fromPrice = (slug: string): number | null => {
    const inCategory = queryCatalog(products, categories, { categorySlug: slug }, "price-asc")
      .products;
    return inCategory.length ? displayPrice(inCategory[0]) : null;
  };

  // Real proof only: the section renders when published reviews exist and is
  // left out entirely when they do not.
  const [reviews, setReviews] = useState<StoreReview[]>([]);
  useEffect(() => {
    let cancelled = false;
    fetchLatestReviews(3).then((rows) => {
      if (!cancelled) setReviews(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      {/* ============================================================ Hero
          An asymmetric split: the claim on the left, the product people
          actually come for on the right. */}
      <section className="relative overflow-hidden">
        <div className="container-premium pb-16 pt-14 md:pb-24 md:pt-20">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-20">
            <div>
              <Overline>The Travio store</Overline>
              <h1 className="t-display mt-6 text-av-ivory" data-split>
                Hardware that keeps the car on your drive.
              </h1>
              <p className="t-lead mt-8 text-av-mist" data-reveal>
                Thatcham-approved trackers, evidence-grade cameras and the monitoring behind them.
                Fitted by our own engineers, usually within 48 hours, anywhere in mainland UK.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-4" data-reveal>
                <Link href="/store/c/vehicle-trackers" className="btn btn-primary group">
                  Shop trackers
                  <ArrowRight className="btn-arrow h-4 w-4" aria-hidden />
                </Link>
                <Link href="/store/c/bundles" className="btn btn-secondary">
                  See bundles
                </Link>
              </div>
            </div>

            {hero && (
              <article className="group relative" data-reveal-media>
                <Link
                  href={`/store/p/${hero.slug}`}
                  className="media-frame r-card block aspect-[5/4]"
                  tabIndex={-1}
                  aria-hidden
                >
                  <ProductMedia
                    product={hero}
                    className="h-full w-full"
                    imageClassName="media-zoom"
                    priority
                    sizes="(min-width: 1024px) 42vw, 100vw"
                  />
                </Link>
                <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-2">
                  <Badge>{hero.badge ?? "Most fitted"}</Badge>
                  {hero.thatcham_category && (
                    <Badge tone="dark">Thatcham {hero.thatcham_category}</Badge>
                  )}
                </div>
                <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
                  <div>
                    <h2 className="t-h4">
                      <Link
                        href={`/store/p/${hero.slug}`}
                        className="text-av-ivory transition-colors hover:text-av-accent"
                      >
                        {hero.name}
                      </Link>
                    </h2>
                    {hero.subtitle && <p className="t-small mt-1 text-av-mist">{hero.subtitle}</p>}
                    <Rating value={hero.rating} count={hero.review_count} className="mt-3" />
                  </div>
                  <PriceBlock
                    pricePence={displayPrice(hero)}
                    compareAtPence={hero.compare_at_price_pence}
                    fromLabel={hasPriceRange(hero)}
                    subscriptionPence={
                      hero.subscription_required ? hero.subscription_price_pence : null
                    }
                    subscriptionInterval={hero.subscription_interval}
                  />
                </div>
              </article>
            )}
          </div>
        </div>

        {/* Full-bleed hairline strip: the four things people ask first. */}
        <div className="border-y border-av-line">
          <div className="container-premium">
            <TrustRow className="border-x border-av-line" />
          </div>
        </div>
      </section>

      {/* ===================================================== Departments
          A flush mosaic held together by hairlines, not a row of floating
          cards. The first department takes the large tile. */}
      <section className="section-rhythm">
        <div className="container-premium">
          <SectionHeading
            overline="Browse"
            title="Seven departments, no maze"
            description="Every product says plainly whether we fit it or you do, and whether monitoring is required."
          />
          <div className="mt-14 grid gap-px bg-av-line sm:grid-cols-2 lg:grid-cols-4">
            {tree.map((dept, index) => (
              <Link
                key={dept.id}
                href={`/store/c/${dept.slug}`}
                className={`group relative flex flex-col justify-between overflow-hidden bg-av-canvas p-7 transition-colors duration-200 hover:bg-av-panel ${
                  index === 0 ? "lg:col-span-2 lg:row-span-2 lg:p-10" : ""
                }`}
                data-reveal
              >
                {index === 0 && dept.image_url && (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dept.image_url}
                      alt=""
                      className="media-zoom absolute inset-0 h-full w-full object-cover opacity-30"
                      aria-hidden
                    />
                    <div className="scrim-bottom absolute inset-0" aria-hidden />
                  </>
                )}
                <div className="relative">
                  <CategoryIcon name={dept.icon} className="h-5 w-5 text-av-accent" aria-hidden />
                  <h3
                    className={`mt-6 font-extralight leading-tight text-av-ivory transition-colors group-hover:text-av-accent ${
                      index === 0 ? "t-h3" : "text-lg"
                    }`}
                  >
                    {dept.name}
                  </h3>
                  {dept.headline && (
                    <p
                      className={`mt-3 text-sm font-light leading-relaxed text-av-mist ${
                        index === 0 ? "max-w-sm" : ""
                      }`}
                    >
                      {dept.headline}
                    </p>
                  )}
                </div>
                <div className="relative mt-10 flex items-center justify-between">
                  <span className="t-num t-meta text-av-graphite">
                    {dept.productCount} product{dept.productCount === 1 ? "" : "s"}
                  </span>
                  <ArrowRight
                    className="btn-arrow h-4 w-4 text-av-graphite group-hover:text-av-accent"
                    aria-hidden
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =============================================== The one interaction */}
      <div className="border-y border-av-line bg-av-panel/40">
        <ProtectionFinder />
      </div>

      {/* ======================================================= By vehicle
          A quiet horizontal band of six shortcuts. */}
      <section className="section-rhythm-tight">
        <div className="container-premium">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <Overline>Or start with the vehicle</Overline>
              <h2 className="t-h3 mt-3 text-av-ivory">Jump straight to a shortlist</h2>
            </div>
            <Link href="/get-quote" className="link-draw t-button" data-reveal>
              Send us the policy wording instead
            </Link>
          </div>
          <div className="mt-9 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {VEHICLE_SHORTCUTS.map(({ label, icon: Icon, vehicle }) => (
              <Link
                key={label}
                href={`/store/search?vehicle=${encodeURIComponent(vehicle)}`}
                className="pick group flex flex-col items-center gap-3 px-4 py-6 text-center"
                data-reveal
              >
                <Icon
                  className="h-5 w-5 text-av-graphite transition-colors group-hover:text-av-accent"
                  aria-hidden
                />
                <span className="text-sm font-light text-av-mist group-hover:text-av-ivory">
                  {label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================= Engineers' picks
          Offset heading: the column on the left holds the voice, the grid on
          the right holds the goods. */}
      <section className="section-rhythm">
        <div className="container-premium">
          <div className="hairline-rule mb-14 w-full" data-hairline aria-hidden />
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.34fr)_minmax(0,1fr)] lg:gap-16">
            <div className="lg:sticky lg:top-40 lg:self-start">
              <Overline>Picked by our engineers</Overline>
              <h2 className="t-h2 mt-4 text-av-ivory" data-split>
                The range we reach for first
              </h2>
              <p className="t-body mt-5 text-av-mist" data-reveal>
                A short list our fitters recommend before anything else, kept current from the
                admin desk rather than by whatever we would like to shift.
              </p>
              <Link href="/store/search" className="link-draw t-button mt-8" data-reveal>
                Shop the whole range
                <span className="btn-arrow" aria-hidden>
                  →
                </span>
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {featured.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 3} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================================================== Buying guide
          Hairline comparison rows rather than another pair of cards. */}
      <section className="border-y border-av-line bg-av-panel">
        <div className="section-rhythm container-premium">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div>
              <Overline>Buying guide</Overline>
              <h2 className="t-h2 mt-4 text-av-ivory" data-split>
                S5 or S7? Your insurer has already decided
              </h2>
              <p className="t-body mt-6 text-av-mist" data-reveal>
                The two Thatcham categories are not better and worse. They answer different
                requirements. Check the policy wording, or send it to us and we will read it for
                you.
              </p>
              <Link href="/how-it-works" className="link-draw t-button mt-8" data-reveal>
                How tracking and recovery actually works
                <span className="btn-arrow" aria-hidden>
                  →
                </span>
              </Link>
            </div>

            <div>
              {THATCHAM_GUIDE.map((card) => {
                const from = fromPrice(
                  card.tag === "S5" ? "thatcham-s5-trackers" : "thatcham-s7-trackers"
                );
                return (
                  <Link
                    key={card.tag}
                    href={card.href}
                    className="group block border-t border-av-line py-8 transition-colors last:border-b hover:bg-av-raised/40"
                    data-reveal
                  >
                    <div className="grid gap-6 sm:grid-cols-[7rem_1fr] sm:gap-10">
                      <div>
                        <span className="block text-4xl font-extralight leading-none text-av-accent">
                          {card.tag}
                        </span>
                        {from != null && (
                          <span className="t-num t-meta mt-3 block text-av-graphite">
                            from {formatPrice(from)}
                          </span>
                        )}
                      </div>
                      <div>
                        <h3 className="t-h4 text-av-ivory transition-colors group-hover:text-av-accent">
                          {card.title}
                        </h3>
                        <ul className="mt-4 space-y-2">
                          {card.points.map((p) => (
                            <li key={p} className="t-small flex gap-3 text-av-mist">
                              <span
                                className="mt-2.5 h-px w-4 shrink-0 bg-av-accent"
                                aria-hidden
                              />
                              {p}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================== Bundles
          Two wide plates, media and words side by side. */}
      {bundles.length > 0 && (
        <section className="section-rhythm">
          <div className="container-premium">
            <SectionHeading
              overline="Bundles"
              title="Priced together, fitted together"
              description="One visit, two devices, one invoice, and less than buying the parts separately."
              href="/store/c/bundles"
              hrefLabel="All bundles"
            />
            <div className="mt-14 space-y-px bg-av-line">
              {bundles.map((p, index) => (
                <article
                  key={p.id}
                  className="group grid items-stretch gap-0 bg-av-canvas md:grid-cols-2"
                  data-reveal
                >
                  <Link
                    href={`/store/p/${p.slug}`}
                    className={`media-frame block aspect-[16/10] md:aspect-auto md:min-h-[22rem] ${
                      index % 2 === 1 ? "md:order-2" : ""
                    }`}
                    tabIndex={-1}
                    aria-hidden
                  >
                    <ProductMedia
                      product={p}
                      className="h-full w-full"
                      imageClassName="media-zoom"
                      sizes="(min-width: 768px) 50vw, 100vw"
                    />
                  </Link>
                  <div className="flex flex-col justify-center p-8 md:p-12">
                    {p.badge && <Badge className="self-start">{p.badge}</Badge>}
                    <h3 className="t-h3 mt-5">
                      <Link
                        href={`/store/p/${p.slug}`}
                        className="text-av-ivory transition-colors hover:text-av-accent"
                      >
                        {p.name}
                      </Link>
                    </h3>
                    {p.short_description && (
                      <p className="t-body mt-4 text-av-mist">{p.short_description}</p>
                    )}
                    <div className="mt-8">
                      <PriceBlock
                        pricePence={displayPrice(p)}
                        compareAtPence={p.compare_at_price_pence}
                        subscriptionPence={
                          p.subscription_required ? p.subscription_price_pence : null
                        }
                        subscriptionInterval={p.subscription_interval}
                        size="md"
                      />
                    </div>
                    <Link
                      href={`/store/p/${p.slug}`}
                      className="btn btn-secondary group/btn mt-8 self-start"
                    >
                      See what is in it
                      <ArrowRight className="btn-arrow h-4 w-4" aria-hidden />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= Platform */}
      <PlatformSection />

      {/* ========================================================= Self-fit
          Stacked rows, so this reads differently from every grid above. */}
      {selfFit.length > 0 && (
        <section className="section-rhythm">
          <div className="container-premium">
            <SectionHeading
              overline="No installer needed"
              title="Fit it yourself this afternoon"
              description="Plug-in and battery trackers that need no wiring. Not insurance-certified, but live in minutes, and they move between vehicles freely."
              href="/store/c/self-fit-trackers"
              hrefLabel="All self-fit"
            />
            <div className="mt-14 space-y-5">
              {selfFit.map((p) => (
                <ProductCard key={p.id} product={p} layout="list" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================== Proof
          Real published reviews only. No reviews, no section. */}
      {reviews.length > 0 && (
        <section className="border-y border-av-line bg-av-panel">
          <div className="section-rhythm container-premium">
            <SectionHeading
              overline="From the driveway"
              title="What owners say"
              align="centre"
            />
            <div className="mt-14 grid gap-px bg-av-line lg:grid-cols-3">
              {reviews.map((r) => (
                <figure key={r.id} className="flex flex-col bg-av-panel p-8" data-reveal>
                  <Quote className="h-5 w-5 text-av-accent" aria-hidden />
                  <blockquote className="t-small mt-6 flex-1 text-av-mist">{r.body}</blockquote>
                  <figcaption className="mt-7 border-t border-av-line pt-5">
                    <p className="text-sm font-light text-av-ivory">{r.author_name}</p>
                    {r.author_vehicle && (
                      <p className="t-meta mt-1 text-av-graphite">{r.author_vehicle}</p>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================== New in */}
      {newIn.length > 0 && (
        <section className="section-rhythm-tight">
          <div className="container-premium">
            <SectionHeading
              overline="New in"
              title="Just added to the range"
              href="/store/search?sort=newest"
              hrefLabel="See what is new"
              align="centre"
            />
            <div className="mx-auto mt-14 grid max-w-5xl gap-5 sm:grid-cols-3">
              {newIn.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ======================================================= Concierge */}
      <section className="border-t border-av-line bg-av-abyss">
        <div className="container-premium py-20">
          <div className="grid gap-px bg-av-line md:grid-cols-3">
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
                body: "An order number and an email address is all it takes. Fitting dates, dispatch and tracking.",
                href: "/store/order",
                cta: "Track my order",
              },
            ].map(({ icon: Icon, title, body, href, cta }) => (
              <Link
                key={title}
                href={href}
                className="group bg-av-abyss p-9 transition-colors duration-200 hover:bg-av-panel"
                data-reveal
              >
                <Icon className="h-5 w-5 text-av-accent" aria-hidden />
                <h3 className="t-h4 mt-6 text-av-ivory">{title}</h3>
                <p className="t-small mt-3 text-av-mist">{body}</p>
                <span className="t-button mt-7 inline-flex items-center gap-2 text-av-accent">
                  {cta}
                  <ArrowRight className="btn-arrow h-3.5 w-3.5" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
