"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CalendarCheck,
  ClipboardCheck,
  Fuel,
  Gauge,
  IdCard,
  MapPin,
  PhoneCall,
  Radio,
  ShieldCheck,
  Truck,
  Wrench,
} from "lucide-react";
import { PageWrapper } from "@/components/layout/PageWrapper";
import { Button } from "@/components/ui/button";

/**
 * The fleet page.
 *
 * Content lives here rather than in `usePageContent` on purpose. The CMS
 * defaults for `fleet_mgmt_*` are generic platform boilerplate that could
 * describe any telematics supplier, and the `page_content` table does not
 * exist in production anyway, so nobody can edit them. Specific claims that
 * are true of Travio are worth more than editable ones that are true of
 * everybody.
 *
 * Nothing here states a figure we cannot stand behind: no savings
 * percentages, no customer counts, no per-vehicle price. Fleet pricing depends
 * on vehicle count, contract length and which hardware, so it routes to a
 * quote instead of inventing a number.
 */

/** The hardware, described by the job rather than by the spec sheet. */
const HARDWARE = [
  {
    model: "FMC003",
    slug: "teltonika-fmc003-obd",
    title: "Plug-in, for vehicles that change hands",
    body: "Goes into the OBD port in seconds and reads the vehicle's own mileage and fuel. The right answer for hire vehicles, pool cars and anything leaving the fleet in six months.",
    icon: Radio,
  },
  {
    model: "FMC130",
    slug: "teltonika-fmc130-advanced",
    title: "Hardwired, for the working van",
    body: "Position, driving behaviour and, with a CAN adapter, fuel and mileage from the vehicle rather than estimated from GPS. The default for a van that earns its keep.",
    icon: Truck,
  },
  {
    model: "FMC250",
    slug: "teltonika-fmc250-can",
    title: "Sealed CAN, for vehicles that work outdoors",
    body: "Reads CAN without an external adapter, in a casing built for dust and water. Tippers, flatbeds and anything that spends its life on a site.",
    icon: Gauge,
  },
  {
    model: "FMC650",
    slug: "teltonika-fmc650-professional",
    title: "Tachograph, for lorries",
    body: "Remote download of tachograph files and live data, plus CAN from heavy vehicles and plant. Removes the job of visiting each vehicle to pull driver files.",
    icon: ClipboardCheck,
  },
];

/** What the platform does, in the terms a transport manager uses. */
const PLATFORM = [
  {
    icon: MapPin,
    title: "Where everything is, now",
    body: "Live position for every vehicle on one map, with route history you can replay rather than infer. Geofences on depots, sites and customer addresses.",
  },
  {
    icon: IdCard,
    title: "Who was driving",
    body: "Driver ID by tag or app, so a speeding event, an idle hour or a damaged kerbside wheel attaches to a person rather than to a registration.",
  },
  {
    icon: Fuel,
    title: "What it cost to run",
    body: "Fuel and mileage read from the vehicle on CAN-equipped units, so reconciliation against fuel cards is a comparison rather than an estimate.",
  },
  {
    icon: ClipboardCheck,
    title: "Whether it was checked",
    body: "Digital walk-around checks with photographs and timestamps, kept as the evidence trail an audit asks for.",
  },
  {
    icon: ShieldCheck,
    title: "Whether it is still yours",
    body: "Tamper, unplug and jamming alerts, with the same 24/7 UK control room that watches our private customers' cars.",
  },
  {
    icon: Gauge,
    title: "How it was driven",
    body: "Harsh braking, cornering, acceleration and idling, scored per driver, so coaching is a conversation about data rather than about impressions.",
  },
];

const fade = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
};

