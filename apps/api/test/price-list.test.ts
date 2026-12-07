import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { createDb } from "@bleusim/database";
import { createSandboxProvider } from "@bleusim/provider-adapters";
import { findPlan } from "@bleusim/catalog";
import { buildApp } from "../src/app";
import { makeSealer } from "../src/crypto";
import { syncPriceList } from "../src/price-list-sync";

const db = createDb();
const sealer = makeSealer(Buffer.alloc(32, 7).toString("base64"));
let app: Awaited<ReturnType<typeof buildApp>>;
// Development setup: a sandbox stands in for eSIM Access.
beforeAll(async () => {
  await syncPriceList(db, { only: ["TR", "AUNZ-2"] });
  app = await buildApp({ db, provider: createSandboxProvider(), providers: [createSandboxProvider({ id: "esimaccess" })], sealer, webhookSecret: "test-webhook-secret" });
});
afterAll(async () => { await app.close(); await db.$disconnect(); });

describe("validated price list in the shop", () => {
  it("Turkey sells at the workbook's prices, with the speed rule and data-exit country", async () => {
    const r = (await app.inject("/v1/destinations/tr/plans")).json();
    const ten = r.plans.find((p: { id: string }) => p.id === "bls-tr-10gb-30d");
    expect(ten.price).toEqual({ amount: findPlan("TR", { dataGb: 10, days: 30 })!.price.amount, currency: "USD" });
    expect(ten.price.amount).toBe(11.99);
    expect(ten.featured).toBe(true);
    expect(ten.source).toBe("SUPPLIER");
    const unl = r.plans.find((p: { id: string }) => p.id === "bls-tr-unl-7d");
    expect(unl.usage.kind).toBe("daily");
    expect(unl.dataExit.length).toBeGreaterThan(0);
    expect(r.plans.some((p: { id: string }) => p.id.startsWith("dev-"))).toBe(false); // fixtures replaced
  });

  it("a bundle is listed under its region with its countries", async () => {
    const r = (await app.inject("/v1/destinations/region:oceania/plans")).json();
    const p = r.plans.find((x: { bundle?: { code: string } }) => x.bundle?.code === "AUNZ-2");
    expect(p.coverage.sort()).toEqual(["AU", "NZ"]);
  });

  it("several eSIMs in one order: price × quantity, one eSIM each", async () => {
    const co = (await app.inject({ method: "POST", url: "/v1/checkout", payload: { retailPlanId: "bls-tr-5gb-30d", quantity: 3, email: `q-${randomUUID().slice(0, 6)}@example.com`, idempotencyKey: randomUUID() } })).json();
    expect(co.amount.minor).toBe(799 * 3);
    await app.inject({ method: "POST", url: `/v1/sandbox/payments/${co.paymentRef}/complete`, payload: { outcome: "succeeded" } });
    const order = (await app.inject({ url: `/v1/orders/${co.orderId}`, headers: { "x-order-token": co.accessToken } })).json();
    expect(order.status).toBe("FULFILLED");
    expect(order.items).toHaveLength(3);
    expect(new Set(order.items.map((i: { esim: { iccid: string } }) => i.esim.iccid)).size).toBe(3);
  });

  it("without a connected supplier the plan can't be bought and nothing is charged", async () => {
    const prod = await buildApp({ db, provider: createSandboxProvider(), sealer, webhookSecret: "test-webhook-secret" });
    const r = await prod.inject({ method: "POST", url: "/v1/checkout", payload: { retailPlanId: "bls-tr-5gb-30d", email: "x@example.com", idempotencyKey: randomUUID() } });
    expect(r.statusCode).toBe(409);
    expect(r.json().error).toBe("plan_unavailable");
    await prod.close();
  });
});
