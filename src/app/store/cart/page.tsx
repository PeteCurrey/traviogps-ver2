import type { Metadata } from "next";
import { CartView } from "@/components/store/CartView";

export const metadata: Metadata = {
  title: "Your basket",
  description: "Review your Travio basket before checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return <CartView />;
}
