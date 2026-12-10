import type { Metadata } from "next";
import { GetQuotePage } from "@/components/pages/GetQuotePage";

export const metadata: Metadata = {
  title: "Get a Tracker Quote | Travio",
  description:
    "Tell us what you drive, what it is worth and where it is kept. A UK specialist will confirm which Thatcham level your insurer needs and price the install.",
};

export default function GetQuotePageRoute() {
  return <GetQuotePage />;
}
