import { createDb } from "@bleusim/database";
import { createSandboxProvider, zenditFromEnv } from "@bleusim/provider-adapters";
import { buildApp } from "./app";
import { makeSealer } from "./crypto";
import { gatewayFromEnv } from "./payments";
import { socialFromEnv } from "./social";

const required = (k: string, devDefault?: string) => {
  const v = process.env[k] ?? (process.env.NODE_ENV !== "production" ? devDefault : undefined);
  if (!v) throw new Error(`Missing env ${k}`);
  return v;
};
const db = createDb();
const app = await buildApp({
  db,
  provider: createSandboxProvider(),
  // Zendit when ZENDIT_API_KEY is set (Test Mode unless ZENDIT_TEST_MODE=false + ALLOW_LIVE_ESIMS=true)
  providers: [zenditFromEnv()].filter((p) => p !== undefined),
  sealer: makeSealer(required("ESIM_ENC_KEY", "ZGV2LW9ubHktMzItYnl0ZS1rZXktZm9yLWJsZXVzaW0=")),
  webhookSecret: required("SANDBOX_WEBHOOK_SECRET", "dev-sandbox-webhook-secret"),
  social: socialFromEnv(), // Apple: APPLE_AUDIENCES (default com.bleusim.app); Google: GOOGLE_CLIENT_IDS
  payments: gatewayFromEnv(), // Stripe when STRIPE_SECRET_KEY + STRIPE_WEBHOOK_SECRET are set, else sandbox payments
  logger: true,
  corsOrigins: (process.env.CORS_ORIGINS ?? "http://localhost:3000").split(","),
});
await app.listen({ port: Number(process.env.PORT ?? 4000), host: "0.0.0.0" });
