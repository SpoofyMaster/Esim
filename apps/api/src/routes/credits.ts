// Credits wallet for signed-in customers: balance, referral code, history, voucher codes and a friend's code.
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Db } from "@bleusim/database";
import { requireUser } from "../auth";
import { CREDIT_RULES, balance, grant, referralCodeFor } from "../credits";

export async function creditRoutes(app: FastifyInstance, opts: { db: Db }) {
  const { db } = opts;
  const strict = { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } };

  // Public: the amounts shown to visitors before they sign in.
  app.get("/credits/rules", async () => ({ rules: CREDIT_RULES }));

  app.get("/me/credits", async (req, reply) => {
    const me = requireUser(req, reply); if (!me) return;
    const user = await db.user.findUniqueOrThrow({ where: { id: me.id } });
    const [bal, entries, fulfilled, referrals] = await Promise.all([
      balance(db, me.id),
      db.creditEntry.findMany({ where: { userId: me.id }, orderBy: { createdAt: "desc" }, take: 100, include: { order: { select: { number: true } }, promotion: { select: { code: true } } } }),
      db.order.count({ where: { userId: me.id, status: "FULFILLED" } }),
      db.user.count({ where: { referredById: me.id } }),
    ]);
    const now = new Date();
    reply.header("Cache-Control", "no-store");
    return {
      balance: { minor: bal, currency: CREDIT_RULES.currency },
      referralCode: await referralCodeFor(db, user),
      rules: CREDIT_RULES,
      friendsInvited: referrals,
      // A friend's code can still be added until the first order is delivered.
      canAddReferral: !user.referredById && fulfilled === 0,
      hasReferrer: !!user.referredById,
      history: entries.map((e) => ({
        id: e.id, kind: e.kind, amount: { minor: e.amountMinor, currency: e.currency },
        createdAt: e.createdAt, expiresAt: e.expiresAt,
        expired: e.amountMinor > 0 && !!e.expiresAt && e.expiresAt <= now && e.remainingMinor > 0,
        orderNumber: e.order?.number ?? null, code: e.promotion?.code ?? null,
      })),
    };
  });

  // Voucher / gift code: adds credits once per account.
  app.post("/me/credits/redeem", strict, async (req, reply) => {
    const me = requireUser(req, reply); if (!me) return;
    const { code } = z.object({ code: z.string().trim().min(3).max(40) }).parse(req.body);
    const now = new Date();
    const promo = await db.promotion.findUnique({ where: { code: code.toUpperCase() } });
    if (promo && await db.promotionRedemption.findUnique({ where: { promotionId_userId: { promotionId: promo.id, userId: me.id } } })) return reply.status(409).send({ error: "already_redeemed", message: "You've already used this code" });
    const usable = promo && promo.active && promo.creditMinor && promo.creditMinor > 0 && (promo.currency ?? CREDIT_RULES.currency) === CREDIT_RULES.currency
      && (!promo.startsAt || promo.startsAt <= now) && (!promo.endsAt || promo.endsAt > now) && (promo.maxUses === null || promo.usedCount < promo.maxUses);
    if (!usable) return reply.status(400).send({ error: "invalid_code", message: "This code isn't valid or has expired" });
    try {
      await db.$transaction(async (tx) => {
        await tx.promotionRedemption.create({ data: { promotionId: promo.id, userId: me.id } });
        const counted = await tx.promotion.updateMany({ where: { id: promo.id, ...(promo.maxUses === null ? {} : { usedCount: { lt: promo.maxUses } }) }, data: { usedCount: { increment: 1 } } });
        if (counted.count === 0) throw Object.assign(new Error("used up"), { code: "USED_UP" });
        await grant(tx, me.id, "VOUCHER", promo.creditMinor!, { promotionId: promo.id });
      });
    } catch (e) {
      const c = (e as { code?: string }).code;
      if (c === "P2002") return reply.status(409).send({ error: "already_redeemed", message: "You've already used this code" });
      if (c === "USED_UP") return reply.status(400).send({ error: "invalid_code", message: "This code isn't valid or has expired" });
      throw e;
    }
    await db.auditLog.create({ data: { actorId: me.id, action: "credits.voucher_redeemed", target: promo.id, ip: req.ip } });
    return { added: { minor: promo.creditMinor, currency: CREDIT_RULES.currency }, balance: { minor: await balance(db, me.id), currency: CREDIT_RULES.currency } };
  });

  // A friend's referral code, for accounts created without one (only before the first delivered order).
  app.post("/me/referral", strict, async (req, reply) => {
    const me = requireUser(req, reply); if (!me) return;
    const { code } = z.object({ code: z.string().trim().min(3).max(20) }).parse(req.body);
    const user = await db.user.findUniqueOrThrow({ where: { id: me.id } });
    if (user.referredById) return reply.status(409).send({ error: "already_referred", message: "A friend's code is already on your account" });
    if (await db.order.count({ where: { userId: me.id, status: "FULFILLED" } })) return reply.status(409).send({ error: "not_first_order", message: "Friend codes work before your first purchase" });
    const referrer = await db.user.findUnique({ where: { referralCode: code.toUpperCase() } });
    if (!referrer || referrer.deletedAt) return reply.status(400).send({ error: "invalid_referral_code", message: "This referral code doesn't exist" });
    if (referrer.id === me.id) return reply.status(400).send({ error: "own_code", message: "You can't use your own code" });
    await db.user.update({ where: { id: me.id }, data: { referredById: referrer.id } });
    return { ok: true };
  });
}
