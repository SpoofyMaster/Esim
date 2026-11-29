import { createDb } from "@bleusim/database";
import { createSandboxProvider } from "@bleusim/provider-adapters";
import { buildApp } from "../src/app";
import { makeSealer } from "../src/crypto";
import type { PaymentGateway } from "../src/payments";
import type { SocialVerifier } from "../src/social";
export const TEST_SECRET = "test-webhook-secret";
export async function makeApp(providerOpts: { failEveryNth?: number } = {}, extra: { payments?: PaymentGateway; social?: SocialVerifier } = {}) {
  const db = createDb();
  const app = await buildApp({ db, provider: createSandboxProvider(providerOpts), sealer: makeSealer(Buffer.alloc(32, 7).toString("base64")), webhookSecret: TEST_SECRET, payments: extra.payments, social: extra.social });
  return { db, app };
}
