import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { makeApp } from "./helpers";

let ctx: Awaited<ReturnType<typeof makeApp>>;
beforeAll(async () => { ctx = await makeApp(); });
afterAll(async () => { await ctx.app.close(); await ctx.db.$disconnect(); });

const password = "correct horse battery";
const cookieOf = (r: { cookies: { name: string; value: string }[] }) => { const c = r.cookies.find((x) => x.name === "bs_session"); return c ? `bs_session=${c.value}` : ""; };
const mail = (p: string) => `${p}-${randomUUID().slice(0, 8)}@example.com`;
const PLAN = "dev-jp-3-30";

async function register(email: string, referralCode?: string) {
  const r = await ctx.app.inject({ method: "POST", url: "/v1/auth/register", payload: { email, password, name: "Test", ...(referralCode ? { referralCode } : {}) } });
  return { status: r.statusCode, cookie: cookieOf(r) };
}
const credits = async (cookie: string) => (await ctx.app.inject({ url: "/v1/me/credits", headers: { cookie } })).json();
async function buy(cookie: string, email: string, opts: { useCredits?: boolean; outcome?: "succeeded" | "failed"; plan?: string } = {}) {
  const co = (await ctx.app.inject({ method: "POST", url: "/v1/checkout", headers: { cookie }, payload: { retailPlanId: opts.plan ?? PLAN, email, idempotencyKey: randomUUID(), useCredits: opts.useCredits } })).json();
  if (co.paymentRef) await ctx.app.inject({ method: "POST", url: `/v1/sandbox/payments/${co.paymentRef}/complete`, payload: { outcome: opts.outcome ?? "succeeded" } });
  return co;
}

