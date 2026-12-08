// Sandbox commerce: checkout → (sandbox) payment → signed webhook → provisioning → order fulfilled.
// No real money moves: the only payment provider wired here is "sandbox". Stripe test mode plugs into the same
// webhook path once keys exist (BLOCKERS B-4).
import { createProvisioner, type ProviderFor } from "../provisioning";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Db } from "@bleusim/database";
import { hmac, sha256, token, verifyHmac, type Sealer } from "../crypto";
import { CREDIT_RULES, refundSpend, spend } from "../credits";
import type { PaymentGateway } from "../payments";

export interface CommerceDeps { db: Db; providerFor: ProviderFor; sealer: Sealer; webhookSecret: string; payments?: PaymentGateway }

const CheckoutBody = z.object({
  retailPlanId: z.string().min(3).max(80),
  /** Several identical eSIMs in one order (e.g. one per traveller). */
  quantity: z.number().int().min(1).max(5).default(1),
  email: z.email().max(254),
  idempotencyKey: z.string().min(16).max(80),
  /** Signed-in buyers can pay part or all of the order with their credits. */
  useCredits: z.boolean().optional(),
  /** "How did you hear about us?" (SEO mission T9). */
  heardFrom: z.enum(["search", "ai-assistant", "social", "friend", "article", "other"]).optional(),
  /** First touch from the buyer's device (utm_* or referring site). */
  attribution: z.object({
    source: z.string().max(100), medium: z.string().max(100), campaign: z.string().max(100).optional(),
    landing: z.string().max(200), at: z.string().max(40),
  }).strict().optional(),
});

