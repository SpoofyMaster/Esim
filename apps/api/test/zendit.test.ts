import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { createDb } from "@bleusim/database";
import { createSandboxProvider, createZenditProvider, zenditLpa, ProviderError, type ZenditOffer } from "@bleusim/provider-adapters";
import { buildApp } from "../src/app";
import { makeSealer } from "../src/crypto";
import { offersFor, syncZendit, retailIdFor } from "../src/zendit-sync";

// A fake Zendit that behaves like the Test Mode account did on 2026-12-02: ACCEPTED, then DONE on a later read.
function fakeZendit(opts: { failOffer?: string; slowOffer?: string } = {}) {
  const tx = new Map<string, { offerId: string; reads: number; iccid?: string }>();
  const calls: string[] = [];
  const f = (async (url: string | URL, init?: RequestInit) => {
    const u = new URL(String(url));
    const path = u.pathname.replace(/^\/v1/, "");
    calls.push(`${init?.method ?? "GET"} ${path}`);
    const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
    if (init?.method === "POST" && path === "/esim/purchases") {
      const b = JSON.parse(String(init.body));
      if (tx.has(b.transactionId)) return json(400, { message: "duplicate transactionId" });
      tx.set(b.transactionId, { offerId: b.offerId, reads: 0, iccid: b.iccid });
      return json(200, { transactionId: b.transactionId, status: "ACCEPTED" });
    }
    let m = /^\/esim\/purchases\/([^/]+)$/.exec(path);
    if (m) {
      const t = tx.get(decodeURIComponent(m[1]!));
      if (!t) return json(404, { message: "not found" });
      t.reads++;
      if (t.reads < 2 || t.offerId === opts.slowOffer) return json(200, { transactionId: m[1], status: "IN_PROGRESS" });
      if (t.offerId === opts.failOffer) return json(200, { transactionId: m[1], status: "FAILED", error: { description: "Offer unavailable" } });
      return json(200, { transactionId: m[1], status: "DONE", confirmation: { smdpAddress: "https://sandbox.esim.com", iccid: (t.iccid ??= "8994" + String(Date.now()).slice(-9) + String(Math.floor(Math.random() * 1e6)).padStart(6, "0")), activationCode: "5792", externalReferenceId: "ref" + m[1]!.slice(0, 6) } });
    }
    m = /^\/esim\/([^/]+)\/plans$/.exec(path);
    if (m) return json(200, { total: 2, list: [{ initialDataGB: 3, remainingDataGB: 2.5, unlimited: false, status: "ACTIVE" }, { initialDataGB: 1, remainingDataGB: 1, unlimited: false, status: "QUEUED" }] });
    if (path === "/balance") return json(200, { currency: "USD", currencyDivisor: 100, availableBalance: 100000 });
    if (path === "/esim/offers") return json(200, { total: 1, list: [OFFER("ESIM-XQ-7D-1GB-NOROAM", 1, 7, 300)] });
    return json(500, { message: "unexpected " + path });
  }) as typeof fetch;
  return { f, calls, tx };
}

const OFFER = (offerId: string, gb: number, days: number, price: number, extra: Partial<ZenditOffer> = {}): ZenditOffer => ({
  offerId, enabled: true, country: "XQ", regions: ["Test"], subTypes: ["Standard"], notes: "eSIM test", shortNotes: `eSIM ${days} Days, ${gb} GB`,
  durationDays: days, dataGB: gb, dataUnlimited: false,
  price: { currency: "USD", currencyDivisor: 100, fixed: price, suggestedFixed: price }, cost: { currency: "USD", currencyDivisor: 100, fixed: Math.round(price * 0.7) },
  roaming: [{ country: "XQ", dataSpeeds: ["4G", "5G"], networks: [{ brand: "XQ Mobile", brandName: "XQ Mobile Ltd", dataSpeeds: ["4G", "5G"] }] }, { country: "ZZZ", networks: [] }],
  ...extra,
});

