import type { Metadata } from "next";
import { OrderView } from "@/components/store/OrderView";

export const metadata: Metadata = {
  title: "Your order",
  description: "Your Travio order status.",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  return <OrderView orderNumber={decodeURIComponent(orderNumber)} />;
}
