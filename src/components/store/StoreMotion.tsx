"use client";

/**
 * The store's motion layer.
 *
 * Everything scroll-driven in the store goes through ScrollTrigger, never
 * IntersectionObserver, so entrances, pausing and reduced motion are all
 * decided in one place and revert cleanly on route changes.
 *
 * Markup opts in with data attributes:
 *   data-reveal         opacity and a 24px rise, batched with a stagger
 *   data-reveal-media   a clip reveal for imagery
 *   data-hairline       a 1px rule that draws across as its section arrives
 *   data-split          a heading whose lines rise inside a mask
 *   data-living         a section whose whisper-level animation pauses off-screen
 *
 * Without JavaScript, or under prefers-reduced-motion, none of the
 * pre-animation states apply and the page is complete as it stands.
 */

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const ARMED = "(prefers-reduced-motion: no-preference)";

export function StoreMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  // Hidden tabs cost nothing: CSS animations and the GSAP timeline both stop.
  useEffect(() => {
    const onVisibility = () => {
      const hidden = document.visibilityState === "hidden";
      document.body.classList.toggle("store-paused", hidden);
      if (hidden) gsap.globalTimeline.pause();
      else gsap.globalTimeline.resume();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.body.classList.remove("store-paused");
      gsap.globalTimeline.resume();
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(ARMED, () => {
        const root = document.documentElement;
        root.dataset.storeMotion = "armed";

        // Entrances. Batched so a grid of cards is one stagger rather than
        // twelve separate tweens, and the props are cleared afterwards so
        // hover transitions never lag behind a stagger.
        const reveals = ScrollTrigger.batch("[data-reveal]", {
          start: "top 88%",
          once: true,
          batchMax: 12,
          onEnter: (els) =>
            gsap.to(els, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "expo.out",
              stagger: 0.08,
              clearProps: "opacity,transform,willChange",
            }),
        });

        const media = ScrollTrigger.batch("[data-reveal-media]", {
          start: "top 90%",
          once: true,
          batchMax: 6,
          onEnter: (els) =>
            gsap.to(els, {
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
              duration: 1.4,
              ease: "expo.out",
              stagger: 0.1,
              clearProps: "clipPath,opacity,willChange",
            }),
        });

        // Self-drawing hairlines, scrubbed so they track the scroll.
        const hairlines = gsap.utils.toArray<HTMLElement>("[data-hairline]").map((el) =>
          gsap.to(el, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.6 },
          })
        );

        // Masked line rise for display headings. Split once, reverted on
        // cleanup, with aria set so screen readers get the sentence.
        const splits: SplitText[] = [];
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          const split = SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "sline",
            aria: "auto",
          });
          splits.push(split);
          gsap.set(el, { opacity: 1 });
          gsap.from(split.lines, {
            yPercent: 110,
            duration: 1,
            ease: "expo.out",
            stagger: 0.09,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        // Whisper-level loops run only while their section is on screen.
        const living = gsap.utils.toArray<HTMLElement>("[data-living]").map((el) =>
          ScrollTrigger.create({
            trigger: el,
            start: "top bottom",
            end: "bottom top",
            onToggle: (self) => el.classList.toggle("section-offscreen", !self.isActive),
          })
        );

        // Late fonts and images shift layout, which moves every trigger.
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);
        window.addEventListener("load", refresh);

        return () => {
          window.removeEventListener("load", refresh);
          reveals.forEach((t) => t.kill());
          media.forEach((t) => t.kill());
          hairlines.forEach((t) => t.scrollTrigger?.kill());
          living.forEach((t) => t.kill());
          splits.forEach((s) => s.revert());
          delete root.dataset.storeMotion;
        };
      });

      return () => mm.revert();
    },
    { scope }
  );

  return <div ref={scope}>{children}</div>;
}

/**
 * The script that arms motion before first paint, so there is no flash of
 * fully-visible content that then jumps back to its pre-animation state.
 */
export const STORE_MOTION_BOOT = `try{if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches){document.documentElement.dataset.storeMotion='armed'}}catch(e){}`;