describe("Zendit adapter", () => {
  it("builds a standard LPA from Zendit's confirmation (scheme stripped)", () => {
    expect(zenditLpa({ smdpAddress: "https://sandbox.esim.com", externalReferenceId: "g635vo53a3t6" })).toEqual({ smdpAddress: "sandbox.esim.com", matchingId: "g635vo53a3t6", lpa: "LPA:1$sandbox.esim.com$g635vo53a3t6" });
    expect(zenditLpa({ smdpAddress: "rsp.example.com", externalReferenceId: "" })).toBeNull();
  });

  it("buys, waits for DONE and returns the profile; a retry with the same key never buys twice", async () => {
    const z = fakeZendit();
    const p = createZenditProvider({ apiKey: "k", isTest: true, fetch: z.f, pollMs: 1 });
    const a = await p.provision({ supplierPlanExternalId: "ESIM-XQ-7D-1GB-NOROAM", idempotencyKey: "item-1", customerRef: "o1" });
    expect(a).toMatchObject({ smdpAddress: "sandbox.esim.com", supplierOrderRef: "item-1", isSandbox: true });
    expect(a.lpa).toBe(`LPA:1$sandbox.esim.com$refitem-1`);
    const b = await p.provision({ supplierPlanExternalId: "ESIM-XQ-7D-1GB-NOROAM", idempotencyKey: "item-1", customerRef: "o1" });
    expect(b.iccid).toBe(a.iccid);
    expect(z.calls.filter((c) => c === "POST /esim/purchases")).toHaveLength(1);
  });

  it("a FAILED purchase is a non-retryable error with Zendit's reason", async () => {
    const p = createZenditProvider({ apiKey: "k", isTest: true, fetch: fakeZendit({ failOffer: "BAD" }).f, pollMs: 1 });
    const e = await p.provision({ supplierPlanExternalId: "BAD", idempotencyKey: "item-2", customerRef: "o" }).catch((x) => x);
    expect(e).toBeInstanceOf(ProviderError);
    expect(e.retryable).toBe(false);
    expect(e.message).toContain("Offer unavailable");
  });

  it("a purchase still running after the wait is retryable", async () => {
    const p = createZenditProvider({ apiKey: "k", isTest: true, fetch: fakeZendit({ slowOffer: "SLOW" }).f, pollMs: 1, maxWaitMs: 20 });
    const e = await p.provision({ supplierPlanExternalId: "SLOW", idempotencyKey: "item-3", customerRef: "o" }).catch((x) => x);
    expect(e.retryable).toBe(true);
  });

  it("usage adds up the eSIM's plans; top-up buys onto the same ICCID", async () => {
    const z = fakeZendit();
    const p = createZenditProvider({ apiKey: "k", isTest: true, fetch: z.f, pollMs: 1 });
    expect(await p.usage("8994")).toMatchObject({ usedMb: 512, totalMb: 4096, status: "ACTIVE" });
    expect((await p.topUp("8994000", "ESIM-XQ-7D-1GB-NOROAM", "top-1")).supplierOrderRef).toBe("top-1");
    expect(z.tx.get("top-1")?.iccid).toBe("8994000");
  });

  it("HTTP errors: 5xx/429 retryable, 4xx not; the key is sent as a bearer token", async () => {
    let auth = "";
    const mk = (status: number) => createZenditProvider({ apiKey: "secret-key", isTest: true, fetch: (async (_u: unknown, i?: RequestInit) => { auth = new Headers(i?.headers).get("authorization") ?? ""; return new Response("{}", { status }); }) as typeof fetch });
    expect((await mk(503).balance().catch((e) => e)).retryable).toBe(true);
    expect((await mk(429).balance().catch((e) => e)).retryable).toBe(true);
    expect((await mk(401).balance().catch((e) => e)).retryable).toBe(false);
    expect(auth).toBe("Bearer secret-key");
  });
});

