// Sign in with Apple / Google: the app gets an ID token from the provider; the API checks its signature against
// the provider's published keys, the issuer and the audience (our app ids), then signs the person in.
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

export interface SocialIdentity { provider: "apple" | "google"; sub: string; email: string | null; emailVerified: boolean }
export interface SocialVerifier { verify(provider: "apple" | "google", idToken: string): Promise<SocialIdentity> }
export class SocialNotConfigured extends Error {}

interface ProviderConf { keys: JWTVerifyGetKey; issuer: string | string[]; audiences: string[] }

export function createSocialVerifier(conf: Partial<Record<"apple" | "google", ProviderConf>>): SocialVerifier {
  return {
    async verify(provider, idToken) {
      const c = conf[provider];
      if (!c || c.audiences.length === 0) throw new SocialNotConfigured(provider);
      const { payload } = await jwtVerify(idToken, c.keys, { issuer: c.issuer, audience: c.audiences });
      if (!payload.sub) throw new Error("token has no subject");
      const email = typeof payload.email === "string" ? payload.email.toLowerCase() : null;
      const ev = payload.email_verified;
      return { provider, sub: payload.sub, email, emailVerified: ev === true || ev === "true" };
    },
  };
}

const list = (v?: string) => (v ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** APPLE_AUDIENCES (bundle ids, e.g. com.bleusim.app) and GOOGLE_CLIENT_IDS (OAuth client ids), comma-separated. */
export function socialFromEnv(): SocialVerifier {
  return createSocialVerifier({
    apple: { keys: createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys")), issuer: "https://appleid.apple.com", audiences: list(process.env.APPLE_AUDIENCES ?? "com.bleusim.app") },
    google: { keys: createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs")), issuer: ["https://accounts.google.com", "accounts.google.com"], audiences: list(process.env.GOOGLE_CLIENT_IDS) },
  });
}