describe("credits: referral, cashback, spending, vouchers", () => {
  const aEmail = mail("ref-a"), bEmail = mail("ref-b");
  let a = "", b = "", aCode = "", price = 0;

  it("gives every new account a short, readable referral code", async () => {
    a = (await register(aEmail)).cookie;
    const c = await credits(a);
    aCode = c.referralCode;
    expect(aCode).toMatch(/^[A-Z]{1,6}\d{4}$/);
    expect(c.balance.minor).toBe(0);
    expect(c.rules).toMatchObject({ referralMinor: 300, cashbackPercent: 2, validityMonths: 12 });
    price = (await ctx.db.retailPlan.findUniqueOrThrow({ where: { id: PLAN } })).priceMinor;
  });

  it("rejects an unknown referral code at sign-up", async () => {
    expect((await register(mail("bad"), "NOPE0000")).status).toBe(400);
  });

  it("friend's first delivered order: 3.00 for both, plus 2 % cashback for the friend", async () => {
    b = (await register(bEmail, aCode.toLowerCase())).cookie;
    const co = await buy(b, bEmail);
    expect(co.paid).toBe(false);
    const cb = Math.floor((price * 2) / 100);
    const bc = await credits(b);
    expect(bc.balance.minor).toBe(300 + cb);
    expect(bc.history.map((h: { kind: string }) => h.kind).sort()).toEqual(["CASHBACK", "REFERRAL_WELCOME"]);
    const ac = await credits(a);
    expect(ac.balance.minor).toBe(300);
    expect(ac.friendsInvited).toBe(1);
    expect(bc.canAddReferral).toBe(false);
  });

  it("second order: cashback only, no second referral reward", async () => {
    const before = (await credits(b)).balance.minor;
    await buy(b, bEmail);
    expect((await credits(b)).balance.minor).toBe(before + Math.floor((price * 2) / 100));
    expect((await credits(a)).balance.minor).toBe(300);
  });

  it("uses credits on an order and gives them back if the payment fails", async () => {
    const before = (await credits(b)).balance.minor;
    expect(before).toBeLessThan(price);
    const co = await buy(b, bEmail, { useCredits: true, outcome: "failed" });
    expect(co.credits.minor).toBe(before);
    expect(co.amount.minor).toBe(price - before);
    const after = await credits(b);
    expect(after.balance.minor).toBe(before);
    expect(after.history.some((h: { kind: string }) => h.kind === "REFUND")).toBe(true);
  });

  it("an order fully covered by credits needs no payment and is delivered at once", async () => {
    const cheap = await ctx.db.retailPlan.findFirstOrThrow({ where: { active: true, currency: "USD" }, orderBy: { priceMinor: "asc" } });
    const ua = await ctx.db.user.findUniqueOrThrow({ where: { email: aEmail } });
    await ctx.db.creditEntry.create({ data: { userId: ua.id, kind: "ADJUSTMENT", amountMinor: 1000, remainingMinor: 1000, currency: "USD", expiresAt: new Date(Date.now() + 864e5) } });
    const before = (await credits(a)).balance.minor; // 300 + 1000
    const co = await buy(a, aEmail, { useCredits: true, plan: cheap.id });
    expect(co.paid).toBe(true);
    expect(co.paymentRef).toBeNull();
    expect(co.amount.minor).toBe(0);
    expect(co.credits.minor).toBe(cheap.priceMinor);
    const order = (await ctx.app.inject({ url: `/v1/orders/${co.orderId}`, headers: { "x-order-token": co.accessToken } })).json();
    expect(order.status).toBe("FULFILLED");
    expect(order.items[0].esim).not.toBeNull();
    // Nothing was paid, so no cashback on it.
    expect((await credits(a)).balance.minor).toBe(before - cheap.priceMinor);
  });

  it("guests and useCredits:false never touch credits", async () => {
    const before = (await credits(b)).balance.minor;
    const guest = await buy("", mail("guest"), { useCredits: true });
    expect(guest.credits.minor).toBe(0);
    await buy(b, bEmail, { useCredits: false });
    expect((await credits(b)).balance.minor).toBeGreaterThanOrEqual(before);
  });

  it("expired credits don't count", async () => {
    const before = (await credits(b)).balance.minor;
    const u = await ctx.db.user.findUniqueOrThrow({ where: { email: bEmail } });
    await ctx.db.creditEntry.create({ data: { userId: u.id, kind: "ADJUSTMENT", amountMinor: 500, remainingMinor: 500, currency: "USD", expiresAt: new Date(Date.now() - 1000) } });
    const c = await credits(b);
    expect(c.balance.minor).toBe(before);
    expect(c.history.find((h: { kind: string }) => h.kind === "ADJUSTMENT").expired).toBe(true);
  });

  it("voucher codes add credits once per account", async () => {
    const code = "GIFT" + randomUUID().slice(0, 6).toUpperCase().replace(/[^A-Z0-9]/g, "X");
    await ctx.db.promotion.create({ data: { code, creditMinor: 500, currency: "USD", maxUses: 1 } });
    const before = (await credits(a)).balance.minor;
    const r = await ctx.app.inject({ method: "POST", url: "/v1/me/credits/redeem", headers: { cookie: a }, payload: { code: code.toLowerCase() } });
    expect(r.statusCode).toBe(200);
    expect(r.json().balance.minor).toBe(before + 500);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/credits/redeem", headers: { cookie: a }, payload: { code } })).statusCode).toBe(409);
    // maxUses 1: nobody else can use it now
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/credits/redeem", headers: { cookie: b }, payload: { code } })).statusCode).toBe(400);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/credits/redeem", headers: { cookie: a }, payload: { code: "DOESNOTEXIST" } })).statusCode).toBe(400);
  });

  it("a friend's code can be added later, but not your own and not after a first order", async () => {
    const c = (await register(mail("late"))).cookie;
    const own = (await credits(c)).referralCode;
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/referral", headers: { cookie: c }, payload: { code: own } })).statusCode).toBe(400);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/referral", headers: { cookie: c }, payload: { code: aCode } })).statusCode).toBe(200);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/referral", headers: { cookie: c }, payload: { code: aCode } })).statusCode).toBe(409);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/referral", headers: { cookie: b }, payload: { code: aCode } })).statusCode).toBe(409);
  });

  it("credits endpoints need a session", async () => {
    expect((await ctx.app.inject("/v1/me/credits")).statusCode).toBe(401);
    expect((await ctx.app.inject({ method: "POST", url: "/v1/me/credits/redeem", payload: { code: "X1234" } })).statusCode).toBe(401);
  });
});
