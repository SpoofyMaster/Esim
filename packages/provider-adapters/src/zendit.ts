// Zendit eSIM supplier (https://developers.zendit.io/api/). Written from the official API reference and checked
// against Badr's Zendit account in Test Mode (2026-12-02): purchases are asynchronous (ACCEPTED → … → DONE/FAILED),
// money is a prepaid USD wallet in minor units, and the transaction id we send is the idempotency key.
// Webhooks are not signed, so this adapter never trusts a callback: it always reads the transaction back.
import { ProviderError, type EsimProvider, type UsageResult } from "./index";

export interface ZenditMoney { currency: string; currencyDivisor: number; fixed: number; suggestedFixed?: number }
export interface ZenditOffer {
  offerId: string; enabled: boolean; country: string; regions: string[]; subTypes: string[];
  notes?: string; shortNotes?: string; durationDays: number; dataGB: number; dataUnlimited: boolean;
  price: ZenditMoney; cost: ZenditMoney; dataSpeeds?: string[];
  roaming?: { country: string; dataSpeeds?: string[]; networks?: { brand: string; brandName?: string; dataSpeeds?: string[] }[] }[];
}
export interface ZenditPurchase {
  transactionId: string; status: "ACCEPTED" | "AUTHORIZED" | "IN_PROGRESS" | "DONE" | "FAILED" | string;
  offerId?: string; error?: { code?: string; description?: string; message?: string } | null;
  confirmation?: { iccid?: string; smdpAddress?: string; activationCode?: string; externalReferenceId?: string } | null;
}

export interface ZenditOptions {
  apiKey: string;
  baseUrl?: string;
  /** true for a Test Mode key: profiles are not real and must never be shown as installable. */
  isTest: boolean;
  fetch?: typeof fetch;
  pollMs?: number;
  maxWaitMs?: number;
}

export interface ZenditProvider extends EsimProvider {
  listOffers(): Promise<ZenditOffer[]>;
  balance(): Promise<{ currency: string; minor: number }>;
  purchase(transactionId: string): Promise<ZenditPurchase | null>;
  refund(transactionId: string): Promise<{ status: string }>;
}

