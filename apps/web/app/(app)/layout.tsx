import { SITE_URL } from "@/lib/seo";
import { Measurement } from "@/components/Measurement";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "../globals.css";

// Checkout, account, sign-in, orders and the back office are English-only for now (see DECISIONS: i18n scope).
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "BleuSIM", template: "%s · BleuSIM" },
  robots: { index: false, follow: false },
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" }, { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" data-theme="light">
      <body className="min-h-dvh bg-white text-ice-900">{children}<Measurement /></body>
    </html>
  );
}
