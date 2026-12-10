import type { Metadata } from "next";
import { HomePage } from "@/components/home/HomePage";

export const metadata: Metadata = {
  title: "Travio | Thatcham Approved Vehicle Trackers UK",
  description:
    "Insurer approved GPS trackers for supercars, prestige SUVs, motorhomes and motorcycles. Thatcham S5 and S7, Driver ID, remote immobilisation and a 24/7 UK control centre.",
  openGraph: {
    title: "Travio | Thatcham Approved Vehicle Trackers UK",
    description:
      "Thatcham S5 and S7 trackers with Driver ID, remote immobilisation and a UK control centre that works with the police the moment your vehicle moves without you.",
  },
};

export default function IndexPage() {
  return <HomePage />;
}
