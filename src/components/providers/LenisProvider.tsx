"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import type Lenis from "lenis";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Lenis driven from GSAP's ticker: ONE rAF loop, never two.
 *
 * An earlier implementation ran its own requestAnimationFrame loop and never
 * told ScrollTrigger where Lenis had scrolled to, so pinned scrubs read stale
 * positions and jittered. Driving Lenis from the ticker fixes that, but it
 * makes this provider solely responsible for advancing Lenis, because
 * autoRaf is off. If the ticker callback is ever not running, Lenis still
 * captures the wheel and calls preventDefault on it, and the page stops
 * scrolling altogether.
 *
 * That is exactly what happened: the effect read ref.current.lenis once, the
 * instance did not exist yet (ReactLenis creates it in its own effect), the
 * early return fired, and nothing re-ran the effect because `reduced` never
 * changed. The wheel was swallowed and never acted on.
 *
 * So nothing here assumes the instance exists at a particular moment. The
 * ticker callback resolves it through the ref every frame and binds the
 * ScrollTrigger listener the first time it appears.
 */
export function LenisProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<LenisRef>(null);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    if (reduced) return;

    // The instance this effect has already subscribed to, so the listener is
    // bound once per instance rather than once per frame.
    let bound: Lenis | null = null;

    const raf = (time: number) => {
      const lenis = ref.current?.lenis;
      if (!lenis) return; // not mounted yet; try again next frame

      if (lenis !== bound) {
        bound?.off("scroll", ScrollTrigger.update);
        lenis.on("scroll", ScrollTrigger.update);
        bound = lenis;
      }

      lenis.raf(time * 1000); // GSAP ticker counts seconds, Lenis wants ms
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Late webfonts reflow the page and move every trigger boundary.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(raf);
      bound?.off("scroll", ScrollTrigger.update);
      bound = null;
    };
  }, [reduced]);

  // Reduced motion gets native scrolling, with no smoothing layer at all.
  if (reduced) return <>{children}</>;

  return (
    <ReactLenis
      root
      ref={ref}
      options={{ autoRaf: false, lerp: 0.085, smoothWheel: true, wheelMultiplier: 1 }}
    >
      {children}
    </ReactLenis>
  );
}
