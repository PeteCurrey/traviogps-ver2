"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCatalog } from "./CatalogProvider";
import { queryCatalog, type CatalogFilters } from "@/lib/store/catalog";
import { displayPrice, hasPriceRange } from "@/lib/store/format";
import { Overline, PriceBlock, ProductMedia, StockPill } from "./ui";

/**
 * The store's one designed interaction: the visitor answers the three
 * questions an engineer would ask on the phone, and the store names the
 * hardware rather than handing over a filtered grid and wishing them luck.
 *
 * Every answer is a real facet query against the live catalogue. When nothing
 * matches the combination, it says so and offers the phone, rather than
 * inventing a recommendation.
 */

type Vehicle = {
  id: string;
  label: string;
  /** Facet values as they appear on products. */
  types: string[];
  /** The department to fall back to when no single product matches. */
  category: string;
};

const VEHICLES: Vehicle[] = [
  { id: "prestige", label: "Prestige or supercar", types: ["Supercars", "Prestige cars", "Luxury SUVs"], category: "vehicle-trackers" },
  { id: "car", label: "Everyday car", types: ["Family cars", "Company cars"], category: "vehicle-trackers" },
  { id: "bike", label: "Motorcycle", types: ["Motorcycles"], category: "motorcycle-trackers" },
  { id: "leisure", label: "Motorhome or caravan", types: ["Motorhomes", "Caravans"], category: "motorhome-caravan-trackers" },
  { id: "van", label: "Van or fleet", types: ["Vans", "Fleet", "HGV"], category: "fleet-hardware" },
  { id: "plant", label: "Plant or trailer", types: ["Plant", "Trailers", "Machinery"], category: "asset-plant-trackers" },
];

const REQUIREMENTS = [
  { id: "s5", label: "S5", note: "My insurer asked for S5" },
  { id: "s7", label: "S7", note: "My insurer asked for S7" },
  { id: "unsure", label: "Not sure", note: "Nothing in writing yet" },
  { id: "none", label: "No requirement", note: "I just want it tracked" },
] as const;

const FITTING = [
  { id: "pro", label: "Travio fits it", note: "An engineer comes to you" },
  { id: "self", label: "I fit it myself", note: "Plug in or stick on" },
] as const;

type Requirement = (typeof REQUIREMENTS)[number]["id"];
type Fitting = (typeof FITTING)[number]["id"];

