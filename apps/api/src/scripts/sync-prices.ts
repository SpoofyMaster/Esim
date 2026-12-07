// Puts the validated price list into the database. Run: pnpm --filter @bleusim/api sync:prices (needs DATABASE_URL).
import { createDb } from "@bleusim/database";
import { syncPriceList } from "../price-list-sync";

const db = createDb();
try {
  console.log(await syncPriceList(db));
} finally {
  await db.$disconnect();
}
