import { Measurement } from "@/components/Measurement";
import { pageSeo, SITE_URL } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "@fontsource-variable/inter";
import "@fontsource-variable/sora";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "../globals.css";
import { LOCALES, dirOf, isLocale, localePath } from "@/lib/i18n";
import { getDict } from "@/lib/i18n/dicts";
import { I18nProvider } from "@/lib/i18n/client";


export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: "%s · BleuSIM" },
    description: t.meta.description,
    ...pageSeo(lang, "/"),
    openGraph: { siteName: "BleuSIM", type: "website", locale: lang },
    icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/brand/icon-32.png", type: "image/png", sizes: "32x32" }, { url: "/brand/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/apple-touch-icon.png" },
  };
}
export const viewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} dir={dirOf(lang)} data-theme="light">
      <body className="min-h-dvh bg-white text-ice-900"><I18nProvider locale={lang} t={getDict(lang)}>{children}</I18nProvider><Measurement /></body>
    </html>
  );
}
