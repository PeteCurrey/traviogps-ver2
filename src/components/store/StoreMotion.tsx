"use client";

/**
 * The store's motion layer.
 *
 * Everything scroll-driven in the store goes through ScrollTrigger, never
 * IntersectionObserver, so entrances, pausing and reduced motion are all
 * decided in one place and revert cleanly on route changes.
 *
 * Markup opts in with data attributes:
 *   data-reveal         opacity and a 24px rise, staggered across a group
 *   data-reveal-media   a clip reveal for imagery
 *   data-hairline       a 1px rule that draws across as its section arrives
 *   data-split          a heading whose lines rise inside a mask
 *   data-living         a section whose whisper-level animation pauses off-screen
 *
 * Two things about a shop make this different from a static page, and both are
 * handled by re-arming rather than by a one-off pass at mount:
 *
 *   1. Most of the page arrives after the first render. The catalogue loads,
 *      filters re-query it, "load more" appends to it. Anything built after
 *      the triggers were created would otherwise sit at its pre-animation
 *      state forever, which is how a grid of products ends up invisible.
 *   2. Content already in view when a trigger is built has to play straight
 *      away. Each group is a tween with its own ScrollTrigger rather than a
 *      ScrollTrigger.batch, because a batch only fires onEnter on a state
 *      change and so skips everything above the fold.
 *
 * Without JavaScript, or under prefers-reduced-motion, none of the
 * pre-animation states apply and the page is complete as it stands.
 */

import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

const ARMED = "(prefers-reduced-motion: no-preference)";

export function StoreMotion({ children }: { children: React.ReactNode }) {
  const scope = useRef<HTMLDivElement>(null);

  // SplitText rewrites headings into per-line spans and the entrance tweens
  // write inline styles. Doing either while React is still hydrating makes the
  // two trees disagree, so motion waits for a commit and then for two painted
  // frames before it touches anything.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setHydrated(true));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, []);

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
      if (!hydrated) return;
      const mm = gsap.matchMedia();

      mm.add(ARMED, () => {
        const root = scope.current;
        if (!root) return;

        // Each element is armed once, however many times the page re-renders.
        const seen = new WeakSet<Element>();
        const splits: SplitText[] = [];
        const triggers: ScrollTrigger[] = [];

        /**
         * Arriving takes the attribute off the element, which is what removes
         * the pre-animation state. Clearing the inline styles alone would hand
         * it straight back to that CSS rule and hide it again. It also drops
         * the will-change hint and stops hover transitions lagging behind a
         * stagger.
         */
        const settle = (group: HTMLElement[], attr: string) => {
          group.forEach((el) => el.removeAttribute(attr));
          gsap.set(group, { clearProps: "all" });
        };

        /** Unarmed elements, grouped by the parent they share. */
        const newGroups = (selector: string) => {
          const groups = new Map<Element, HTMLElement[]>();
          root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
            if (seen.has(el)) return;
            seen.add(el);
            const key = el.parentElement ?? root;
            const list = groups.get(key);
            if (list) list.push(el);
            else groups.set(key, [el]);
          });
          return [...groups.values()];
        };

        const newOnes = (selector: string) =>
          [...root.querySelectorAll<HTMLElement>(selector)].filter((el) => {
            if (seen.has(el)) return false;
            seen.add(el);
            return true;
          });

        const arm = () => {
          newGroups("[data-reveal]").forEach((group) => {
            const t = gsap.to(group, {
              opacity: 1,
              y: 0,
              duration: 0.7,
              ease: "expo.out",
              stagger: 0.08,
              onComplete: () => settle(group, "data-reveal"),
              scrollTrigger: { trigger: group[0], start: "top 88%", once: true },
            });
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });

          newGroups("[data-reveal-media]").forEach((group) => {
            const t = gsap.to(group, {
              opacity: 1,
              clipPath: "inset(0 0 0% 0)",
              duration: 1.4,
              ease: "expo.out",
              stagger: 0.1,
              onComplete: () => settle(group, "data-reveal-media"),
              scrollTrigger: { trigger: group[0], start: "top 90%", once: true },
            });
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });

          // Self-drawing hairlines, scrubbed so they track the scroll.
          newOnes("[data-hairline]").forEach((el) => {
            const t = gsap.to(el, {
              scaleX: 1,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top 92%", end: "top 55%", scrub: 0.6 },
            });
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });

          // Masked line rise for display headings. Split once, reverted on
          // cleanup, with aria set so screen readers get the sentence rather
          // than a list of lines.
          newOnes("[data-split]").forEach((el) => {
            const split = SplitText.create(el, {
              type: "lines",
              mask: "lines",
              linesClass: "sline",
              aria: "auto",
            });
            splits.push(split);
            const t = gsap.from(split.lines, {
              yPercent: 110,
              duration: 1,
              ease: "expo.out",
              stagger: 0.09,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
            if (t.scrollTrigger) triggers.push(t.scrollTrigger);
          });

          // Whisper-level loops run only while their section is on screen.
          newOnes("[data-living]").forEach((el) => {
            triggers.push(
              ScrollTrigger.create({
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                onToggle: (self) => el.classList.toggle("section-offscreen", !self.isActive),
              })
            );
          });
        };

        arm();

        // The catalogue loads, filters re-query it and "load more" appends to
        // it, so the page keeps growing. Watching for added nodes (not for
        // visibility, which stays ScrollTrigger's job) arms each new piece.
        let frame = 0;
        const observer = new MutationObserver(() => {
          cancelAnimationFrame(frame);
          frame = requestAnimationFrame(() => {
            arm();
            ScrollTrigger.refresh();
          });
        });
        observer.observe(root, { childList: true, subtree: true });

        // Late fonts and images shift layout, which moves every trigger.
        const refresh = () => ScrollTrigger.refresh();
        document.fonts?.ready.then(refresh);
        window.addEventListener("load", refresh);

        return () => {
          observer.disconnect();
          cancelAnimationFrame(frame);
          window.removeEventListener("load", refresh);
          triggers.forEach((t) => t.kill());
          splits.forEach((s) => s.revert());
        };
      });

      return () => mm.revert();
    },
    { scope, dependencies: [hydrated] }
  );

  return <div ref={scope}>{children}</div>;
}
