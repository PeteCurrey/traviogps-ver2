import Link from 'next/link';
import { HERO_BANDS } from './bands';

/**
 * Copy written for the private owner, because the film is their story:
 * it opens on a sleeping city, drops to a suburban street before dawn and
 * closes on one car behind its own gates. A fleet read (vans, routes,
 * depots) had nothing on screen to stand on.
 * Band peaks come from bands.ts, which carries the measured values.
 */
const COPY: Record<string, React.ReactNode> = {
  b1: <Line>Your car is asleep on the drive.</Line>,
  b2: <Line>Somebody is out looking for one like it.</Line>,
  b3: <Line>It answers to you, and to nobody else.</Line>,
  b4: (
    <Line>
      Thatcham approved tracking, Driver ID and remote immobilisation.
    </Line>
  ),
  b5: (
    <>
      <h1 className="hero-line hero-copy">
        <Mask>Protection</Mask>
        <Mask>that never looks away.</Mask>
      </h1>
      <p className="hero-lead hero-copy">
        Travio protects supercars, prestige SUVs, motorhomes and motorcycles
        with insurer approved trackers and a UK control centre that works
        with the police the moment a vehicle moves without you.
      </p>
      <div className="hero-cta mt-9 flex flex-wrap items-center gap-5">
        <Link
          href="/get-quote"
          className="inline-flex items-center rounded-[2px] bg-av-accent px-7 py-3.5 text-[0.95rem] font-light text-av-abyss transition-colors duration-200 hover:bg-av-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-av-accent"
        >
          Get a quote
        </Link>
        <Link
          href="/products/s5-protection"
          className="hero-copy border-b border-av-line-strong pb-1 text-[0.95rem] font-light text-av-ivory transition-colors duration-200 hover:border-av-ivory"
        >
          Compare S5 and S7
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
