"use client";

import { ReactLenis, type LenisRef } from "lenis/react";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Lenis driven from GSAP's ticker: ONE rAF loop, never two.
 *
 * The previous implementation ran its own requestAnimationFrame loop and
 * never told ScrollTrigger where Lenis had scrolled to, so pinned scrubs
 * read stale positions and jittered. Everything below exists to avoid that.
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
    const lenis = ref.current?.lenis;
    if (!lenis) return;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => lenis.raf(time * 1000); // GSAP ticker is seconds
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Late webfonts reflow the page and move every trigger boundary.
    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      gsap.ticker.remove(raf);
      lenis.off("scroll", ScrollTrigger.update);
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
