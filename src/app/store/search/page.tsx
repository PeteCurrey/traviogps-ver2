import type { Metadata } from "next";
import { CatalogView } from "@/components/store/CatalogView";

export const metadata: Metadata = {
  title: "Search the store",
  description:
    "Search Travio's full range of GPS trackers, dash cams, fleet hardware, accessories and monitoring plans.",
  robots: { index: false, follow: true },
};

export default function StoreSearchPage() {
  return (
    <CatalogView
      mode="search"
      heading="Everything in the store"
      description="Filter by how it is fitted, insurance approval, vehicle and price. Every product says plainly whether a subscription is required."
    />
  );
}
