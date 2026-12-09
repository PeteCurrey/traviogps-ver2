'use client';

import { useCallback, useRef } from 'react';
import { gsap, ScrollTrigger } from '@/lib/gsap';

/**
 * The scrub: a frame-rate-independent lerp driven from ScrollTrigger
 * progress, running on GSAP's ticker and resting the moment it converges.
 *
 * Never add `scrub:` on top of this. Lenis already smooths the wheel and
 * this loop IS the scrub; stacking the two reads as mush.
 */
const K = 0.2;          // smoothing per 60fps frame
const EPSILON = 0.0005; // converged closely enough to stop the ticker

export function useFilmDrive(render: (p: number) => void) {
  const target = useRef(0);
  const shown = useRef(0);
  const running = useRef(false);
  const onScreen = useRef(false);

  // Held in a ref so add/remove always act on the SAME function object.
  // Closing over `tick` directly made `stop` capture a stale one and leak
  // the ticker on re-render.
  const tickRef = useRef<((t: number, dt: number) => void) | null>(null);
  const renderRef = useRef(render);
  renderRef.current = render;

  /**
   * Stop the loop, having first SNAPPED to the target.
   *
   * Stopping mid-lerp froze the film short of its ending: scrolling quickly
   * past the section fired onToggle(false) while `shown` was still
   * travelling, so the ticker was removed and the last ~0.4s never played.
   * Settling first guarantees the final frame is the one left on screen.
   */
  const stop = useCallback((settle = true) => {
    if (settle && shown.current !== target.current) {
      shown.current = target.current;
      renderRef.current(shown.current);
    }
    if (!running.current) return;
    running.current = false;
    if (tickRef.current) gsap.ticker.remove(tickRef.current);
  }, []);

  const wake = useCallback(() => {
    if (running.current || !onScreen.current || !tickRef.current) return;
    running.current = true;
    gsap.ticker.add(tickRef.current);
  }, []);

  if (!tickRef.current) {
    tickRef.current = (_t: number, deltaTime: number) => {
      const dt = Math.min(100, deltaTime);
      // normalised to 60fps so 120Hz and 60Hz screens feel identical
      shown.current += (target.current - shown.current) * (1 - Math.pow(1 - K, dt / 16.667));
      if (Math.abs(target.current - shown.current) < EPSILON) {
        shown.current = target.current;
        running.current = false;
        if (tickRef.current) gsap.ticker.remove(tickRef.current);
      }
      renderRef.current(shown.current);
    };
  }

  const attach = useCallback((filmEl: HTMLElement) => {
    const st = ScrollTrigger.create({
      trigger: filmEl,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: self => { target.current = self.progress; wake(); },
      onToggle: self => {
        onScreen.current = self.isActive;
        if (self.isActive) wake(); else stop();   // stop() settles first
      },
    });

    // Paint once, synchronously, from the trigger's real state.
    // onToggle does not reliably fire for a trigger that is ALREADY active
    // at creation, which left every band at opacity 0 above the fold.
    onScreen.current = st.isActive;
    target.current = st.progress;
    shown.current = st.progress;
    renderRef.current(st.progress);

    return () => { st.kill(); stop(); };
  }, [wake, stop]);

  return { attach };
}
