import Link from "next/link";

/**
 * The three route cards.
 *
 * Presentational only: it owns no ScrollTrigger. The film drives the
 * reveal through --cards-k (0 to 1) so the cards resolve as the scrub
 * reaches its end, rather than on a trigger of their own that could
 * drift out of step with the footage.
 *
 * The images are stills lifted from the film itself, so the cards land on
 * the frame the viewer has just scrolled through rather than cutting to
 * unrelated fleet photography.
 */
const panels = [
  {
    image: "/media/cards/private-card-s5.webp",
    overline: "Thatcham S5",
    line1: "Supercar",
    line2: "Protection",
    href: "/products/s5-protection",
  },
  {
    image: "/media/cards/private-card-s7.webp",
    overline: "Thatcham S7",
    line1: "Everyday",
    line2: "Protection",
    href: "/products/s7-protection",
  },
  {
    image: "/media/cards/private-card-immobilise.webp",
    overline: "Stop it anywhere",
    line1: "Remote",
    line2: "Immobilisation",
    href: "/products/remote-immobilisation",
  },
];

export function HeroCards() {
  return (
    <div className="hero-cards" aria-label="How Travio protects your vehicle">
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
