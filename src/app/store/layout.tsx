import type { Metadata } from "next";
import { Suspense } from "react";
import { StoreShell } from "@/components/store/StoreShell";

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
    <StoreShell>
      <Suspense>{children}</Suspense>
    </StoreShell>
  );
}
