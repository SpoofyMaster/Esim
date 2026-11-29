import { defineConfig } from "vitest/config";
// Tests create accounts and orders: they use their own database when DATABASE_URL_TEST is set
// (locally: postgresql://bleusim:bleusim_dev@localhost:5432/bleusim_test), so the dev database stays clean.
export default defineConfig({
  test: { env: process.env.DATABASE_URL_TEST ? { DATABASE_URL: process.env.DATABASE_URL_TEST } : {} },
});
