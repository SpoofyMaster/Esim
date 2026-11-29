import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { randomUUID } from "node:crypto";
import { SignJWT, createLocalJWKSet, exportJWK, generateKeyPair } from "jose";
import { makeApp } from "./helpers";
import { createSocialVerifier } from "../src/social";

// Real signature, issuer and audience checks (jose), with locally generated keys standing in for Apple's.
let ctx: Awaited<ReturnType<typeof makeApp>>;
let priv: CryptoKey, otherPriv: CryptoKey;
const APPLE_ISS = "https://appleid.apple.com", AUD = "com.bleusim.app";

beforeAll(async () => {
  const kp = await generateKeyPair("RS256"), other = await generateKeyPair("RS256");
  priv = kp.privateKey; otherPriv = other.privateKey;
  const jwk = { ...(await exportJWK(kp.publicKey)), kid: "k1", alg: "RS256" };
  const social = createSocialVerifier({ apple: { keys: createLocalJWKSet({ keys: [jwk] }), issuer: APPLE_ISS, audiences: [AUD] } }); // google not configured
  ctx = await makeApp({}, { social });
});
afterAll(async () => { await ctx.app.close(); await ctx.db.$disconnect(); });

const token = (claims: Record<string, unknown>, o: { key?: CryptoKey; aud?: string; iss?: string } = {}) =>
  new SignJWT(claims).setProtectedHeader({ alg: "RS256", kid: "k1" }).setIssuer(o.iss ?? APPLE_ISS).setAudience(o.aud ?? AUD).setIssuedAt().setExpirationTime("5m").sign(o.key ?? priv);
const apple = (idToken: string, extra: object = {}) => ctx.app.inject({ method: "POST", url: "/v1/auth/apple", payload: { idToken, ...extra } });

describe("Sign in with Apple / Google", () => {
  const sub = "001234." + randomUUID().slice(0, 8), email = `ap-${randomUUID().slice(0, 8)}@privaterelay.appleid.com`;

  it("creates an account on first sign-in and signs in again with the same Apple id", async () => {
    const r = await apple(await token({ sub, email, email_verified: "true" }), { name: "Ada" });
    expect(r.statusCode).toBe(200);
    expect(r.cookies.find((c) => c.name === "bs_session")?.httpOnly).toBe(true);
    const u = await ctx.db.user.findUniqueOrThrow({ where: { email } });
    expect(u.passwordHash).toBeNull();
    expect(u.emailVerifiedAt).not.toBeNull();
    const again = await apple(await token({ sub })); // Apple omits email on later sign-ins
    expect(again.json().user.id).toBe(u.id);
  });

  it("links an existing email account instead of creating a second one", async () => {
    const e = `link-${randomUUID().slice(0, 8)}@example.com`;
    await ctx.app.inject({ method: "POST", url: "/v1/auth/register", payload: { email: e, password: "correct horse battery" } });
    const r = await apple(await token({ sub: "002." + randomUUID().slice(0, 8), email: e, email_verified: true }));
    expect(r.statusCode).toBe(200);
    expect(await ctx.db.user.count({ where: { email: e } })).toBe(1);
    expect(await ctx.db.oAuthAccount.count({ where: { user: { email: e } } })).toBe(1);
  });

  it("refuses forged, wrong-audience, wrong-issuer and unverified-email tokens", async () => {
    expect((await apple(await token({ sub: "x1", email: "a@b.co", email_verified: true }, { key: otherPriv }))).statusCode).toBe(401);
    expect((await apple(await token({ sub: "x2", email: "a@b.co", email_verified: true }, { aud: "com.someone.else" }))).statusCode).toBe(401);
    expect((await apple(await token({ sub: "x3", email: "a@b.co", email_verified: true }, { iss: "https://evil.example" }))).statusCode).toBe(401);
    expect((await apple(await token({ sub: "x4", email: "u@b.co", email_verified: false }))).statusCode).toBe(400);
    expect((await apple("not-a-jwt-but-long-enough-xxxxxxxx")).statusCode).toBe(401);
  });

  it("answers 503 for a provider that isn't configured (Google until client ids exist)", async () => {
    const r = await ctx.app.inject({ method: "POST", url: "/v1/auth/google", payload: { idToken: await token({ sub: "g1" }) } });
    expect(r.statusCode).toBe(503);
  });
});
