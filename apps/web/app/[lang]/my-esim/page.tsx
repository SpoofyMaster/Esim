import type { Metadata } from "next";
import { MyEsimView } from "@/components/pay/MyEsimView";
// Payment flow page: client-rendered, never indexed.
export const metadata: Metadata = { title: "Your eSIM", robots: { index: false, follow: false } };
export default function Page() {
  return <MyEsimView />;
}
