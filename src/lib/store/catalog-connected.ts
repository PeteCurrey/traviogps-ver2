/**
 * The Connected Tracking range: Teltonika hardware, sold by application.
 *
 * WHY THIS IS A SEPARATE RANGE, AND SEPARATE FROM THE THATCHAM ONE
 *
 * Teltonika build professional aftermarket and OEM telematics hardware. Their
 * own catalogue says so: "dedicated to professional applications". No device
 * in this range holds Thatcham S5 or S7 approval, and a tracker that is not
 * Thatcham approved does not satisfy an insurer that asks for one, however
 * capable it is. So nothing here carries a `thatcham_category`, nothing here
 * is described as insurance approved, and the storefront must never imply it.
 *
 * The Thatcham range in `catalog-seed.ts` is the insurance answer. This range
 * is the capability answer: vehicle data, asset tracking, long battery life,
 * applications the certified boxes do not cover. A customer who needs an
 * insurer satisfied is sent to the other range.
 *
 * WHAT IS VERIFIED, AND WHAT IS DELIBERATELY ABSENT
 *
 * Verified against teltonika-gps.com in December 2026, from the product
 * listing and the FMC003 specification tab:
 *   - model codes, categories, and the connectivity variant of each device
 *   - the key feature bullets, which are quoted as Teltonika words them
 *   - the alternative model codes for other radio options
 *   - FMC003's GNSS constellations, bands and positioning accuracy
 *
 * NOT verified, and therefore NOT stated here: per-device voltage ranges, IP
 * ratings, battery capacities, dimensions and weights. Teltonika render those
 * in collapsed panels that were not read, and a spec on a shop page is a
 * promise to a buyer, so an unverified one is worse than a missing one. Where
 * a device's own bullets name an IP rating or battery life, that is quoted,
 * because Teltonika stated it. Everything else is left for whoever fills in
 * the prices to copy from the datasheet.
 *
 * PRICES ARE PLACEHOLDERS
 *
 * Every product here is tagged `price-placeholder` and badged "Price to
 * confirm". `isPlaceholderPrice()` is what the storefront and admin test, so
 * no provisional figure can reach a customer looking like a real one.
 */

import type { StoreCategory, StoreProduct } from "./types";

/** Products whose price has not been set yet carry this tag. */
export const PLACEHOLDER_PRICE_TAG = "price-placeholder";

/** True when this product's price is provisional and must not be presented as real. */
export function isPlaceholderPrice(p: Pick<StoreProduct, "tags">): boolean {
  return p.tags.includes(PLACEHOLDER_PRICE_TAG);
}

/** Teltonika's own product page, so a buyer can check any claim at source. */
export function teltonikaUrl(model: string, category: string): string {
  return `https://www.teltonika-gps.com/products/trackers/${category}/${model.toLowerCase()}`;
}

const cCat = (
  n: number,
  slug: string,
  name: string,
  opts: Partial<StoreCategory> = {}
): StoreCategory => ({
  id: `c0000000-0000-4000-8000-${String(700 + n).padStart(12, "0")}`,
  parent_id: null,
  slug,
  name,
  headline: null,
  description: null,
  image_url: null,
  icon: null,
  display_order: 700 + n,
  is_active: true,
  is_featured: false,
  seo_title: null,
  seo_description: null,
  ...opts,
});

export const CONNECTED_DEPT = cCat(0, "connected-tracking", "Connected Tracking", {
  icon: "Radio",
  is_featured: true,
  headline: "Teltonika hardware, chosen by what you need to track",
  description:
    "Professional telematics hardware for the jobs a certified box does not cover: vehicle data, EV battery health, trailers with no power, plant that sits in a field for months. Not Thatcham approved, and not sold as though it were.",
  seo_title: "Connected Vehicle Tracking | Teltonika Trackers | Travio",
  seo_description:
    "Teltonika GPS trackers for cars, vans, motorhomes, motorcycles, plant and HGVs. Chosen by application, fitted by Travio engineers or self-fitted.",
});

