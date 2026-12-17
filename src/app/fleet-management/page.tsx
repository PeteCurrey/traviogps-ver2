import type { Metadata } from "next";
import { FleetPage } from "@/components/pages/FleetPage";

export const metadata: Metadata = {
  title: "Fleet Vehicle Tracking | Vans, HGVs & Plant | Travio",
  description:
    "GPS tracking for UK business fleets: Teltonika hardware specified per vehicle, fitted at your depot by our own engineers, with 24/7 UK monitoring and tachograph download.",
};

export default function Page() {
  return <FleetPage />;
}