export function ProtectionFinder() {
  const { products, categories } = useCatalog();
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [requirement, setRequirement] = useState<Requirement | null>(null);
  const [fitting, setFitting] = useState<Fitting | null>(null);

  const complete = vehicle && requirement && fitting;

  const result = useMemo(() => {
    if (!vehicle || !requirement || !fitting) return null;

    const filters: CatalogFilters = {
      vehicleTypes: vehicle.types,
      fitting: fitting === "pro" ? ["professional"] : ["self-fit", "plug-and-play"],
    };
    if (requirement === "s5") filters.thatcham = ["S5"];
    if (requirement === "s7") filters.thatcham = ["S7"];

    const matches = queryCatalog(products, categories, filters, "featured").products;
    const href = searchHref(filters);
    return { matches, href };
  }, [vehicle, requirement, fitting, products, categories]);

  const reset = () => {
    setVehicle(null);
    setRequirement(null);
    setFitting(null);
  };

  return (
    <section className="section-rhythm relative" data-living>
      <div className="container-premium">
        <div className="mx-auto max-w-4xl text-center">
          <Overline>Three questions</Overline>
          <h2 className="t-h2 mx-auto mt-4 text-av-ivory" data-split>
            Tell us what you are protecting
          </h2>
          <p className="t-body mx-auto mt-5 text-av-mist" data-reveal>
            The same three questions our engineers ask on the phone. Answer them and the store
            names one product instead of showing you twenty five.
          </p>
        </div>

        <div className="card mx-auto mt-14 max-w-4xl p-6 sm:p-10" data-reveal>
          <Question step={1} label="What are we protecting?">
            {VEHICLES.map((v) => (
              <Choice
                key={v.id}
                selected={vehicle?.id === v.id}
                onClick={() => setVehicle(v)}
                label={v.label}
              />
            ))}
          </Question>

          <Question step={2} label="Has your insurer asked for a Thatcham category?">
            {REQUIREMENTS.map((r) => (
              <Choice
                key={r.id}
                selected={requirement === r.id}
                onClick={() => setRequirement(r.id)}
                label={r.label}
                note={r.note}
              />
            ))}
          </Question>

          <Question step={3} label="Who fits it?" last>
            {FITTING.map((f) => (
              <Choice
                key={f.id}
                selected={fitting === f.id}
                onClick={() => setFitting(f.id)}
                label={f.label}
                note={f.note}
              />
            ))}
          </Question>

          {requirement === "unsure" && (
            <p className="t-small mt-8 border-l border-av-accent pl-4 text-av-mist">
              Most UK insurers ask for S5 above roughly £50,000 of value and S7 below it, but the
              wording is what counts. Send us the policy document and we will read it, or carry on
              and we will show you both.
            </p>
          )}

          <div aria-live="polite">
            {complete && result && (
              <div className="mt-10 border-t border-av-line pt-10">
                {result.matches.length > 0 ? (
                  <Recommendation
                    product={result.matches[0]}
                    alternatives={result.matches.length - 1}
                    href={result.href}
                  />
                ) : (
                  <div>
                    <Overline>No match</Overline>
                    <h3 className="t-h3 mt-3 text-av-ivory">
                      Nothing in the range fits that combination
                    </h3>
                    <p className="t-small mt-3 text-av-mist">
                      That usually means the certified version of this product has to be fitted by
                      an engineer. Call 0330 060 0499 and we will tell you straight away what will
                      satisfy your insurer.
                    </p>
                    <div className="mt-7 flex flex-wrap gap-4">
                      <a href="tel:03300600499" className="btn btn-primary">
                        0330 060 0499
                      </a>
                      <Link href={result.href} className="btn btn-secondary">
                        See what is close
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {(vehicle || requirement || fitting) && (
            <button
              type="button"
              onClick={reset}
              className="link-draw t-meta mt-8 text-av-graphite"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Start again
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

function Question({
  step,
  label,
  children,
  last,
}: {
  step: number;
  label: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <fieldset className={cn(!last && "mb-9 border-b border-av-line pb-9")}>
      <legend className="mb-5 flex items-baseline gap-3">
        <span className="t-num t-label text-av-accent">{String(step).padStart(2, "0")}</span>
        <span className="text-base font-light text-av-ivory">{label}</span>
      </legend>
      <div className="flex flex-wrap gap-3">{children}</div>
    </fieldset>
  );
}

function Choice({
  selected,
  onClick,
  label,
  note,
}: {
  selected: boolean;
  onClick: () => void;
  label: string;
  note?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn("pick px-4 py-3 text-left", selected && "pick-on")}
    >
      <span className="block text-sm font-light">{label}</span>
      {note && (
        <span className={cn("t-meta mt-0.5 block", selected ? "text-av-accent" : "text-av-graphite")}>
          {note}
        </span>
      )}
    </button>
  );
}

function Recommendation({
  product,
  alternatives,
  href,
}: {
  product: ReturnType<typeof queryCatalog>["products"][number];
  alternatives: number;
  href: string;
}) {
  return (
    <div className="grid gap-8 sm:grid-cols-[180px_1fr]">
      <Link
        href={`/store/p/${product.slug}`}
        className="media-frame r-card block aspect-square"
        tabIndex={-1}
        aria-hidden
      >
        <ProductMedia product={product} className="h-full w-full" sizes="180px" />
      </Link>
      <div>
        <Overline>What we would fit</Overline>
        <h3 className="t-h3 mt-3">
          <Link href={`/store/p/${product.slug}`} className="text-av-ivory hover:text-av-accent">
            {product.name}
          </Link>
        </h3>
        {product.subtitle && <p className="t-small mt-2 text-av-mist">{product.subtitle}</p>}
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <PriceBlock
            pricePence={displayPrice(product)}
            compareAtPence={product.compare_at_price_pence}
            fromLabel={hasPriceRange(product)}
            subscriptionPence={
              product.subscription_required ? product.subscription_price_pence : null
            }
            subscriptionInterval={product.subscription_interval}
          />
          <StockPill product={product} />
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-5">
          <Link href={`/store/p/${product.slug}`} className="btn btn-primary group">
            See the detail
            <ArrowRight className="btn-arrow h-4 w-4" aria-hidden />
          </Link>
          {alternatives > 0 && (
            <Link href={href} className="link-draw t-button">
              {alternatives} other {alternatives === 1 ? "option" : "options"} fit too
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** Builds the catalogue URL for the same filters, so the answer is shareable. */
function searchHref(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.vehicleTypes?.length) params.set("vehicle", filters.vehicleTypes.join(","));
  if (filters.fitting?.length) params.set("fitting", filters.fitting.join(","));
  if (filters.thatcham?.length) params.set("thatcham", filters.thatcham.join(","));
  return `/store/search?${params.toString()}`;
}