const sub = (n: number, slug: string, name: string, opts: Partial<StoreCategory> = {}) =>
  cCat(n, slug, name, { parent_id: CONNECTED_DEPT.id, ...opts });

export const CONNECTED_CATEGORIES: StoreCategory[] = [
  CONNECTED_DEPT,
  sub(1, "connected-cars-evs", "Cars & Electric Vehicles", {
    headline: "From a plug-in you fit yourself to full OEM data",
    description:
      "OBD trackers that read the car's own parameters, slim hardwired units that hide, and e-mobility devices that report battery health and state of charge.",
  }),
  sub(2, "connected-vans-4x4", "Vans & 4x4", {
    headline: "Vehicle data, fuel and driving behaviour",
    description:
      "CAN-reading hardware for working vehicles, where mileage, fuel and how it was driven matter as much as where it is.",
  }),
  sub(3, "connected-leisure", "Motorhomes, Caravans & Trailers", {
    headline: "Tracking for things with no power supply",
    description:
      "Self-contained battery devices for vehicles that sit still for months and then cross borders, and for trailers that have no electrics to wire into.",
  }),
  sub(4, "connected-motorcycles", "Motorcycles", {
    headline: "Small, sealed and hidden",
    description: "Compact devices with waterproof casings, for bikes, scooters and quads.",
  }),
  sub(5, "connected-plant-hgv", "HGV, Plant & Machinery", {
    headline: "Tachograph, heavy CAN and special machinery",
    description:
      "Professional-tier hardware for lorries and plant, including remote tachograph download and heavy-vehicle data.",
  }),
];

let idx = 0;
const byId = (slug: string) => CONNECTED_CATEGORIES.find((c) => c.slug === slug)!.id;

const device = (
  p: Partial<StoreProduct> & {
    slug: string;
    name: string;
    model: string;
    teltonikaCategory: string;
  }
): StoreProduct => {
  idx += 1;
  const id = `p0000000-0000-4000-8000-${String(2000 + idx).padStart(12, "0")}`;
  const { model, teltonikaCategory, ...rest } = p;
  return {
    id,
    slug: p.slug,
    name: p.name,
    subtitle: null,
    brand: "Teltonika",
    sku: `TLT-${model}`,
    category_id: null,
    short_description: null,
    description: null,
    features: [],
    in_the_box: [],
    // Provisional. See the header: never presented as a real price.
    price_pence: 0,
    compare_at_price_pence: null,
    cost_pence: null,
    subscription_required: true,
    subscription_price_pence: null,
    subscription_interval: "year",
    installation_required: false,
    installation_price_pence: null,
    // Never set on this range. Not one of these devices is Thatcham approved.
    thatcham_category: null,
    fitting_type: null,
    vehicle_types: [],
    connectivity: [],
    badge: "Price to confirm",
    track_inventory: true,
    stock_quantity: 0,
    low_stock_threshold: 5,
    allow_backorder: true,
    weight_grams: null,
    rating: null,
    review_count: 0,
    is_active: true,
    is_featured: false,
    is_new: true,
    display_order: 2000 + idx * 10,
    seo_title: null,
    seo_description: null,
    images: [],
    variants: [],
    ...rest,
    tags: [...(rest.tags ?? []), PLACEHOLDER_PRICE_TAG, "teltonika", model.toLowerCase()],
    specs: [
      { label: "Manufacturer", value: "Teltonika Telematics" },
      { label: "Model", value: model },
      ...(rest.specs ?? []),
      { label: "Full specification", value: teltonikaUrl(model, teltonikaCategory) },
      { label: "Thatcham category", value: "Not Thatcham approved" },
    ],
  };
};

