// Pulls Zendit's offers and updates the catalog. Run: pnpm --filter @bleusim/api sync:zendit
// Needs DATABASE_URL and ZENDIT_API_KEY. Reads only (no purchase); safe to run as often as wanted (e.g. daily).
import { createDb } from "@bleusim/database";
import { zenditFromEnv } from "@bleusim/provider-adapters";
import { syncZendit } from "../zendit-sync";

const zendit = zenditFromEnv();
if (!zendit) throw new Error("ZENDIT_API_KEY is not set");
const db = createDb();
try {
  const offers = await zendit.listOffers();
  const r = await syncZendit(db, offers, { isTest: zendit.isSandbox });
  const bal = await zendit.balance();
  console.log(JSON.stringify({ mode: zendit.isSandbox ? "test" : "LIVE", offersSeen: offers.length, ...r, walletBalance: `${(bal.minor / 100).toFixed(2)} ${bal.currency}` }, null, 2));
} finally {
  await db.$disconnect();
}
