import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Travio | GPS Vehicle Tracking & Fleet Management UK",
  description:
    "Fleet management for UK businesses. Live GPS vehicle tracking, connected HD dash cams, digital driver checks and job management in a single platform.",
  openGraph: {
    title: "Travio | GPS Vehicle Tracking & Fleet Management UK",
    description:
      "Live GPS vehicle tracking, connected dash cams, driver checks and job management for UK business fleets.",
  },
};

export default function IndexPage() {
  return <HomePage />;
}
