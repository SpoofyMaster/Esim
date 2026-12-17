"use client";
// Display currency (US$, A$, €, £). Pages are built once, in USD, and are the same for every visitor, so no cache can
// ever show one country's prices to another: the browser switches the prices after loading. The visitor's choice is
// remembered; without one, the currency comes from their country (shop /web/geo, by IP address).
// The rules match BleuSIM_Currency on the shop, which recomputes every price at checkout.
import { useSyncExternalStore } from "react";
import { SHOP_URL } from "@/lib/shop";

export interface CurrencyInfo {
  code: string; symbol: string; name: string; mode: "base" | "fixed" | "convert";
  markup: number; fallback: "usd" | "convert"; rate: number | null; decimals?: number; prices?: Record<string, number>;
}
interface State { code: string; list: CurrencyInfo[]; ready: boolean }

const KEY = "bleusim_cur";
const API = `${SHOP_URL}/wp-json/bleusim/v1/web`;
const FALLBACK: CurrencyInfo[] = [
  { code: "USD", symbol: "US$", name: "US dollar", mode: "base", markup: 0, fallback: "usd", rate: 1 },
];

let state: State = { code: "USD", list: FALLBACK, ready: false };
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const set = (s: Partial<State>) => { state = { ...state, ...s }; emit(); };
let started = false;

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  let saved: string | null = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  const fromUrl = new URLSearchParams(window.location.search).get("cur")?.toUpperCase() ?? null;
  const load = fetch(`${API}/currency`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const geo = saved || fromUrl ? Promise.resolve(null) : cachedGeo();
  Promise.all([load, geo]).then(([cfg, g]: [{ currencies?: CurrencyInfo[] } | null, string | null]) => {
    const list = cfg?.currencies?.length ? cfg.currencies : FALLBACK;
    const want = fromUrl ?? saved ?? g ?? "USD";
    set({ list, code: list.some((c) => c.code === want) ? want : "USD", ready: true });
  });
}

/** Country lookup once per browser session. */
async function cachedGeo(): Promise<string | null> {
  try {
    const c = sessionStorage.getItem("bleusim_geo_cur");
    if (c) return c;
  } catch { /* ignore */ }
  const g = await fetch(`${API}/geo`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const cur = typeof g?.currency === "string" ? g.currency : null;
  try { if (cur) sessionStorage.setItem("bleusim_geo_cur", cur); } catch { /* ignore */ }
  return cur;
}

export function setCurrency(code: string) {
  try { localStorage.setItem(KEY, code); } catch { /* ignore */ }
  set({ code });
}

export function useCurrency() {
  const s = useSyncExternalStore(
    (f) => { subs.add(f); start(); return () => subs.delete(f); },
    () => state,
    () => state,
  );
  return s;
}

/** 16.20 -> 16.99, 16.99 -> 16.99; yen: up to the next 10 (same as the shop). */
const up99 = (x: number, decimals = 2) => {
  const v = Math.round(x * 10000) / 10000;
  if (decimals === 0) return Math.ceil(v / 10) * 10;
  let p = Math.floor(v) + 0.99;
  if (p + 1e-9 < v) p += 1;
  return Math.round(p * 100) / 100;
};

/** Price of a plan in the chosen currency. Falls back to USD when the rule cannot give one. */
export function priceIn(usd: number, planId: string | undefined, code: string, list: CurrencyInfo[]): { amount: number; currency: string } {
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

export { formatPrice as formatMoney } from "@/lib/catalog-format";
