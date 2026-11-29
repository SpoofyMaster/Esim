import { randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import { z } from "zod";
import type { Db } from "@bleusim/database";
import { sha256, token } from "./crypto";
import { makeReferralCode } from "./credits";
import { SocialNotConfigured, type SocialVerifier } from "./social";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number, opts: { N: number; r: number; p: number; maxmem: number }) => Promise<Buffer>;
const PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 32, PARAMS);
  return `scrypt$${PARAMS.N}$${salt.toString("base64")}$${key.toString("base64")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [alg, n, salt, key] = stored.split("$");
  if (alg !== "scrypt" || !salt || !key) return false;
  const k = await scrypt(pw, Buffer.from(salt, "base64"), 32, { ...PARAMS, N: Number(n) });
  const expected = Buffer.from(key, "base64");
  return expected.length === k.length && timingSafeEqual(expected, k);
}

export const COOKIE = "bs_session";
const SESSION_DAYS = 30;
const Credentials = z.object({ email: z.email().max(254), password: z.string().min(10, "Use at least 10 characters").max(200) });

export interface AuthUser { id: string; email: string; name: string | null; role: string }
declare module "fastify" { interface FastifyRequest { user: AuthUser | null } }

/** Root-level hook: resolves the session cookie into req.user for every route. */
export function installUserResolver(app: FastifyInstance, db: Db) {
  app.decorateRequest("user", null);
  app.addHook("preHandler", async (req) => {
    const raw = req.cookies?.[COOKIE];
    if (!raw) return;
    const s = await db.session.findUnique({ where: { tokenHash: sha256(raw) }, include: { user: true } });
    if (!s || s.expiresAt < new Date() || s.user.deletedAt) return;
    req.user = { id: s.user.id, email: s.user.email, name: s.user.name, role: s.user.role };
  });
}

export async function authRoutes(app: FastifyInstance, opts: { db: Db; secureCookies: boolean; social?: SocialVerifier }) {
  const { db } = opts;

  async function startSession(req: FastifyRequest, reply: FastifyReply, userId: string) {
    const t = token(32);
    await db.session.create({ data: { userId, tokenHash: sha256(t), userAgent: req.headers["user-agent"]?.slice(0, 200), ip: req.ip, expiresAt: new Date(Date.now() + SESSION_DAYS * 864e5) } });
    reply.setCookie(COOKIE, t, { path: "/", httpOnly: true, sameSite: "lax", secure: opts.secureCookies, maxAge: SESSION_DAYS * 86400 });
  }

  const strict = { config: { rateLimit: { max: 10, timeWindow: "1 minute" } } };

  app.post("/auth/register", strict, async (req, reply) => {
    const body = Credentials.extend({ name: z.string().max(80).optional(), referralCode: z.string().trim().max(20).optional() }).parse(req.body);
    const email = body.email.toLowerCase();
    if (await db.user.findUnique({ where: { email } })) return reply.status(409).send({ error: "email_taken", message: "An account with this email already exists" });
    // A friend's code links the accounts; both get credits when this account's first order is delivered.
    const referrer = body.referralCode ? await db.user.findUnique({ where: { referralCode: body.referralCode.toUpperCase() } }) : null;
    if (body.referralCode && (!referrer || referrer.deletedAt)) return reply.status(400).send({ error: "invalid_referral_code", message: "This referral code doesn't exist" });
    const passwordHash = await hashPassword(body.password);
    let user = null;
    for (let i = 0; !user && i < 8; i++) {
      try { user = await db.user.create({ data: { email, name: body.name, passwordHash, referralCode: makeReferralCode(body.name || email), referredById: referrer?.id } }); }
      catch (e) { if ((e as { code?: string }).code !== "P2002" || i === 7) throw e; } // referral code taken: draw another
    }
    if (!user) throw new Error("unreachable");
    // Orders placed earlier as a guest with this email are linked only after email verification (not built yet).
    await startSession(req, reply, user.id);
    await db.auditLog.create({ data: { actorId: user.id, action: "user.registered", ip: req.ip } });
    return reply.status(201).send({ user: { id: user.id, email: user.email, name: user.name } });
  });

  app.post("/auth/login", strict, async (req, reply) => {
    const body = Credentials.parse(req.body);
    const user = await db.user.findUnique({ where: { email: body.email.toLowerCase() } });
    const ok = user?.passwordHash && !user.deletedAt ? await verifyPassword(body.password, user.passwordHash) : (await hashPassword(body.password), false); // constant-ish time
    if (!user || !ok) return reply.status(401).send({ error: "invalid_credentials", message: "Email or password is incorrect" });
    await startSession(req, reply, user.id);
    await db.auditLog.create({ data: { actorId: user.id, action: "user.login", ip: req.ip } });
    return { user: { id: user.id, email: user.email, name: user.name } };
  });

  // Sign in with Apple / Google. Finds the account linked to this provider identity; otherwise links the account
  // with the same (provider-verified) email; otherwise creates one. Apple shares the name only on first sign-in.
  app.post("/auth/:provider", strict, async (req, reply) => {
    const { provider } = z.object({ provider: z.enum(["apple", "google"]) }).parse(req.params);
    const body = z.object({ idToken: z.string().min(20).max(8000), name: z.string().max(80).optional(), referralCode: z.string().trim().max(20).optional() }).parse(req.body);
    if (!opts.social) return reply.status(503).send({ error: "not_configured", message: "This sign-in method isn't available yet" });
    let id;
    try { id = await opts.social.verify(provider, body.idToken); }
    catch (e) {
      if (e instanceof SocialNotConfigured) return reply.status(503).send({ error: "not_configured", message: "This sign-in method isn't available yet" });
      return reply.status(401).send({ error: "invalid_token", message: "Sign-in couldn't be verified. Please try again." });
    }
    const linked = await db.oAuthAccount.findUnique({ where: { provider_providerAccountId: { provider, providerAccountId: id.sub } }, include: { user: true } });
    let user = linked && !linked.user.deletedAt ? linked.user : null;
    if (!user) {
      if (!id.email || !id.emailVerified) return reply.status(400).send({ error: "email_required", message: "We need a verified email to create your account" });
      const existing = await db.user.findUnique({ where: { email: id.email } });
      if (existing?.deletedAt) return reply.status(409).send({ error: "email_taken", message: "This email can't be used" });
      if (existing) user = existing;
      else {
        const referrer = body.referralCode ? await db.user.findUnique({ where: { referralCode: body.referralCode.toUpperCase() } }) : null;
        for (let i = 0; !user && i < 8; i++) {
          try { user = await db.user.create({ data: { email: id.email, name: body.name, emailVerifiedAt: new Date(), referralCode: makeReferralCode(body.name || id.email), referredById: referrer && !referrer.deletedAt ? referrer.id : undefined } }); }
          catch (e) { if ((e as { code?: string }).code !== "P2002" || i === 7) throw e; }
        }
      }
      await db.oAuthAccount.upsert({ where: { provider_providerAccountId: { provider, providerAccountId: id.sub } }, update: { userId: user!.id }, create: { provider, providerAccountId: id.sub, userId: user!.id } });
    }
    await startSession(req, reply, user!.id);
    await db.auditLog.create({ data: { actorId: user!.id, action: `user.login.${provider}`, ip: req.ip } });
    return { user: { id: user!.id, email: user!.email, name: user!.name } };
  });

  app.post("/auth/logout", async (req, reply) => {
    const raw = req.cookies?.[COOKIE];
    if (raw) await db.session.deleteMany({ where: { tokenHash: sha256(raw) } });
    reply.clearCookie(COOKIE, { path: "/" });
    return { ok: true };
  });

  app.get("/me", async (req, reply) => {
    if (!req.user) return reply.status(401).send({ error: "unauthenticated", message: "Sign in required" });
    return { user: req.user };
  });

  // Account deletion (App Store guideline 5.1.1(v), GDPR art. 17). Personal data is erased, sessions and
  // sign-in links end, unspent credits are cancelled. Orders stay (accounting law) under their order email.
  app.delete("/me", strict, async (req, reply) => {
    if (!req.user) return reply.status(401).send({ error: "unauthenticated", message: "Sign in required" });
    const { confirm } = z.object({ confirm: z.literal(true) }).parse(req.body ?? {});
    void confirm;
    const id = req.user.id;
    await db.$transaction([
      db.session.deleteMany({ where: { userId: id } }),
      db.oAuthAccount.deleteMany({ where: { userId: id } }),
      db.creditEntry.updateMany({ where: { userId: id, remainingMinor: { gt: 0 } }, data: { remainingMinor: 0 } }),
      db.user.update({ where: { id }, data: {
        email: `deleted-${id}@deleted.bleusim.invalid`, name: null, passwordHash: null, mfaSecret: null,
        marketingConsent: false, referralCode: `DELETED-${id}`, deletedAt: new Date(),
      } }),
    ]);
    await db.auditLog.create({ data: { actorId: id, action: "user.deleted", target: `user:${id}`, ip: req.ip } });
    reply.clearCookie(COOKIE, { path: "/" });
    return { ok: true };
  });
}

export function requireUser(req: FastifyRequest, reply: FastifyReply): AuthUser | null {
  if (!req.user) { reply.status(401).send({ error: "unauthenticated", message: "Sign in required" }); return null; }
  return req.user;
}
