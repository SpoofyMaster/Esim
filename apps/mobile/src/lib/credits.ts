// Credits wallet (referral, cashback, vouchers) from the BLEUSIM API.
import { formatPrice } from "./catalog";
import { api } from "./session";
import type { Locale } from "@/i18n";

export interface CreditRules { referralMinor: number; cashbackPercent: number; validityMonths: number; currency: string }
export type CreditKind = "REFERRAL_REWARD" | "REFERRAL_WELCOME" | "CASHBACK" | "VOUCHER" | "SPEND" | "REFUND" | "ADJUSTMENT";
export interface CreditEntry { id: string; kind: CreditKind; amount: { minor: number; currency: string }; createdAt: string; expiresAt: string | null; expired: boolean; orderNumber: string | null; code: string | null }
export interface Credits {
  balance: { minor: number; currency: string };
  referralCode: string;
  rules: CreditRules;
  friendsInvited: number;
  canAddReferral: boolean;
  hasReferrer: boolean;
  history: CreditEntry[];
}

/** Shown before the API answers or when it can't be reached (Badr's rules, 2026-11-29). */
export const DEFAULT_RULES: CreditRules = { referralMinor: 300, cashbackPercent: 2, validityMonths: 12, currency: "USD" };

export const money = (minor: number, currency: string, l: Locale) => formatPrice(minor / 100, currency, l);
export const getCredits = () => api<Credits>("/me/credits");
export const getRules = () => api<{ rules: CreditRules }>("/credits/rules").then((d) => d.rules);
export const redeemVoucher = (code: string) => api<{ added: { minor: number; currency: string } }>("/me/credits/redeem", { method: "POST", json: { code } });
export const addFriendCode = (code: string) => api<{ ok: true }>("/me/referral", { method: "POST", json: { code } });
