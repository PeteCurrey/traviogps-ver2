/**
 * Caption bands, paced in scroll distance rather than seconds.
 *
 * Each band owns a range of film progress and lives in the footage's calm
 * region. Opacity uses smoothstep at both edges; band one skips the ease-in
 * (it opens assembled on a load ramp) and the last skips the ease-out.
 */
export type Band = {
  id: string;
  a: number;
  b: number;
  /** per-band scrim peak alpha. Deeper where the footage brightens. */
  peak: number;
  /** where the dark region actually is in the footage beneath this band */
  anchor: 'left' | 'end';
  /** true if this band holds to the very end of the film */
  hold?: boolean;
  ramp?: number;
  spread?: number;
};

export const smoothstep = (p: number, e0: number, e1: number) => {
  const t = Math.min(1, Math.max(0, (p - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

export function bandOpacity(p: number, band: Band, isFirst: boolean, isLast: boolean) {
  isLast = isLast && band.hold === true;
  const f = Math.min(0.02, (band.b - band.a) / 3);
  const inEdge = isFirst ? 1 : smoothstep(p, band.a, band.a + f);
  const outEdge = isLast ? 1 : 1 - smoothstep(p, band.b - f, band.b);
  return inEdge * outEdge;
}

/**
 * Assembly progress for a band's entrance.
 *
 * Band one is the exception: it opens ALREADY ASSEMBLED, because its
 * entrance belongs to page load, not to scroll. Driving it from progress
 * would leave it translated 100% down and clipped by its own mask at
 * rest, i.e. an invisible headline above the fold.
 */
export function bandK(p: number, band: Band, isFirst = false) {
  if (isFirst) return 1;
  const ramp = band.ramp ?? Math.min(0.025, (band.b - band.a) * 0.35);
  return Math.min(1, Math.max(0, (p - band.a) / ramp));
}

/**
 * Band 2 carries peak 0.72 rather than the standard 0.62: measurement on
 * segment 1 showed a lit cloud bank drifting into the caption corner by the
 * close of that segment, taking the worst pixel to Y=203.
 */
export const HERO_BANDS: Band[] = [
  { id: 'b1', a: 0.00, b: 0.14, peak: 0.62, anchor: 'left' },
  { id: 'b2', a: 0.19, b: 0.34, peak: 0.72, anchor: 'left' },
  { id: 'b3', a: 0.40, b: 0.54, peak: 0.66, anchor: 'left' },
  { id: 'b4', a: 0.59, b: 0.73, peak: 0.66, anchor: 'left' },
  /**
   * Band 5 anchors lower-right, not upper-left as the package planned.
   * Segment 3 came back mirrored: measured on its final frame, upper-left
   * is YAVG 49 and lower-right is YAVG 22. The copy follows the footage.
   */
  /**
   * Band 5 now RELEASES at 0.90 rather than holding to 1.0: the three
   * route cards take the final frame, so the headline hands over to them
   * instead of sitting underneath them.
   */
  { id: 'b5', a: 0.76, b: 0.90, peak: 0.68, anchor: 'end' },
];

/**
 * How far the end cards have resolved, 0 to 1.
 * They begin as the last band clears and complete just before the film
 * settles, so the hand-off reads as one movement.
 */
export const CARDS_IN = 0.88;
export const CARDS_OUT = 0.985;
export function cardsK(p: number) {
  return smoothstep(p, CARDS_IN, CARDS_OUT);
}

/** deterministic jitter so server and client agree and reloads match */
export const rng = (seed: number) => {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
