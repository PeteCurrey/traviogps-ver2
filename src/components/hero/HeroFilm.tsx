'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import { gsap, useGSAP } from '@/lib/gsap';
import { useFilmDrive } from './useFilmDrive';
import { createSeeker } from './seek';
import { loadHeroBlob, armWatchdog } from './loadBlob';
import { HERO_BANDS, bandOpacity, bandK, cardsK } from './bands';
import { HeroCards } from '@/components/home/HeroCards';

const FULL  = '(prefers-reduced-motion: no-preference) and (min-width: 1025px) and (pointer: fine)';
const TOUCH = '(prefers-reduced-motion: no-preference) and (max-width: 1024px), (prefers-reduced-motion: no-preference) and (pointer: coarse)';
const STILL = '(prefers-reduced-motion: reduce)';

const DESKTOP_SRC = '/media/hero-scrub.v1.mp4';
const MOBILE_SRC  = '/media/hero-scrub-mobile.v1.mp4';
const POSTER      = '/media/hero-poster.v1.webp';

/** Real byte sizes, filled in after the encode, so the ring is honest from the first chunk. */
const DESKTOP_BYTES = 17961199;
const MOBILE_BYTES  = 3879083;

export function HeroFilm({ children }: { children?: React.ReactNode }) {
  const scope = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ring, setRing] = useState(0);
  const [failed, setFailed] = useState(false);

  // Only writes on change: converged bands cost nothing.
  const cache = useRef<Record<string, { o: number; k: number }>>({});
  const cardsShown = useRef(-1);

  const render = (p: number) => {
    const v = video.current;
    if (v && seeker.current && v.duration) seeker.current.request(p * v.duration);

    // The end cards resolve as the scrub reaches its end.
    const ck = cardsK(p);
    if (Math.abs(cardsShown.current - ck) >= 0.004) {
      cardsShown.current = ck;
      const el = scope.current?.querySelector<HTMLElement>('.hero-cards');
      if (el) {
        el.style.setProperty('--cards-k', String(ck));
        el.style.pointerEvents = ck > 0.96 ? 'auto' : 'none';
      }
    }

    HERO_BANDS.forEach((band, i) => {
      const o = bandOpacity(p, band, i === 0, i === HERO_BANDS.length - 1);
      const k = bandK(p, band, i === 0);
      const prev = cache.current[band.id];
      if (prev && Math.abs(prev.o - o) < 0.008 && Math.abs(prev.k - k) < 0.008) return;
      cache.current[band.id] = { o, k };
      const el = scope.current?.querySelector<HTMLElement>(`[data-band="${band.id}"]`);
      if (!el) return;
      el.style.opacity = String(o);
      el.style.setProperty('--k', String(k));
    });
  };

  const seeker = useRef<ReturnType<typeof createSeeker> | null>(null);
  const { attach } = useFilmDrive(render);

  useGSAP(() => {
    const filmEl = scope.current;
    if (!filmEl) return;

    const mm = gsap.matchMedia();
    mm.add({ full: FULL, touch: TOUCH, still: STILL }, ctx => {
      const { full, touch } = ctx.conditions as Record<string, boolean>;
      const mode = full ? 'full' : touch ? 'touch' : 'still';
      // CSS keys off this attribute only, so CSS and JS can never disagree.
      document.documentElement.dataset.heroMode = mode;

      if (mode === 'still') {
        render(1); // composed final states, and no media is ever requested
        return;
      }

      const v = video.current!;
      const controller = new AbortController();
      const dog = armWatchdog(controller);
      seeker.current = createSeeker(v);
      const detach = attach(filmEl);
      let objectUrl: string | null = null;

      const src   = mode === 'full' ? DESKTOP_SRC : MOBILE_SRC;
      const bytes = mode === 'full' ? DESKTOP_BYTES : MOBILE_BYTES;

      loadHeroBlob(src, bytes, f => { dog.kick(); setRing(f); }, controller.signal)
        .then(url => {
          dog.clear();
          objectUrl = url;
          v.src = url;
          v.addEventListener('canplay', () => v.classList.add('is-ready'), { once: true });
        })
        .catch(() => { dog.clear(); setFailed(true); }); // poster and captions carry on

      return () => {
        controller.abort();
        dog.clear();
        detach();
        seeker.current?.destroy();
        seeker.current = null;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
      };
    }, filmEl);

    return () => mm.revert();
  }, { scope });

  return (
    <section ref={scope} className="hero-film relative" aria-label="Travio">
      <div ref={stage} className="hero-stage sticky top-0 h-[100svh] overflow-hidden">
        {/* fill needs a relative/absolute parent; the stage itself is sticky. */}
        <div className="hero-poster absolute inset-0">
          <Image src={POSTER} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
        <video
          ref={video}
          muted
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          className="hero-video absolute inset-0 h-full w-full object-cover"
        />
        <div className="hero-basescrim absolute inset-0" aria-hidden="true" />
        {children}
        <HeroCards />
        {ring > 0 && ring < 1 && !failed && (
          <div className="hero-ring" style={{ ['--p' as string]: ring }} aria-hidden="true" />
        )}
      </div>
    </section>
  );
}
