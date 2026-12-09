import type { Metadata } from "next";
import { AccountView } from "@/components/pay/AccountView";
// Customer account (sign-in, eSIMs, BleuSIM credits): client-rendered, never indexed.
export const metadata: Metadata = { title: "My account", robots: { index: false, follow: false } };
export default function Page() {
  return <AccountView />;
}
