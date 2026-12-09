import type { Metadata } from "next";
import { GetQuotePage } from "@/components/pages/GetQuotePage";

export const metadata: Metadata = {
  title: "Get a Fleet Quote | Travio",
  description:
    "Tell us about your fleet and a UK based specialist will come back to you with a price for vehicle tracking, dash cams, driver checks and job management.",
};

export default function GetQuotePageRoute() {
  return <GetQuotePage />;
}