export async function commerceRoutes(app: FastifyInstance, deps: CommerceDeps) {
  const provisionOrder = createProvisioner(deps);
  const { db, providerFor, sealer, webhookSecret, payments } = deps;

  /** One payment outcome, from any provider's webhook. Idempotent by event id and by order state. */
  async function settle(evt: { id: string; provider: string; type: "succeeded" | "failed"; paymentRef: string; payload: object }) {
    const seen = await db.webhookEvent.findUnique({ where: { id: evt.id } });
    if (seen?.processedAt) return { received: true, duplicate: true };
    await db.webhookEvent.upsert({ where: { id: evt.id }, update: {}, create: { id: evt.id, provider: evt.provider, type: evt.type, payload: evt.payload } });
    const payment = await db.payment.findUnique({ where: { providerRef: evt.paymentRef } });
    if (!payment) return null;
    if (evt.type === "failed") {
      await db.$transaction([
        db.payment.update({ where: { id: payment.id }, data: { status: "FAILED" } }),
        db.order.updateMany({ where: { id: payment.orderId, status: "PENDING_PAYMENT" }, data: { status: "PAYMENT_FAILED" } }),
        db.webhookEvent.update({ where: { id: evt.id }, data: { processedAt: new Date() } }),
      ]);
      await refundSpend(db, payment.orderId); // credits used on this order go back to the wallet
      return { received: true };
    }
    // PENDING_PAYMENT → PAID exactly once (guards against concurrent duplicate deliveries).
    const moved = await db.order.updateMany({ where: { id: payment.orderId, status: { in: ["PENDING_PAYMENT", "PAYMENT_FAILED"] } }, data: { status: "PAID" } });
    await db.payment.update({ where: { id: payment.id }, data: { status: "SUCCEEDED" } });
    if (moved.count === 1) await provisionOrder(payment.orderId);
    await db.webhookEvent.update({ where: { id: evt.id }, data: { processedAt: new Date() } });
    return { received: true };
  }

  app.post("/checkout", async (req, reply) => {
    const body = CheckoutBody.parse(req.body);
    const existing = await db.order.findUnique({ where: { idempotencyKey: body.idempotencyKey }, include: { payments: true } });
    if (existing) return reply.status(200).send({ orderId: existing.id, paymentRef: existing.payments[0]?.providerRef, replayed: true });

    const plan = await db.retailPlan.findFirst({ where: { id: body.retailPlanId, active: true }, include: { supplierPlan: true } });
    if (!plan) return reply.status(404).send({ error: "plan_not_found", message: "This plan is not available" });
    // Never take a payment for a plan no supplier connection can deliver.
    try { providerFor(plan.supplierPlan.supplierId); } catch {
      return reply.status(409).send({ error: "plan_unavailable", message: "This plan can't be bought yet. Nothing was charged." });
    }
    const qty = body.quantity;
    const subtotal = plan.priceMinor * qty;

    const accessToken = token();
    const paymentRef = "sbxpay_" + token(12);
    const number = "BS-" + Date.now().toString(36).toUpperCase() + "-" + token(3).toUpperCase();
    const userId = req.user?.id ?? null;
    const canUseCredits = !!(body.useCredits && userId && plan.currency === CREDIT_RULES.currency);

    // Order, credits spend and payment are written together, so credits are never taken without an order.
    // With credits the transaction is serializable (two checkouts can't spend the same credits) and is retried
    // when Postgres reports a conflict; without credits the default isolation is enough.
    const createOrder = () => db.$transaction(async (tx) => {
      const o = await tx.order.create({
        data: {
          number, email: body.email.toLowerCase(), currency: plan.currency, userId,
          subtotalMinor: subtotal, totalMinor: subtotal,
          idempotencyKey: body.idempotencyKey, accessTokenHash: sha256(accessToken),
          heardFrom: body.heardFrom ?? null, ...(body.attribution ? { attribution: body.attribution } : {}),
          items: { create: Array.from({ length: qty }, () => ({ retailPlanId: plan.id, unitPriceMinor: plan.priceMinor, wholesaleMinor: plan.supplierPlan.wholesaleMinor, supplierId: plan.supplierPlan.supplierId })) },
        },
      });
      const credits = canUseCredits ? await spend(tx, userId!, o.id, subtotal) : 0;
      const total = subtotal - credits;
      const paidByCredits = total === 0;
      return tx.order.update({
        where: { id: o.id },
        data: {
          creditsMinor: credits, totalMinor: total, ...(paidByCredits ? { status: "PAID" as const } : {}),
          // Stripe's payment row is added after the transaction (it needs a network call to Stripe).
          ...(paidByCredits
            ? { payments: { create: { provider: "credits", providerRef: "credits_" + token(12), status: "SUCCEEDED" as const, amountMinor: 0, currency: plan.currency } } }
            : payments ? {}
            : { payments: { create: { provider: "sandbox", providerRef: paymentRef, status: "REQUIRES_ACTION" as const, amountMinor: total, currency: plan.currency } } }),
        },
      });
    }, canUseCredits ? { isolationLevel: "Serializable" } : undefined);
    let order!: Awaited<ReturnType<typeof createOrder>>;
    for (let attempt = 1; ; attempt++) {
      try { order = await createOrder(); break; }
      catch (e) { if ((e as { code?: string }).code !== "P2034" || attempt === 4) throw e; }
    }
    await db.auditLog.create({ data: { action: "order.created", target: order.id, meta: { plan: plan.id, quantity: qty, sandbox: !payments, creditsMinor: order.creditsMinor } } });
    const base = { orderId: order.id, orderNumber: number, accessToken, credits: { minor: order.creditsMinor, currency: plan.currency }, sandbox: !payments };

    // Fully paid with credits: nothing to pay, the eSIM is issued right away.
    if (order.totalMinor === 0) {
      await provisionOrder(order.id);
      return reply.status(201).send({ ...base, paymentProvider: "credits", paymentRef: null, paid: true, amount: { minor: 0, currency: plan.currency } });
    }
    if (payments) {
      try {
        const pi = await payments.createIntent({ amountMinor: order.totalMinor, currency: plan.currency, orderId: order.id, orderNumber: number, email: order.email });
        await db.payment.create({ data: { orderId: order.id, provider: payments.id, providerRef: pi.id, status: "REQUIRES_ACTION", amountMinor: order.totalMinor, currency: plan.currency } });
        return reply.status(201).send({ ...base, paymentProvider: payments.id, paymentRef: pi.id, clientSecret: pi.clientSecret, publishableKey: payments.publishableKey, paid: false, amount: { minor: order.totalMinor, currency: plan.currency } });
      } catch (e) {
        await db.order.update({ where: { id: order.id }, data: { status: "PAYMENT_FAILED" } });
        await refundSpend(db, order.id);
        await db.auditLog.create({ data: { action: "payment.intent_failed", target: order.id, meta: { message: e instanceof Error ? e.message : String(e) } } });
        return reply.status(502).send({ error: "payment_unavailable", message: "Payments are unavailable right now. Nothing was charged." });
      }
    }
    return reply.status(201).send({ ...base, paymentProvider: "sandbox", paymentRef, paid: false, amount: { minor: order.totalMinor, currency: plan.currency } });
  });

  // Simulates the payment provider: the customer "pays" in the sandbox UI, the sandbox emits a signed webhook.
  app.post("/sandbox/payments/:ref/complete", async (req, reply) => {
    const { ref } = z.object({ ref: z.string().startsWith("sbxpay_") }).parse(req.params);
    const { outcome } = z.object({ outcome: z.enum(["succeeded", "failed"]) }).parse(req.body);
    const payment = await db.payment.findUnique({ where: { providerRef: ref } });
    if (!payment) return reply.status(404).send({ error: "not_found", message: "Unknown payment" });
    const event = JSON.stringify({ id: "evt_" + sha256(ref + outcome).slice(0, 24), type: "payment." + outcome, data: { paymentRef: ref } });
    const res = await app.inject({ method: "POST", url: "/v1/webhooks/sandbox-payments", payload: event, headers: { "content-type": "application/json", "x-sandbox-signature": hmac(webhookSecret, event) } });
    return reply.status(res.statusCode).send(res.json());
  });

  // Webhook endpoint: signature-verified and idempotent by event id.
  app.post("/webhooks/sandbox-payments", async (req, reply) => {
    const raw = JSON.stringify(req.body);
    if (!verifyHmac(webhookSecret, raw, req.headers["x-sandbox-signature"] as string | undefined)) return reply.status(401).send({ error: "bad_signature", message: "Invalid signature" });
    const evt = z.object({ id: z.string(), type: z.enum(["payment.succeeded", "payment.failed"]), data: z.object({ paymentRef: z.string() }) }).parse(req.body);

    const r = await settle({ id: evt.id, provider: "sandbox", type: evt.type === "payment.succeeded" ? "succeeded" : "failed", paymentRef: evt.data.paymentRef, payload: evt });
    if (!r) return reply.status(404).send({ error: "not_found", message: "Unknown payment" });
    return r;
  });

  // Stripe webhook: the signature is checked on the exact raw body, so this route keeps JSON unparsed.
  if (payments) {
    await app.register(async (scope) => {
      scope.addContentTypeParser("application/json", { parseAs: "buffer" }, (_req, body, done) => done(null, body));
      scope.post("/webhooks/stripe", async (req, reply) => {
        let evt;
        try { evt = payments.parseWebhook(req.body as Buffer, req.headers["stripe-signature"] as string | undefined); }
        catch { return reply.status(400).send({ error: "bad_signature", message: "Invalid signature" }); }
        if (evt.type === "ignored") return { received: true, ignored: true };
        const r = await settle({ id: evt.id, provider: "stripe", type: evt.type, paymentRef: evt.paymentRef, payload: { id: evt.id, type: evt.type, paymentRef: evt.paymentRef } });
        return r ?? { received: true, unknownPayment: true }; // not ours (e.g. another integration on the account): acknowledge
      });
    });
  }

  // Order status for the buyer: requires the access token returned at checkout (or, later, a signed-in owner).
  app.get("/orders/:id", async (req, reply) => {
    const { id } = z.object({ id: z.string().min(10).max(40) }).parse(req.params);
    const t = (req.headers["x-order-token"] as string | undefined) ?? "";
    const order = await db.order.findUnique({ where: { id }, include: { items: { include: { esim: true, retailPlan: { include: { supplierPlan: true, destination: true } } } } } });
    if (!order || order.accessTokenHash !== sha256(t)) return reply.status(404).send({ error: "not_found", message: "Order not found" });
    reply.header("Cache-Control", "no-store");
    return {
      id: order.id, number: order.number, status: order.status, email: order.email,
      total: { minor: order.totalMinor, currency: order.currency },
      credits: { minor: order.creditsMinor, currency: order.currency },
      items: order.items.map((i) => ({
        plan: { id: i.retailPlanId, destination: i.retailPlan.destination.names, dataMb: i.retailPlan.supplierPlan.dataMb, validityDays: i.retailPlan.supplierPlan.validityDays, source: i.retailPlan.source },
        esim: i.esim ? { iccid: i.esim.iccid, isSandbox: i.esim.isSandbox, status: i.esim.status, lpa: sealer.open(i.esim.activationEncrypted) } : null,
      })),
    };
  });
}
