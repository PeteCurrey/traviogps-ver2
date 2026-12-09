import type { Metadata } from "next";
import { OrderView } from "@/components/store/OrderView";

export const metadata: Metadata = {
  title: "Track an order",
  description:
    "Track a Travio order with your order number and email address — fitting dates, dispatch and delivery tracking.",
  robots: { index: false, follow: true },
};

export default function OrderLookupPage() {
  return <OrderView />;
}
