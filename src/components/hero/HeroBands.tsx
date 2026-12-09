import Link from 'next/link';
import { HERO_BANDS } from './bands';

/**
 * Copy written for the fleet audience: the buyer runs vans and jobs,
 * not a supercar on a driveway.
 * Band peaks come from bands.ts, which carries the measured values.
 */
const COPY: Record<string, React.ReactNode> = {
  b1: <Line>Your vehicles are out there tonight.</Line>,
  b2: <Line>Spread across routes and roadsides you cannot see.</Line>,
  b3: <Line>You can see every one of them.</Line>,
  b4: (
    <Line>
      Live location, connected cameras and driver checks, in one place.
    </Line>
  ),
  b5: (
    <>
      <h1 className="hero-line hero-copy">
        <Mask>Fleet management</Mask>
        <Mask>that never looks away.</Mask>
      </h1>
      <p className="hero-lead hero-copy">
        Travio gives UK businesses live vehicle tracking, connected dash cams,
        driver checks and job management in a single platform.
      </p>
      <div className="hero-cta mt-9 flex flex-wrap items-center gap-5">
        <Link
          href="/get-quote"
          className="inline-flex items-center rounded-[2px] bg-av-accent px-7 py-3.5 text-[0.95rem] font-light text-av-abyss transition-colors duration-200 hover:bg-av-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-av-accent"
        >
          Get a quote
        </Link>
        <Link
          href="/book-demo"
          className="hero-copy border-b border-av-line-strong pb-1 text-[0.95rem] font-light text-av-ivory transition-colors duration-200 hover:border-av-ivory"
        >
          Book a demo
        </Link>
      </div>
    </>
  ),
};

function Mask({ children }: { children: React.ReactNode }) {
  return (
    <span className="hero-mask">
      <span>{children}</span>
    </span>
  );
}

function Line({ children }: { children: React.ReactNode }) {
  return (
    <p className="hero-line hero-copy">
      <Mask>{children}</Mask>
    </p>
  );
}

export function HeroBands() {
  return (
    <>
      {HERO_BANDS.map((band, i) => (
        <div
          key={band.id}
          data-band={band.id}
          data-live={i === HERO_BANDS.length - 1 ? 'true' : undefined}
          data-anchor={band.anchor}
          data-first={i === 0 ? 'true' : undefined}
          className="hero-band"
          style={{ ['--peak' as string]: band.peak }}
        >
          <div>{COPY[band.id]}</div>
        </div>
      ))}
    </>
  );
}