describe("Zendit catalog sync + purchase through the shop", () => {
  const db = createDb();
  const dest = "xq";
  let app: Awaited<ReturnType<typeof buildApp>>;
  const zendit = createZenditProvider({ apiKey: "k", isTest: true, fetch: fakeZendit().f, pollMs: 1 });

  beforeAll(async () => {
    await db.country.upsert({ where: { iso2: "XQ" }, update: {}, create: { iso2: "XQ", iso3: "XQX", names: { en: "Testland" }, lng: 0, lat: 0 } });
    await db.destination.upsert({ where: { id: dest }, update: { active: true }, create: { id: dest, kind: "COUNTRY", slug: "testland-" + randomUUID().slice(0, 4), names: { en: "Testland" } } });
    app = await buildApp({ db, provider: createSandboxProvider(), providers: [zendit], sealer: makeSealer(Buffer.alloc(32, 7).toString("base64")), webhookSecret: "test-webhook-secret" });
  });
  afterAll(async () => { await app.close(); await db.$disconnect(); });

  it("picks one offer per size/days (cheapest twin), only Standard/Fast, only that country", () => {
    const list = offersFor("xq", [
      OFFER("ESIM-XQ-30D-5GB-NOROAM", 5, 30, 900), OFFER("ESIM-XQ-30D-5GB", 5, 30, 800),
      OFFER("ESIM-XQ-7D-1GB-NOROAM", 1, 7, 300), OFFER("ESIM-XQ-NORTH-7D-1GB", 1, 7, 100),
      OFFER("ESIM-XQ-7D-1GB-ULP", 1, 7, 100, { subTypes: ["Fastest"] }), OFFER("ESIM-XQ-7D-2GB", 2, 7, 100, { enabled: false }),
    ]);
    expect(list.map((o) => o.offerId)).toEqual(["ESIM-XQ-7D-1GB-NOROAM", "ESIM-XQ-30D-5GB"]);
    expect(offersFor("region:europe", [OFFER("ESIM-EUROPE-7D-1GB", 1, 7, 250, { country: "" }), OFFER("ESIM-EASTEURO-7D-1GB", 1, 7, 100, { country: "" })]).map((o) => o.offerId)).toEqual(["ESIM-EUROPE-7D-1GB"]);
  });

  it("imports plans with Zendit's price, cost and networks; unknown country codes are skipped", async () => {
    const r = await syncZendit(db, [OFFER("ESIM-XQ-7D-1GB-NOROAM", 1, 7, 325), OFFER("ESIM-XQ-1D-UNLIMITED-NOROAM", 0, 1, 350, { subTypes: ["Fast"], dataUnlimited: true, notes: "1GB/day at full speed, then 512 kbps" })], { isTest: true, only: [dest] });
    expect(r).toMatchObject({ destinations: 1, plans: 2, skippedCountryCodes: ["ZZZ"] });
    const rp = await db.retailPlan.findUniqueOrThrow({ where: { id: retailIdFor("ESIM-XQ-7D-1GB-NOROAM") }, include: { supplierPlan: { include: { coverages: true } } } });
    expect(rp).toMatchObject({ priceMinor: 325, currency: "USD", source: "SUPPLIER", active: true });
    expect(rp.supplierPlan).toMatchObject({ supplierId: "zendit", dataMb: 1024, validityDays: 7, wholesaleMinor: 227, hotspot: false, topUp: false });
    expect(rp.supplierPlan.coverages).toEqual([expect.objectContaining({ countryIso2: "XQ", operators: [{ name: "XQ Mobile Ltd", tech: ["4G", "5G"] }] })]);
    const unl = await db.retailPlan.findUniqueOrThrow({ where: { id: retailIdFor("ESIM-XQ-1D-UNLIMITED-NOROAM") }, include: { supplierPlan: true } });
    expect(unl.supplierPlan).toMatchObject({ dataMb: null, fairUsage: "1GB/day at full speed, then 512 kbps" });
    expect((await db.supplier.findUniqueOrThrow({ where: { id: "zendit" } })).isSandbox).toBe(true);
  });

  it("offers Zendit drops are hidden on the next sync", async () => {
    await syncZendit(db, [OFFER("ESIM-XQ-7D-1GB-NOROAM", 1, 7, 325)], { isTest: true, only: [dest] });
    expect((await db.retailPlan.findUniqueOrThrow({ where: { id: retailIdFor("ESIM-XQ-1D-UNLIMITED-NOROAM") } })).active).toBe(false);
  });

  it("buying a Zendit plan gets the eSIM from Zendit (test mode → marked sandbox)", async () => {
    const co = (await app.inject({ method: "POST", url: "/v1/checkout", payload: { retailPlanId: retailIdFor("ESIM-XQ-7D-1GB-NOROAM"), email: `z-${randomUUID().slice(0, 6)}@example.com`, idempotencyKey: randomUUID() } })).json();
    expect(co.amount.minor).toBe(325);
    await app.inject({ method: "POST", url: `/v1/sandbox/payments/${co.paymentRef}/complete`, payload: { outcome: "succeeded" } });
    const order = (await app.inject({ url: `/v1/orders/${co.orderId}`, headers: { "x-order-token": co.accessToken } })).json();
    expect(order.status).toBe("FULFILLED");
    const esim = await db.esimProfile.findFirstOrThrow({ where: { orderItem: { orderId: co.orderId } } });
    expect(esim).toMatchObject({ supplierId: "zendit", isSandbox: true });
    expect(esim.iccid).toMatch(/^8994/);
  });
});
