import Fastify, { type FastifyError } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import cookie from "@fastify/cookie";
import { installUserResolver, authRoutes } from "./auth";
import { accountRoutes } from "./routes/account";
import { adminRoutes } from "./routes/admin";
import { createProvisioner, providerRouter } from "./provisioning";
import type { Db } from "@bleusim/database";
import { ZodError } from "zod";
import { catalogRoutes } from "./routes/catalog";
import { commerceRoutes } from "./routes/commerce";
import { creditRoutes } from "./routes/credits";
import type { EsimProvider } from "@bleusim/provider-adapters";
import type { Sealer } from "./crypto";
import type { PaymentGateway } from "./payments";
import type { SocialVerifier } from "./social";

export interface AppOptions { db: Db; provider: EsimProvider; /** more suppliers (Zendit, ...), picked by SupplierPlan.supplierId */ providers?: EsimProvider[]; sealer: Sealer; webhookSecret: string; payments?: PaymentGateway; social?: SocialVerifier; corsOrigins?: string[]; logger?: boolean }

export async function buildApp({ db, provider, providers = [], sealer, webhookSecret, payments, social, corsOrigins = ["http://localhost:3000"], logger = false }: AppOptions) {
  const app = Fastify({ logger, trustProxy: true, bodyLimit: 256 * 1024 });
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, { origin: corsOrigins, credentials: true });
  await app.register(rateLimit, { max: 300, timeWindow: "1 minute" });
  await app.register(cookie);
  installUserResolver(app, db);
  app.get("/health", async () => ({ ok: true }));
  app.setErrorHandler((err: FastifyError, _req, reply) => {
    if (err instanceof ZodError) return reply.status(400).send({ error: "invalid_request", issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })) });
    const status = err.statusCode ?? 500;
    if (status >= 500) app.log.error(err);
    reply.status(status).send({ error: status >= 500 ? "internal_error" : err.code ?? "bad_request", message: status >= 500 ? "Something went wrong" : err.message });
  });
  await app.register(catalogRoutes, { prefix: "/v1", db });
  const providerFor = providerRouter([provider, ...providers]);
  await app.register(commerceRoutes, { prefix: "/v1", db, providerFor, sealer, webhookSecret, payments });
  await app.register(authRoutes, { prefix: "/v1", db, secureCookies: process.env.NODE_ENV === "production", social });
  await app.register(accountRoutes, { prefix: "/v1", db, providerFor, sealer });
  await app.register(creditRoutes, { prefix: "/v1", db });
  await app.register(adminRoutes, { prefix: "/v1", db, provisionOrder: createProvisioner({ db, providerFor, sealer }) });
  return app;
}
