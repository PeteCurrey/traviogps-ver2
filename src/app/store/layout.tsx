import type { Metadata } from "next";
import { Suspense } from "react";
import { StoreShell } from "@/components/store/StoreShell";
import "./store-system.css";

export const metadata: Metadata = {
  title: {
    default: "Store | Thatcham Trackers, Dash Cams & Monitoring | Travio",
    template: "%s | Travio Store",
  },
  description:
    "Buy Thatcham-approved GPS trackers, dash cams, fleet hardware and 24/7 monitoring plans. Fitted by Travio engineers, usually within 48 hours.",
};

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* With scripts off nothing can animate, so nothing stays hidden. */}
      <noscript>
        <style>{`.store-system [data-reveal],.store-system [data-reveal-media],.store-system [data-hairline]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
      </noscript>
      {/* The boundary wraps the shell rather than sitting inside it, so the
          whole store subtree hydrates as one. With the boundary inside, the
          motion layer's effect ran while the page below it was still
          hydrating, and GSAP rewrote nodes React had not finished with. */}
      <Suspense>
        <StoreShell>{children}</StoreShell>
      </Suspense>
    </>
  );
}
