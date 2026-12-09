import Link from "next/link";

/**
 * The three route cards, taken from the live Travio hero.
 *
 * Presentational only: it owns no ScrollTrigger. The film drives the
 * reveal through --cards-k (0 to 1) so the cards resolve as the scrub
 * reaches its end, rather than on a trigger of their own that could
 * drift out of step with the footage.
 */
const panels = [
  {
    image: "/media/cards/fleet-hero-tracking.webp",
    overline: "GPS Tracking",
    line1: "Vehicle",
    line2: "Tracking",
    href: "/vehicle-tracking",
  },
  {
    image: "/media/cards/fleet-hero-dashcam.webp",
    overline: "HD Video",
    line1: "Connected",
    line2: "Dash Cams",
    href: "/dash-cams",
  },
  {
    image: "/media/cards/fleet-manager-about.webp",
    overline: "Complete Control",
    line1: "Fleet",
    line2: "Management",
    href: "/fleet-management",
  },
];

export function HeroCards() {
  return (
    <div className="hero-cards" aria-label="What Travio does">
      {panels.map((panel, i) => (
        <Link
          key={panel.href}
          href={panel.href}
          className="hero-card group"
          style={{ ["--i" as string]: i }}
        >
          <span
            className="hero-card-img"
            style={{ backgroundImage: `url(${panel.image})` }}
            aria-hidden="true"
          />
          <span className="hero-card-scrim" aria-hidden="true" />
          <span className="hero-card-body">
            <span className="hero-card-overline">{panel.overline}</span>
            <span className="hero-card-title hero-copy">
              {panel.line1}
              <br />
              {panel.line2}
            </span>
            <span className="hero-card-cta">Learn more</span>
          </span>
        </Link>
      ))}
    </div>
  );
}
