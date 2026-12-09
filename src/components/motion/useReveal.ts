"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Section entrance reveals, in the house vocabulary.
 *
 * Mark elements with data-reveal:
 *   data-reveal            fade and rise, the default for most blocks
 *   data-reveal="line"     masked line rise, for display headings
 *   data-reveal="snap"     precision snap, short travel and no fade tail
 *
 * Two things this deliberately gets right:
 *
 * 1. It runs in a layout effect (via useGSAP), not useEffect. A plain
 *    useEffect fires after paint, so the browser shows the element at full
 *    opacity for one frame before GSAP hides it, which reads as a flash.
 *
 * 2. Under prefers-reduced-motion it never hides anything. The elements keep
 *    their composed final state and no animation is created at all, which is
 *    what the design package asks for.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      // Composed final state. Nothing is hidden, so nothing can get stuck.
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const targets = gsap.utils.toArray<HTMLElement>("[data-reveal]", root);
      if (!targets.length) return;

      const groups: Record<string, HTMLElement[]> = {};
      targets.forEach((el) => {
        const kind = el.dataset.reveal || "fade";
        (groups[kind] ||= []).push(el);
      });

      const common = {
        ease: "power3.out",
        stagger: 0.09,
        scrollTrigger: { trigger: root, start: "top 82%", once: true },
      } as const;

      if (groups.fade?.length)
        gsap.fromTo(
          groups.fade,
          { opacity: 0, y: 28 },
          { opacity: 1, y: 0, duration: 0.7, ...common }
        );

      if (groups.line?.length)
        gsap.fromTo(
          groups.line,
          { opacity: 0, yPercent: 110 },
          { opacity: 1, yPercent: 0, duration: 0.9, ...common }
        );

      if (groups.snap?.length)
        gsap.fromTo(
          groups.snap,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.34, ease: "power2.out",
            stagger: 0.045,
            scrollTrigger: { trigger: root, start: "top 82%", once: true } }
        );
    },
    { scope: ref }
  );

  return ref;
}
