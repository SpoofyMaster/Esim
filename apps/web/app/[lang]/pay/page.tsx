import type { Metadata } from "next";
import { PayView } from "@/components/pay/PayView";
// Payment flow page: client-rendered, never indexed.
export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: false } };
export default function Page() {
  return <PayView />;
}