export function FleetPage() {
  return (
    <PageWrapper>
      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden pt-32 pb-20 lg:pt-44">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 to-transparent" />
        <div className="container-premium relative">
          <motion.div
            className="max-w-3xl"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-4 text-sm uppercase tracking-[0.3em] text-accent">
              Fleet &amp; Commercial
            </p>
            <h1 className="mb-6 text-display-2 font-light leading-tight text-foreground md:text-display-1">
              Every vehicle accounted for,{" "}
              <span className="text-accent">and every hour it worked.</span>
            </h1>
            <p className="mb-4 max-w-xl text-lg text-muted-foreground">
              Travio fits and monitors tracking for vans, lorries and plant across the UK.
              Our own engineers do the installs, and the same control room that watches a
              customer&rsquo;s supercar watches your yard overnight.
            </p>
            <p className="mb-8 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Hardware is Teltonika, chosen per vehicle rather than one box for the whole
              fleet, because a tipper and a pool car do not need the same thing.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button
                asChild
                size="lg"
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <Link href="/get-quote">Get a fleet quote</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/book-demo">Book a demo</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* -------------------------------------------------------- hardware */}
      <section className="section-padding bg-card/50">
        <div className="container-premium">
          <motion.div className="mb-14 max-w-2xl" {...fade}>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-accent">
              The hardware
            </p>
            <h2 className="mb-4 text-display-3 font-light text-foreground">
              Specified per vehicle, not per fleet
            </h2>
            <p className="text-muted-foreground">
              Most suppliers fit one unit to everything, because one unit is easier to
              stock. The result is a pool car carrying a tachograph-capable device it will
              never use, and a lorry missing the one feature that would have paid for the
              whole system.
            </p>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2">
            {HARDWARE.map((item, i) => (
              <motion.div
                key={item.model}
                {...fade}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl border border-border/50 bg-card p-6 transition-all duration-300 hover:border-accent/30"
              >
                <div className="flex items-start justify-between gap-4">
                  <item.icon className="h-8 w-8 text-accent" />
                  <span className="rounded-full border border-border/60 px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-muted-foreground">
                    {item.model}
                  </span>
                </div>
                <h3 className="mt-4 font-light text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
                <Link
                  href={`/store/p/${item.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm text-accent transition-colors hover:text-accent/80"
                >
                  Specification
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.p
            {...fade}
            className="mt-8 rounded-xl border border-border/50 px-5 py-4 text-sm leading-relaxed text-muted-foreground"
          >
            <strong className="font-normal text-foreground">
              A note on insurance categories.
            </strong>{" "}
            This hardware is not Thatcham approved, and we do not sell it as though it
            were. If a vehicle&rsquo;s policy requires a Thatcham S5 or S7 device, that is
            a different product and we will tell you so rather than fit this and leave you
            to find out at claim time. Ask us and we will say which of your vehicles needs
            which.
          </motion.p>
        </div>
      </section>

      {/* -------------------------------------------------------- platform */}
      <section className="section-padding">
        <div className="container-premium">
          <motion.div className="mb-14 max-w-2xl" {...fade}>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-accent">
              The platform
            </p>
            <h2 className="text-display-3 font-light text-foreground">
              Six questions it answers without you asking anyone
            </h2>
          </motion.div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM.map((item, i) => (
              <motion.div
                key={item.title}
                {...fade}
                transition={{ delay: i * 0.06 }}
                className="rounded-xl border border-border/50 bg-card p-6 transition-all duration-300 hover:border-accent/30"
              >
                <item.icon className="mb-4 h-7 w-7 text-accent" />
                <h3 className="mb-2 font-light text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------- fitting */}
      <section className="section-padding bg-card/50">
        <div className="container-premium grid items-start gap-12 lg:grid-cols-2">
          <motion.div {...fade}>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-accent">Fitting</p>
            <h2 className="mb-4 text-display-3 font-light text-foreground">
              Booked around your working day
            </h2>
            <p className="mb-4 text-muted-foreground">
              A fleet cannot send every vehicle to a workshop on the same Tuesday. Our
              engineers come to your depot, and you pick the dates when you book rather
              than waiting for somebody to ring you back.
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground">
              For a rollout across more than a handful of vehicles we plan it with you:
              batches by site, by shift pattern, or over consecutive mornings so nothing
              is off the road at once.
            </p>
            <Button asChild className="mt-6" variant="outline">
              <Link href="/contact">Plan a rollout</Link>
            </Button>
          </motion.div>

          <motion.ul {...fade} transition={{ delay: 0.1 }} className="space-y-4">
            {[
              {
                icon: CalendarCheck,
                title: "Dates you choose",
                body: "Live engineer availability by area, with morning and afternoon windows, held the moment you order.",
              },
              {
                icon: MapPin,
                title: "At your depot",
                body: "Mainland coverage by postcode area. We tell you up front if yours needs arranging by hand.",
              },
              {
                icon: Wrench,
                title: "Concealed properly",
                body: "Hidden in a different place on each vehicle, so a thief who has seen one of your vans has not seen them all.",
              },
              {
                icon: PhoneCall,
                title: "Confirmed the night before",
                body: "The engineer calls with a two-hour window, so a driver is not waiting half a day.",
              },
            ].map((item) => (
              <li
                key={item.title}
                className="flex items-start gap-4 rounded-xl border border-border/50 bg-card p-5"
              >
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                <div>
                  <p className="font-light text-foreground">{item.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </li>
            ))}
          </motion.ul>
        </div>
      </section>

      {/* --------------------------------------------------------- pricing */}
      <section className="section-padding">
        <div className="container-premium">
          <motion.div className="mx-auto max-w-2xl text-center" {...fade}>
            <p className="mb-3 text-sm uppercase tracking-[0.3em] text-accent">Cost</p>
            <h2 className="mb-4 text-display-3 font-light text-foreground">
              Quoted, not advertised
            </h2>
            <p className="mb-8 text-muted-foreground">
              Fleet pricing turns on vehicle count, which hardware each vehicle needs,
              contract length and whether fitting is phased. A headline per-vehicle figure
              would be true for one fleet and misleading for the rest, so we quote instead.
            </p>
          </motion.div>

          <motion.div
            {...fade}
            className="mx-auto grid max-w-3xl gap-4 text-left sm:grid-cols-3"
          >
            {[
              {
                title: "Always included",
                items: [
                  "Hardware and fitting",
                  "Platform licence per vehicle",
                  "SIM and data",
                  "24/7 UK monitoring",
                ],
              },
              {
                title: "Priced per fleet",
                items: [
                  "Tachograph download",
                  "Camera systems",
                  "Driver ID tags",
                  "API and integrations",
                ],
              },
              {
                title: "Never charged",
                items: [
                  "Support calls",
                  "Software updates",
                  "Moving a unit between vehicles",
                  "Adding a user",
                ],
              },
            ].map((col) => (
              <div
                key={col.title}
                className="rounded-xl border border-border/50 bg-card p-5"
              >
                <p className="mb-3 text-sm font-light text-foreground">{col.title}</p>
                <ul className="space-y-1.5">
                  {col.items.map((item) => (
                    <li key={item} className="text-sm text-muted-foreground">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ------------------------------------------------------------- CTA */}
      <section className="section-padding bg-accent/5">
        <div className="container-premium text-center">
          <h2 className="mb-4 text-display-3 font-light text-foreground">
            Tell us what you run.
          </h2>
          <p className="mx-auto mb-8 max-w-lg text-muted-foreground">
            How many vehicles, what they are, and what you are trying to find out. We will
            come back with the hardware per vehicle and a price for the fleet.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button
              asChild
              size="lg"
              className="bg-accent text-accent-foreground hover:bg-accent/90"
            >
              <Link href="/get-quote">Get a fleet quote</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/book-demo">Book a demo</Link>
            </Button>
          </div>
        </div>
      </section>
    </PageWrapper>
  );
}