/** LPA activation string from Zendit's confirmation. smdpAddress may carry a scheme ("https://…"); an LPA wants the host. */
export function zenditLpa(c: { smdpAddress?: string; externalReferenceId?: string }) {
  const host = (c.smdpAddress ?? "").replace(/^[a-z]+:\/\//i, "").replace(/\/+$/, "");
  const code = c.externalReferenceId ?? "";
  if (!host || !code) return null;
  return { smdpAddress: host, matchingId: code, lpa: `LPA:1$${host}$${code}` };
}

const GB = 1024;

export function createZenditProvider(opts: ZenditOptions): ZenditProvider {
  const base = (opts.baseUrl ?? "https://api.zendit.io/v1").replace(/\/+$/, "");
  const f = opts.fetch ?? fetch;
  const pollMs = opts.pollMs ?? 1500;
  const maxWaitMs = opts.maxWaitMs ?? 45_000;
  const id = "zendit";

  async function call<T>(method: "GET" | "POST", path: string, body?: object, allow404 = false): Promise<T | null> {
    let res: Response;
    try {
      res = await f(base + path, {
        method,
        headers: { Authorization: `Bearer ${opts.apiKey}`, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(30_000),
      });
    } catch (e) {
      throw new ProviderError(id, true, `Zendit unreachable: ${e instanceof Error ? e.message : String(e)}`);
    }
    if (allow404 && res.status === 404) return null;
    const text = await res.text();
    if (!res.ok) {
      // 429 and 5xx are worth retrying; 4xx means the request itself is wrong (bad offer, no balance, ...).
      const retryable = res.status === 429 || res.status >= 500;
      throw new ProviderError(id, retryable, `Zendit ${method} ${path.split("?")[0]} → ${res.status}: ${text.slice(0, 300)}`);
    }
    return (text ? JSON.parse(text) : {}) as T;
  }

  const getPurchase = (tid: string) => call<ZenditPurchase>("GET", `/esim/purchases/${encodeURIComponent(tid)}`, undefined, true);

  /** Starts a purchase unless one with this transaction id exists, then waits for its final state. */
  async function purchaseAndWait(tid: string, body: Record<string, string>) {
    let p = await getPurchase(tid);
    if (!p) {
      try {
        await call("POST", "/esim/purchases", { ...body, transactionId: tid });
      } catch (e) {
        // A duplicate transaction id means an earlier attempt got through: read it back instead of failing.
        if (!(e instanceof ProviderError) || e.retryable || !/duplicate|exist/i.test(e.message)) throw e;
      }
      p = await getPurchase(tid);
    }
    const deadline = Date.now() + maxWaitMs;
    while (!p || (p.status !== "DONE" && p.status !== "FAILED")) {
      if (Date.now() > deadline) throw new ProviderError(id, true, `Zendit purchase ${tid} still ${p?.status ?? "unknown"} after ${maxWaitMs} ms`);
      await new Promise((r) => setTimeout(r, pollMs));
      p = await getPurchase(tid);
    }
    if (p.status === "FAILED") {
      const why = p.error?.description ?? p.error?.message ?? p.error?.code ?? "no reason given";
      throw new ProviderError(id, false, `Zendit purchase ${tid} failed: ${why}`);
    }
    return p;
  }

  return {
    id,
    isSandbox: opts.isTest,

    async provision(req) {
      const p = await purchaseAndWait(req.idempotencyKey, { offerId: req.supplierPlanExternalId });
      const c = p.confirmation ?? {};
      const lpa = zenditLpa(c);
      if (!c.iccid || !lpa) throw new ProviderError(id, false, `Zendit purchase ${req.idempotencyKey} is DONE but has no activation data`);
      return { iccid: c.iccid, lpa: lpa.lpa, smdpAddress: lpa.smdpAddress, matchingId: lpa.matchingId, supplierOrderRef: p.transactionId, isSandbox: opts.isTest };
    },

    async usage(iccid): Promise<UsageResult> {
      const r = await call<{ list?: { initialDataGB?: number; remainingDataGB?: number; unlimited?: boolean; status?: string }[] }>("GET", `/esim/${encodeURIComponent(iccid)}/plans`);
      const plans = r?.list ?? [];
      const unlimited = plans.some((p) => p.unlimited);
      const total = plans.reduce((s, p) => s + (p.initialDataGB ?? 0), 0);
      const left = plans.reduce((s, p) => s + (p.remainingDataGB ?? 0), 0);
      const st = plans.map((p) => (p.status ?? "").toUpperCase());
      const status: UsageResult["status"] = st.includes("ACTIVE") ? "ACTIVE"
        : st.length && st.every((s) => s === "EXPIRED") ? "EXPIRED"
        : st.some((s) => s === "DEPLETED" || s === "FINISHED" || s === "USED") ? "DEPLETED" : "NOT_ACTIVE";
      return { iccid, usedMb: Math.max(0, Math.round((total - left) * GB)), totalMb: unlimited ? null : Math.round(total * GB), status, observedAt: new Date().toISOString() };
    },

    async topUp(iccid, offerId, key) {
      const p = await purchaseAndWait(key, { offerId, iccid });
      return { supplierOrderRef: p.transactionId };
    },

    async listOffers() {
      const all: ZenditOffer[] = [];
      for (let offset = 0; ; offset += 1024) {
        const page = await call<{ list?: ZenditOffer[]; total?: number }>("GET", `/esim/offers?_limit=1024&_offset=${offset}`);
        const list = page?.list ?? [];
        all.push(...list);
        if (list.length < 1024 || (page?.total !== undefined && all.length >= page.total)) break;
      }
      return all;
    },

    async balance() {
      const b = await call<{ currency: string; availableBalance: number }>("GET", "/balance");
      return { currency: b!.currency, minor: b!.availableBalance };
    },

    purchase: getPurchase,

    async refund(tid) {
      return (await call<{ status: string }>("POST", `/esim/purchases/${encodeURIComponent(tid)}/refund`))!;
    },
  };
}

/** From the environment: ZENDIT_API_KEY (required), ZENDIT_TEST_MODE ("false" only for a live key), ZENDIT_BASE_URL. */
export function zenditFromEnv(env: NodeJS.ProcessEnv = process.env): ZenditProvider | undefined {
  const apiKey = env.ZENDIT_API_KEY;
  if (!apiKey) return undefined;
  const isTest = env.ZENDIT_TEST_MODE !== "false";
  if (!isTest && env.ALLOW_LIVE_ESIMS !== "true") throw new Error("Live Zendit purchases refused: set ALLOW_LIVE_ESIMS=true only when Badr approves selling real eSIMs");
  return createZenditProvider({ apiKey, isTest, baseUrl: env.ZENDIT_BASE_URL });
}
