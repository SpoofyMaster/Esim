// The signed-in person's account from the shop: BleuSIM credits (cashback), their history and eSIM orders.
import { formatPrice } from "./catalog";
import { shop } from "./session";
import type { Locale } from "@/i18n";

export interface CreditRules { cashbackPercent: number; validityMonths: number }
export type CreditKind = "CASHBACK" | "SPEND" | "SPEND_RETURNED" | "ADJUSTMENT";
export interface CreditEntry { kind: CreditKind; amount: number; remaining: number; order: number | null; note: string | null; expiresAt: string | null; createdAt: string }
export interface ShopEsim { name: string; sku?: string; iccid: string; activationCode: string; qr: string; iphone: string; android: string }
export interface ShopOrder {
  order: number; number: string; key: string; date: string | null;
  state: "unpaid" | "preparing" | "ready" | "delayed" | "refunded" | "cancelled";
  total: number; currency: string; items: { name: string; sku?: string; qty: number }[]; esims: ShopEsim[];
}
export interface Me {
  user: { email: string };
  credits: { balance: number; currency: string; test: boolean; rules: CreditRules };
  history: CreditEntry[];
  orders: ShopOrder[];
}

/** Shown before the shop answers (Badr's rules, 2026-11-29). */
export const DEFAULT_RULES: CreditRules = { cashbackPercent: 2, validityMonths: 12 };

/** Amounts from the shop are in currency units (e.g. 1.25 USD). */
export const money = (amount: number, currency: string, l: Locale) => formatPrice(amount, currency, l);
export const getMe = () => shop<Me>("/web/me");
