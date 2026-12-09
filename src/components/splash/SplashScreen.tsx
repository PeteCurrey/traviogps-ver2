"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TravioLogo } from "@/components/layout/TravioLogo";

/**
 * The opening mark. Shown once per browsing session, so a visitor moving
 * around the site does not sit through it on every navigation.
 *
 * It must never hold the page hostage: the hero film begins downloading
 * underneath while this plays, and the whole thing is skipped outright
 * under prefers-reduced-motion.
 */
export function SplashScreen({ onComplete }: { onComplete?: () => void }) {
  const [phase, setPhase] = useState<"hidden" | "in" | "out">("hidden");

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const seen = sessionStorage.getItem("travio-splash") === "1";

    if (reduced || seen) {
      onComplete?.();
      return;
    }

    sessionStorage.setItem("travio-splash", "1");
    document.documentElement.dataset.splash = "on";
    setPhase("in");

    const toOut = setTimeout(() => setPhase("out"), 2000);
    const done = setTimeout(() => {
      document.documentElement.removeAttribute("data-splash");
      setPhase("hidden");
      onComplete?.();
    }, 2800);

    return () => {
      clearTimeout(toOut);
      clearTimeout(done);
      document.documentElement.removeAttribute("data-splash");
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "hidden" && (
        <motion.div
          key="splash"
          role="presentation"
          aria-hidden="true"
          className="fixed inset-0 z-[100] flex items-center justify-center bg-av-abyss"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === "out" ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            >
              <TravioLogo size="lg" />
            </motion.div>

            <motion.div
              className="mt-6 h-px bg-av-accent"
              initial={{ width: 0 }}
              animate={{ width: 120 }}
              transition={{ duration: 0.7, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            />

            <motion.p
              className="mt-4 text-[10px] font-light uppercase tracking-[0.3em] text-av-mist"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              Vehicle Security
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
