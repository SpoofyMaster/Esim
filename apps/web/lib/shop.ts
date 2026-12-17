// Payment happens on bleusim.com (/pay/); the WooCommerce shop at shop.bleusim.com is the engine behind it:
// it holds the prices, creates the order, takes the payment through Stripe and delivers the eSIM.
import { localePath, type Locale } from "@/lib/i18n";

export const SHOP_URL = process.env.NEXT_PUBLIC_SHOP_URL ?? "https://shop.bleusim.com";
const API = `${SHOP_URL}/wp-json/bleusim/v1/web`;

/** "Go to checkout" target: the payment page on bleusim.com, in the visitor's language. */
export const payPath = (planId: string, qty: number, lang: Locale, cur?: string) =>
  `${localePath(lang, "/pay/")}?plan=${encodeURIComponent(planId.toLowerCase())}&qty=${qty}${cur && cur !== "USD" ? `&cur=${cur}` : ""}`;
export const myEsimPath = (lang: Locale, order: number | string, key: string) =>
  `${localePath(lang, "/my-esim/")}?order=${encodeURIComponent(String(order))}&key=${encodeURIComponent(key)}`;

/** Old link to the shop's own checkout (kept for the app's current build). */
export const buyUrl = (planId: string, qty: number, lang: string) =>
  `${SHOP_URL}/?bleusim_buy=${encodeURIComponent(planId.toUpperCase())}&qty=${qty}&lang=${encodeURIComponent(lang)}`;

export class ShopError extends Error {
  constructor(public code: string, message: string, public status: number) { super(message); }
}

export async function shopApi<T>(path: string, init?: { method?: "GET" | "POST"; json?: unknown; token?: string }): Promise<T> {
  const headers: Record<string, string> = {};
  if (init?.json) headers["Content-Type"] = "application/json";
  if (init?.token) headers.Authorization = `Bearer ${init.token}`;
  const res = await fetch(`${API}${path}`, {
    method: init?.method ?? "GET",
    headers,
    body: init?.json ? JSON.stringify(init.json) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ShopError(String(data.code ?? "error"), String(data.message ?? res.statusText), res.status);
  return data as T;
}

export interface AccountsInfo {
  enabled: boolean; required: boolean; supabaseUrl: string; supabaseAnonKey: string; mock: boolean;
  credits: { cashbackPercent: number; validityMonths: number; currency: string };
}
export interface ShopPlan { sku: string; name: string; price: number; currency: string; stripe: { ready: boolean; publishableKey: string; test: boolean; mock: boolean }; accounts?: AccountsInfo }
export interface CheckoutResult { order: number; key: string; clientSecret: string; total: number; currency?: string; paid?: boolean }
export interface CreditEntry { kind: string; amount: number; remaining: number; order: number | null; note: string | null; expiresAt: string | null; createdAt: string }
export interface Me {
  user: { email: string };
  credits: { balance: number; currency: string; test: boolean; rules: AccountsInfo["credits"] };
  history: CreditEntry[];
  orders: (ShopOrder & { key: string; date: string | null })[];
}
export interface ShopEsim { name: string; sku?: string; iccid: string; activationCode: string; qr: string; iphone: string; android: string }
export interface ShopOrder {
  order: number; number: string; state: "unpaid" | "preparing" | "ready" | "delayed" | "refunded" | "cancelled";
  email: string; total: number; currency: string; lang: string; creditsUsed?: number; creditsEarned?: number; items: { name: string; sku?: string; qty: number }[]; esims: ShopEsim[];
  payment?: "paid" | "processing" | "unpaid";
}

/* Stripe.js, loaded from Stripe's own address as Stripe requires (PCI): card details never touch BleuSIM. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type StripeJs = any;
let stripePromise: Promise<StripeJs> | null = null;
export function loadStripe(publishableKey: string): Promise<StripeJs> {
  if (stripePromise) return stripePromise;
  stripePromise = new Promise((resolve, reject) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const w = window as any;
    if (w.Stripe) return resolve(w.Stripe(publishableKey));
    const s = document.createElement("script");
    s.src = "https://js.stripe.com/v3/";
    s.async = true;
    s.onload = () => (w.Stripe ? resolve(w.Stripe(publishableKey)) : reject(new Error("Stripe.js missing")));
    s.onerror = () => { stripePromise = null; reject(new Error("Stripe.js failed to load")); };
    document.head.appendChild(s);
  });
  return stripePromise;
}
