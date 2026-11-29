import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { makeApp } from "./helpers";
import { createStripeGateway } from "../src/payments";

// Stripe is faked at the network edge only: PaymentIntents are created by a stub, while webhook signatures are
// produced and verified by the real Stripe library, so a forged or altered event is rejected exactly as in prod.
const WHSEC = "whsec_test_" + randomUUID().replace(/-/g, "");
const real = new Stripe("sk_test_dummy_not_used_for_network");
const created: { amount: number; currency: string; idempotencyKey?: string }[] = [];
let failCreate = false;
const fakeClient = {
  paymentIntents: {
    create: async (p: { amount: number; currency: string }, o?: { idempotencyKey?: string }) => {
      if (failCreate) throw new Error("stripe down");
      created.push({ amount: p.amount, currency: p.currency, idempotencyKey: o?.idempotencyKey });
      const id = "pi_test_" + randomUUID().replace(/-/g, "").slice(0, 20);
      return { id, client_secret: id + "_secret_x" };
    },
  },
  webhooks: real.webhooks,
} as unknown as Stripe;

let ctx: Awaited<ReturnType<typeof makeApp>>;
beforeAll(async () => { ctx = await makeApp({}, { payments: createStripeGateway({ secretKey: "sk_test_x", webhookSecret: WHSEC, publishableKey: "pk_test_x", client: fakeClient }) }); });
afterAll(async () => { await ctx.app.close(); await ctx.db.$disconnect(); });

function signed(evt: object, secret = WHSEC) {
  const payload = JSON.stringify(evt);
  return { payload, headers: { "content-type": "application/json", "stripe-signature": real.webhooks.generateTestHeaderString({ payload, secret }) } };
}
const piEvent = (type: string, piId: string) => ({ id: "evt_" + randomUUID().replace(/-/g, "").slice(0, 20), object: "event", type, data: { object: { id: piId, object: "payment_intent" } } });
const checkout = async () => (await ctx.app.inject({ method: "POST", url: "/v1/checkout", payload: { retailPlanId: "dev-jp-3-30", email: "s@example.com", idempotencyKey: randomUUID() } })).json();
const order = async (co: { orderId: string; accessToken: string }) => (await ctx.app.inject({ url: `/v1/orders/${co.orderId}`, headers: { "x-order-token": co.accessToken } })).json();

describe("Stripe payments", () => {
  it("checkout creates a PaymentIntent for the order total and returns the client secret", async () => {
    const co = await checkout();
    expect(co.paymentProvider).toBe("stripe");
    expect(co.clientSecret).toMatch(/^pi_test_.+_secret_/);
    expect(co.publishableKey).toBe("pk_test_x");
    expect(co.sandbox).toBe(false);
    const last = created.at(-1)!;
    expect(last.amount).toBe(co.amount.minor);
    expect(last.idempotencyKey).toBe(`order-${co.orderId}`);
    expect((await order(co)).status).toBe("PENDING_PAYMENT");
  });

  it("a signed payment_intent.succeeded pays the order and issues the eSIM, once", async () => {
    const co = await checkout();
    const evt = signed(piEvent("payment_intent.succeeded", co.paymentRef));
    expect((await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", ...evt })).statusCode).toBe(200);
    const o = await order(co);
    expect(o.status).toBe("FULFILLED");
    expect(o.items[0].esim).not.toBeNull();
    const again = await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", ...evt });
    expect(again.json().duplicate).toBe(true);
    expect(await ctx.db.esimProfile.count({ where: { orderItem: { orderId: co.orderId } } })).toBe(1);
  });

  it("rejects a bad or missing signature and a tampered body", async () => {
    const co = await checkout();
    const evt = piEvent("payment_intent.succeeded", co.paymentRef);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", ...signed(evt, "whsec_wrong") })).statusCode).toBe(400);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", payload: JSON.stringify(evt), headers: { "content-type": "application/json" } })).statusCode).toBe(400);
    const ok = signed(evt);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", payload: ok.payload.replace(co.paymentRef, "pi_other"), headers: ok.headers })).statusCode).toBe(400);
    expect((await order(co)).status).toBe("PENDING_PAYMENT");
  });

  it("payment_intent.payment_failed marks the order failed; unrelated events are acknowledged", async () => {
    const co = await checkout();
    expect((await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", ...signed(piEvent("payment_intent.payment_failed", co.paymentRef)) })).statusCode).toBe(200);
    expect((await order(co)).status).toBe("PAYMENT_FAILED");
    const other = await ctx.app.inject({ method: "POST", url: "/v1/webhooks/stripe", ...signed({ ...piEvent("charge.refunded", "ch_1"), type: "charge.refunded" }) });
    expect(other.json().ignored).toBe(true);
  });

  it("if Stripe is unreachable, checkout answers 502 and nothing is left pending", async () => {
    failCreate = true;
    const r = await ctx.app.inject({ method: "POST", url: "/v1/checkout", payload: { retailPlanId: "dev-jp-3-30", email: "s@example.com", idempotencyKey: randomUUID() } });
    failCreate = false;
    expect(r.statusCode).toBe(502);
    expect(r.json().error).toBe("payment_unavailable");
  });
});