export const CONNECTED_PRODUCTS: StoreProduct[] = [
  // ------------------------------------------------- cars and EVs
  device({
    slug: "teltonika-fmc003-obd",
    name: "Teltonika FMC003",
    model: "FMC003",
    teltonikaCategory: "obd-data",
    subtitle: "Plug-in OBD tracker that reads the car's own data",
    category_id: byId("connected-cars-evs"),
    short_description:
      "Plugs into the OBD port under the dashboard and reads the parameters the car already reports. No wiring, no installer, and it moves between cars in seconds.",
    description:
      "Teltonika describe the FMC003 as a 4G LTE Cat 1 tracker with OBD OEM data reading, and list effortless plug and play installation and electric vehicle support among its headline features.\n\nBecause it reads OEM parameters rather than just position, it reports the things the car itself knows: mileage from the odometer rather than from GPS, fuel level, and on an EV the battery state of charge and temperature. That makes it the right choice for a second car, a lease vehicle, or any car where you want data without an engineer touching the loom.\n\nIt is not Thatcham approved and will not satisfy an insurer that requires an S5 or S7 device. A plug-in tracker can also be unplugged, which is why we do not recommend it as theft protection on a high-value car. For that, see the Thatcham range.",
    features: [
      "Reading OBD OEM parameters",
      "Effortless Plug & Play installation",
      "Electric vehicle support",
      "Available in 3 connectivity options",
    ],
    specs: [
      { label: "Category", value: "OBD data" },
      { label: "Connectivity", value: "4G LTE Cat 1 with 2G fallback" },
      {
        label: "GNSS",
        value: "GPS, GLONASS, Galileo, BeiDou, SBAS, QZSS, DGPS, AGPS",
      },
      { label: "Position accuracy", value: "Under 2.5 m CEP" },
      { label: "Fix time", value: "Hot start under 1 s, cold start under 35 s" },
      { label: "Other radio options", value: "FMM003 (LTE Cat M1), FMB003 (2G)" },
      { label: "Fitting", value: "Self-fit, plugs into the OBD port" },
    ],
    in_the_box: ["FMC003 tracking unit", "Travio app access", "Quick start guide"],
    fitting_type: "plug-and-play",
    vehicle_types: ["Cars", "Electric vehicles", "Lease and company cars"],
    connectivity: ["4G LTE", "GPS", "Bluetooth"],
    tags: ["obd", "self-fit", "plug-in", "ev", "no wiring"],
    is_featured: true,
  }),

  device({
    slug: "teltonika-fmc920-hidden",
    name: "Teltonika FMC920",
    model: "FMC920",
    teltonikaCategory: "basic",
    subtitle: "Slim hardwired tracker that hides where nobody looks",
    category_id: byId("connected-cars-evs"),
    short_description:
      "Teltonika's best-selling compact 4G tracker. Slim enough to conceal properly, wired in so it cannot simply be pulled out.",
    description:
      "Teltonika list the FMC920 as a best seller and describe a slim design to fit the tightest spaces, an eco driving scenario, and extensive remote monitoring. It is the device we reach for when somebody wants proper concealed tracking without vehicle data they will never look at.\n\nBeing hardwired is the point. A plug-in tracker lives in a socket a thief can find; this one goes somewhere different on every vehicle. It is not Thatcham approved, so it is not an answer to an insurance requirement, but as a way of knowing where a car actually is, it is the sensible middle of the range.",
    features: [
      "Eco driving scenario for all-round better driving",
      "Slim design to fit the tightest spaces",
      "Extensive remote monitoring possibilities",
      "Available in 3 connectivity options",
    ],
    specs: [
      { label: "Category", value: "Basic" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FMM920 (LTE Cat M1), FMB920 (2G)" },
      { label: "Fitting", value: "Professional, hardwired and concealed" },
    ],
    in_the_box: ["FMC920 tracking unit", "Fitting loom", "Travio app access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["Cars", "Electric vehicles"],
    connectivity: ["4G LTE", "GPS", "Bluetooth"],
    tags: ["hardwired", "concealed", "bestseller", "eco driving"],
    is_featured: true,
  }),

  device({
    slug: "teltonika-ftc305-ev",
    name: "Teltonika FTC305",
    model: "FTC305",
    teltonikaCategory: "e-mobility",
    subtitle: "Built for electric vehicles and their battery data",
    category_id: byId("connected-cars-evs"),
    short_description:
      "An e-mobility device that reads EV CAN data, so you see battery health and charge state rather than just a dot on a map.",
    description:
      "Teltonika's e-mobility line exists because an electric vehicle reports things a petrol one cannot, and the FTC305 is built to read them over CAN. Their listing names e-mobility CAN data reading and a unique no-casing option, which matters for integrators fitting into a tight bay or into a vehicle at build.\n\nFor a private EV owner the value is battery state of charge and temperature alongside position. For a leasing or car-sharing operator it is knowing a vehicle's true range before dispatching it.",
    features: [
      "FT platform device",
      "E-mobility CAN data reading",
      "Unique no-casing option",
      "Available in 2 connectivity options",
    ],
    specs: [
      { label: "Category", value: "E-mobility" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FTM305 (LTE Cat M1)" },
      { label: "Fitting", value: "Professional, CAN connection required" },
    ],
    in_the_box: ["FTC305 unit", "CAN connection kit", "Travio app access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["Electric vehicles", "Car sharing and rental fleets"],
    connectivity: ["4G LTE", "GPS", "CAN"],
    tags: ["ev", "e-mobility", "can", "battery health"],
  }),

  // ------------------------------------------------- vans and 4x4
  device({
    slug: "teltonika-fmc130-advanced",
    name: "Teltonika FMC130",
    model: "FMC130",
    teltonikaCategory: "advanced",
    subtitle: "Advanced tracking with CAN adapter support",
    category_id: byId("connected-vans-4x4"),
    short_description:
      "The workhorse. Position, driving behaviour and, with a CAN adapter, the vehicle's own fuel and mileage data.",
    description:
      "Another of Teltonika's best sellers, and the device most often specified for working vehicles. Their listing names CAN adapter support, accurate fuel usage control and extensive remote monitoring.\n\nThe reason it suits a van rather than a car is that a van costs money to run, and the questions are about fuel, idling and how it was driven, not only about where it went. With a CAN adapter it reads those from the vehicle rather than inferring them.",
    features: [
      "Extensive remote monitoring possibilities",
      "CAN adapter support",
      "Accurate fuel usage control",
      "Available in 3 connectivity options",
    ],
    specs: [
      { label: "Category", value: "Advanced" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FMM130 (LTE Cat M1), FMB130 (2G)" },
      { label: "Fitting", value: "Professional, hardwired" },
    ],
    in_the_box: ["FMC130 unit", "Fitting loom", "Travio platform access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["Vans", "4x4 and pickups", "Light commercial"],
    connectivity: ["4G LTE", "GPS", "Bluetooth", "CAN"],
    tags: ["can", "fuel", "driving behaviour", "bestseller", "fleet"],
    is_featured: true,
  }),

  device({
    slug: "teltonika-fmc250-can",
    name: "Teltonika FMC250",
    model: "FMC250",
    teltonikaCategory: "can-data",
    subtitle: "Built-in CAN reading, sealed against dust and water",
    category_id: byId("connected-vans-4x4"),
    short_description:
      "Reads CAN data without an external adapter, in a casing Teltonika build for dust and water. For vehicles that work outdoors.",
    description:
      "Where the FMC130 takes a CAN adapter, the FMC250 has the CAN reading chip built in, which means one box and one fitting rather than two. Teltonika's listing names protection against dust and water, the built-in CAN bus data reading chip, and a published list of supported vehicles and data.\n\nThat supported vehicle list is worth checking before ordering: CAN data availability varies by make, model and year, and we will check yours against it before fitting rather than after.",
    features: [
      "Protection against dust and water",
      "Built-in CAN bus data reading chip",
      "Supported vehicle and data list",
      "Available in 2 connectivity options",
    ],
    specs: [
      { label: "Category", value: "CAN data" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FMM250 (LTE Cat M1)" },
      { label: "Fitting", value: "Professional, CAN connection required" },
    ],
    in_the_box: ["FMC250 unit", "CAN connection kit", "Travio platform access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["Vans", "Tippers and flatbeds", "4x4 and pickups"],
    connectivity: ["4G LTE", "GPS", "CAN"],
    tags: ["can", "sealed", "commercial", "fleet"],
  }),

  // ------------------------------------------------- leisure
  device({
    slug: "teltonika-atc774-asset",
    name: "Teltonika ATC774",
    model: "ATC774",
    teltonikaCategory: "assets-workforce",
    subtitle: "Battery tracking for things with no power supply",
    category_id: byId("connected-leisure"),
    short_description:
      "Self-contained and battery powered, so it goes on a caravan or a trailer that has nothing to wire into. Several tracking modes to trade reporting against battery life.",
    description:
      "A caravan has no ignition feed and a trailer often has no electrics at all, which rules out every hardwired tracker on this page. The ATC774 is Teltonika's long-life asset device: their listing names long-term operation, flexible battery options and various tracking modes.\n\nThose tracking modes are the whole trick. Reporting once a day uses a fraction of the battery that reporting every minute does, so a device can sit through a winter and still have life in it, then report often once it starts moving. We set the mode to match how the vehicle is actually used.",
    features: [
      "Long-term operation",
      "Flexible battery options",
      "Various tracking modes",
      "Available in 2 connectivity options",
    ],
    specs: [
      { label: "Category", value: "Assets & workforce" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "ATM774 (LTE Cat M1)" },
      { label: "Power", value: "Self-contained battery, no vehicle power needed" },
      { label: "Fitting", value: "Self-fit, concealed on the vehicle" },
    ],
    in_the_box: ["ATC774 unit", "Mounting kit", "Travio app access"],
    fitting_type: "self-fit",
    vehicle_types: ["Caravans", "Trailers", "Motorhomes", "Plant and equipment"],
    connectivity: ["4G LTE", "GPS"],
    tags: ["battery", "self-fit", "asset", "caravan", "trailer", "no wiring"],
    is_featured: true,
  }),

  device({
    slug: "teltonika-ftc164-autonomous",
    name: "Teltonika FTC164",
    model: "FTC164",
    teltonikaCategory: "advanced",
    subtitle: "Up to 150 days autonomous, in an IP69K casing",
    category_id: byId("connected-leisure"),
    short_description:
      "Teltonika state up to 150 days of autonomous usage and an IP69K-rated waterproof casing. For a motorhome that is stored outdoors all winter.",
    description:
      "Two of Teltonika's own headline claims make this the device for stored leisure vehicles: up to 150 days of autonomous usage, and an IP69K-rated waterproof casing. IP69K is the rating for high-pressure, high-temperature washdown, which is a good deal more than a vehicle in a field requires.\n\nIt also offers flexible pinout usage, so it can be wired into the vehicle where there is power to be had and fall back to its own battery when there is not. That suits a motorhome, which has a habit of being disconnected for months and then driven across a continent.",
    features: [
      "Up to 150 days of autonomous usage",
      "IP69K-rated waterproof casing",
      "Flexible pinout usage",
      "Available in 2 connectivity options",
    ],
    specs: [
      { label: "Category", value: "Advanced" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FTM164 (LTE Cat M1)" },
      { label: "Ingress protection", value: "IP69K, as stated by Teltonika" },
      { label: "Autonomous operation", value: "Up to 150 days, as stated by Teltonika" },
      { label: "Fitting", value: "Self-fit or professional, wired or standalone" },
    ],
    in_the_box: ["FTC164 unit", "Mounting kit", "Travio app access"],
    fitting_type: "self-fit",
    vehicle_types: ["Motorhomes", "Caravans", "Plant and equipment", "Boats and trailers"],
    connectivity: ["4G LTE", "GPS"],
    tags: ["battery", "waterproof", "ip69k", "motorhome", "long life"],
  }),

  // ------------------------------------------------- motorcycles
  device({
    slug: "teltonika-ftc965-moto",
    name: "Teltonika FTC965",
    model: "FTC965",
    teltonikaCategory: "basic",
    subtitle: "Sealed to IP69K, small enough to hide on a bike",
    category_id: byId("connected-motorcycles"),
    short_description:
      "An IP69K-rated casing and Bluetooth 5.4 in a compact unit. A bike lives outdoors and has nowhere dry to put anything.",
    description:
      "Fitting a tracker to a motorcycle is a different problem from fitting one to a car: there is almost no space, nothing is dry, and anywhere you can reach easily a thief can reach too. Teltonika list this device with an IP69K-rated waterproof casing and Bluetooth 5.4.\n\nWe fit these ourselves on bikes, because concealment is most of the value and a visible tracker on a motorcycle is simply an invitation.",
    features: ["FT platform device", "IP69K-rated waterproof casing", "Bluetooth® 5.4"],
    specs: [
      { label: "Category", value: "Basic" },
      { label: "Connectivity", value: "4G" },
      { label: "Ingress protection", value: "IP69K, as stated by Teltonika" },
      { label: "Bluetooth", value: "5.4, as stated by Teltonika" },
      { label: "Fitting", value: "Professional, concealed" },
    ],
    in_the_box: ["FTC965 unit", "Fitting kit", "Travio app access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["Motorcycles", "Scooters", "Quads"],
    connectivity: ["4G LTE", "GPS", "Bluetooth"],
    tags: ["motorcycle", "waterproof", "ip69k", "concealed"],
  }),

  // ------------------------------------------------- HGV and plant
  device({
    slug: "teltonika-fmc650-professional",
    name: "Teltonika FMC650",
    model: "FMC650",
    teltonikaCategory: "professional",
    subtitle: "Tachograph download and heavy vehicle CAN",
    category_id: byId("connected-plant-hgv"),
    short_description:
      "Teltonika's professional tier: remote tachograph download, heavy vehicle and machinery CAN data, and a separate GNSS module for reliable global coverage.",
    description:
      "This is the device for operators with a legal obligation rather than a worry. Teltonika name remote download of tachograph files and live data, CAN data reading from heavy vehicles and special machinery, and reliable global coverage with a separate GNSS module.\n\nRemote tachograph download is the feature that pays for itself: it removes the job of physically visiting each vehicle to pull driver and vehicle files within the required intervals. If you run lorries, this is the one to talk to us about, and it is a conversation rather than a basket purchase.",
    features: [
      "Reliable global coverage and separate GNSS module",
      "Remote download of tachograph files and live data",
      "CAN data reading from heavy vehicles and special machinery",
      "Available in 2 connectivity options",
    ],
    specs: [
      { label: "Category", value: "Professional" },
      { label: "Connectivity", value: "4G" },
      { label: "Other radio options", value: "FMM650 (LTE Cat M1)" },
      { label: "Tachograph", value: "Remote file download and live data" },
      { label: "Fitting", value: "Professional, tachograph connection required" },
    ],
    in_the_box: ["FMC650 unit", "Tachograph and CAN looms", "Travio platform access"],
    installation_required: true,
    fitting_type: "professional",
    vehicle_types: ["HGV", "Plant and machinery", "Agricultural vehicles"],
    connectivity: ["4G LTE", "GPS", "CAN", "Tachograph"],
    tags: ["hgv", "tachograph", "can", "compliance", "fleet"],
  }),
];
