import type { Metadata } from "next";
import { StoreHome } from "@/components/store/StoreHome";

export const metadata: Metadata = {
  title: "Store | Thatcham Trackers, Dash Cams & Monitoring | Travio",
  description:
    "The Travio store: Thatcham S5 and S7 trackers, 4K dash cams, fleet hardware, accessories and 24/7 UK monitoring. Nationwide fitting included.",
  alternates: { canonical: "/store" },
  openGraph: {
    title: "Travio Store | Thatcham Trackers, Dash Cams & Monitoring",
    description:
      "Insurance-approved trackers, evidence-grade cameras and the monitoring behind them. Fitted at your door, usually within 48 hours.",
    type: "website",
  },
};

export default function StorePage() {
  return <StoreHome />;
}
