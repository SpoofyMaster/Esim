// BLEUSIM credits: in-app money earned by referrals (both people), cashback and voucher codes, spent at checkout.
// Rules (Badr, 2026-11-29): 3.00 to each person on the friend's first fulfilled order, 2 % cashback on what was
// paid, credits expire 12 months after they were earned. Amounts are in the shop currency (CREDIT_CURRENCY).
import { randomInt } from "node:crypto";
import type { Db } from "@bleusim/database";

type Tx = Parameters<Parameters<Db["$transaction"]>[0]>[0];
type Client = Db | Tx;

export const CREDIT_RULES = {
  referralMinor: Number(process.env.CREDIT_REFERRAL_MINOR ?? 300),
  cashbackPercent: Number(process.env.CREDIT_CASHBACK_PERCENT ?? 2),
  validityMonths: Number(process.env.CREDIT_VALIDITY_MONTHS ?? 12),
  currency: process.env.CREDIT_CURRENCY ?? "USD",
};

export const expiryFrom = (d = new Date()) => { const e = new Date(d); e.setMonth(e.getMonth() + CREDIT_RULES.validityMonths); return e; };
const live = (now = new Date()) => ({ amountMinor: { gt: 0 }, remainingMinor: { gt: 0 }, expiresAt: { gt: now } });

export async function balance(db: Client, userId: string) {
  const r = await db.creditEntry.aggregate({ where: { userId, currency: CREDIT_RULES.currency, ...live() }, _sum: { remainingMinor: true } });
  return r._sum.remainingMinor ?? 0;
}

/** Adds a grant. Returns false when this exact grant (user + kind + order) already exists. */
export async function grant(db: Client, userId: string, kind: "REFERRAL_REWARD" | "REFERRAL_WELCOME" | "CASHBACK" | "VOUCHER" | "ADJUSTMENT", amountMinor: number, extra: { orderId?: string; promotionId?: string } = {}) {
  if (amountMinor <= 0) return false;
  try {
    await db.creditEntry.create({ data: { userId, kind, amountMinor, remainingMinor: amountMinor, currency: CREDIT_RULES.currency, expiresAt: expiryFrom(), ...extra } });
    return true;
  } catch (e) {
    if ((e as { code?: string }).code === "P2002") return false; // unique (user, kind, order): already granted
    throw e;
  }
}

/** Takes up to `wantMinor` credits, oldest expiry first, inside the caller's transaction. Returns what was taken. */
export async function spend(tx: Tx, userId: string, orderId: string, wantMinor: number) {
  if (wantMinor <= 0) return 0;
  const grants = await tx.creditEntry.findMany({ where: { userId, currency: CREDIT_RULES.currency, ...live() }, orderBy: [{ expiresAt: "asc" }, { createdAt: "asc" }] });
  const used: { id: string; minor: number }[] = [];
  let left = wantMinor;
  for (const g of grants) {
    if (left === 0) break;
    const take = Math.min(left, g.remainingMinor);
    // Conditional decrement: if a concurrent checkout already used this grant, the row no longer matches.
    const r = await tx.creditEntry.updateMany({ where: { id: g.id, remainingMinor: { gte: take } }, data: { remainingMinor: { decrement: take } } });
    if (r.count === 1) { used.push({ id: g.id, minor: take }); left -= take; }
  }
  const total = wantMinor - left;
  if (total > 0) await tx.creditEntry.create({ data: { userId, kind: "SPEND", amountMinor: -total, currency: CREDIT_RULES.currency, orderId, meta: used } });
  return total;
}

/** Gives back the credits an order used (payment failed). Idempotent. */
export async function refundSpend(db: Db, orderId: string) {
  const s = await db.creditEntry.findFirst({ where: { orderId, kind: "SPEND" } });
  if (!s) return 0;
  return db.$transaction(async (tx) => {
    const created = await tx.creditEntry.createMany({ data: [{ userId: s.userId, kind: "REFUND", amountMinor: -s.amountMinor, currency: s.currency, orderId }], skipDuplicates: true });
    if (created.count === 0) return 0; // already refunded
    for (const u of (s.meta as { id: string; minor: number }[] | null) ?? []) {
      await tx.creditEntry.update({ where: { id: u.id }, data: { remainingMinor: { increment: u.minor } } });
    }
    return -s.amountMinor;
  });
}

/** After an order is fulfilled: cashback for the buyer and, on a referred friend's first order, credits for both. */
export async function awardForOrder(db: Db, orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { user: true } });
  if (!order?.userId || !order.user || order.status !== "FULFILLED") return;
  if (order.currency === CREDIT_RULES.currency) {
    await grant(db, order.userId, "CASHBACK", Math.floor((order.totalMinor * CREDIT_RULES.cashbackPercent) / 100), { orderId });
  }
  const referrerId = order.user.referredById;
  if (!referrerId) return;
  const earlier = await db.order.count({ where: { userId: order.userId, status: "FULFILLED", createdAt: { lt: order.createdAt } } });
  if (earlier > 0) return;
  // One welcome per friend, ever: grant() is unique per (user, kind, order), so check across orders too.
  if (await db.creditEntry.findFirst({ where: { userId: order.userId, kind: "REFERRAL_WELCOME" } })) return;
  await grant(db, order.userId, "REFERRAL_WELCOME", CREDIT_RULES.referralMinor, { orderId });
  await grant(db, referrerId, "REFERRAL_REWARD", CREDIT_RULES.referralMinor, { orderId });
}

// Referral codes people can read and type: letters from the name/email plus 4 digits, e.g. BADR4821.
const CODE_ALPHABET = /[^A-Z]/g;
export function makeReferralCode(seed: string) {
  const base = (seed.split("@")[0] ?? "").toUpperCase().normalize("NFD").replace(CODE_ALPHABET, "").slice(0, 6) || "BLEU";
  return base + String(randomInt(1000, 10000));
}
export const isLegacyCode = (c: string) => !/^[A-Z]{1,6}\d{4}$/.test(c);

/** The user's short referral code, created on first use (older accounts carry a long generated id). */
export async function referralCodeFor(db: Db, user: { id: string; email: string; name: string | null; referralCode: string }) {
  if (!isLegacyCode(user.referralCode)) return user.referralCode;
  for (let i = 0; i < 8; i++) {
    const code = makeReferralCode(user.name || user.email);
    try { await db.user.update({ where: { id: user.id }, data: { referralCode: code } }); return code; } catch { /* taken: try another */ }
  }
  return user.referralCode;
}
