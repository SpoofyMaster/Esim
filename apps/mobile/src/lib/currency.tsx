// Display currency (US$, A$, €, £), the same rules as bleusim.com and the shop (BleuSIM_Currency), which recomputes
// every price at checkout. The person's choice is remembered; without one, the currency comes from their country
// (the shop's /web/geo, by IP address), else from the phone's region.
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { SHOP_API } from "@/lib/config";
import { intlLocale, useI18n, type Locale } from "@/i18n";

export interface CurrencyInfo {
  code: string; symbol: string; name: string; mode: "base" | "fixed" | "convert";
  markup: number; fallback: "usd" | "convert"; rate: number | null; decimals?: number; prices?: Record<string, number>;
}
const KEY = "bleusim.currency";
const CACHE = "bleusim.currencyConfig";
const USD: CurrencyInfo = { code: "USD", symbol: "US$", name: "US dollar", mode: "base", markup: 0, fallback: "usd", rate: 1 };
const SYMBOLS: Record<string, string> = { USD: "US$", AUD: "A$", CAD: "CA$", NZD: "NZ$", EUR: "€", GBP: "£", CHF: "CHF", SEK: "kr", JPY: "¥", MXN: "MXN" };
const EURO = ["AT", "BE", "HR", "CY", "EE", "FI", "FR", "DE", "GR", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PT", "SK", "SI", "ES", "AD", "MC", "SM", "VA", "ME", "XK"];
const byCountry = (cc: string) => (EURO.includes(cc) ? "EUR" : ({ AU: "AUD", GB: "GBP", CA: "CAD", CH: "CHF", LI: "CHF", SE: "SEK", JP: "JPY", MX: "MXN" } as Record<string, string>)[cc] ?? "USD");

interface Ctx { code: string; list: CurrencyInfo[]; setCurrency: (c: string) => void }
const Currency = createContext<Ctx>({ code: "USD", list: [USD], setCurrency: () => {} });

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [code, setCode] = useState("USD");
  const [list, setList] = useState<CurrencyInfo[]>([USD]);
  useEffect(() => {
    let alive = true;
    (async () => {
      const cached = await AsyncStorage.getItem(CACHE).catch(() => null);
      if (cached && alive) { try { setList(JSON.parse(cached)); } catch { /* ignore */ } }
      const saved = await AsyncStorage.getItem(KEY).catch(() => null);
      const fresh = fetch(`${SHOP_API}/web/currency`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      let want = saved;
      if (!want) {
        const g = await fetch(`${SHOP_API}/web/geo`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
        want = typeof g?.currency === "string" ? g.currency : byCountry(getLocales()[0]?.regionCode ?? "");
      }
      const cfg = await fresh;
      const l: CurrencyInfo[] = cfg?.currencies?.length ? cfg.currencies : cached ? JSON.parse(cached) : [USD];
      if (cfg?.currencies?.length) AsyncStorage.setItem(CACHE, JSON.stringify(cfg.currencies)).catch(() => {});
      if (!alive) return;
      setList(l);
      setCode(l.some((c) => c.code === want) ? want! : "USD");
    })();
    return () => { alive = false; };
  }, []);
  const setCurrency = useCallback((c: string) => { AsyncStorage.setItem(KEY, c).catch(() => {}); setCode(c); }, []);
  return <Currency.Provider value={{ code, list, setCurrency }}>{children}</Currency.Provider>;
}

export const useCurrency = () => useContext(Currency);

/** 16.20 -> 16.99, 16.99 -> 16.99; yen: up to the next 10 (same as the shop). */
const up99 = (x: number, decimals = 2) => {
  const v = Math.round(x * 10000) / 10000;
  if (decimals === 0) return Math.ceil(v / 10) * 10;
  let p = Math.floor(v) + 0.99;
  if (p + 1e-9 < v) p += 1;
  return Math.round(p * 100) / 100;
};

export function priceIn(usd: number, planId: string | undefined, code: string, list: CurrencyInfo[]) {
  const c = list.find((x) => x.code === code);
  if (!c || c.mode === "base" || code === "USD") return { amount: usd, currency: "USD" };
  if (c.mode === "fixed") {
    const f = planId ? c.prices?.[planId.toLowerCase()] : undefined;
    if (f) return { amount: f, currency: code };
    if (c.fallback !== "convert") return { amount: usd, currency: "USD" };
  }
  if (!c.rate) return { amount: usd, currency: "USD" };
  return { amount: up99(usd * c.rate * (1 + c.markup / 100), c.decimals ?? 2), currency: code };
}

/** "US$12.99", "A$21.99", "16,99 €", "£9.99": a dollar is never a lone "$". */
export function formatMoney(amount: number, currency: string, l: Locale) {
  const nf = new Intl.NumberFormat(intlLocale(l), { style: "currency", currency });
  const sym = SYMBOLS[currency];
  if (!sym) return nf.format(amount);
  if (typeof nf.formatToParts === "function") {
    try {
      return nf.formatToParts(amount).map((p) => (p.type === "currency" ? sym : p.value)).join("").replace(/^([A-Za-z]{2,})(?=\d)/, "$1\u00a0");
    } catch { /* below */ }
  }
  // Hermes without formatToParts: format the number, then put our symbol where this locale puts it.
  const digits = nf.resolvedOptions().maximumFractionDigits ?? 2;
  const num = new Intl.NumberFormat(intlLocale(l), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(amount);
  const after = nf.format(amount).trim().startsWith(num);
  return after ? `${num}\u00a0${sym}` : /^[A-Za-z]/.test(sym) && !sym.endsWith("$") ? `${sym}\u00a0${num}` : `${sym}${num}`;
}

/** Plan prices in the chosen currency. */
export function useMoney() {
  const { locale } = useI18n();
  const { code, list } = useCurrency();
  return {
    code,
    fmt: (usd: number, planId?: string, qty = 1) => { const p = priceIn(usd, planId, code, list); return formatMoney(Math.round(p.amount * qty * 100) / 100, p.currency, locale); },
  };
}
