"use client";
// bleusim.com/pay/: the BleuSIM payment page. The plan and its price come from the shop (WooCommerce), the card form
// is Stripe's own Payment Element (card, Apple Pay, Google Pay…), and the order is only marked paid once Stripe
// confirms it server-to-server (see the BleuSIM Connector plugin, class-web-checkout.php).
import { useEffect, useMemo, useRef, useState } from "react";
import { REGIONS, countryByIso2 } from "@bleusim/geospatial";
import { planById } from "@bleusim/catalog";
import { Logo } from "@/components/brand/Logo";
import { formatPrice } from "@/lib/catalog";
import { useCurrency } from "@/lib/currency";
import { CurrencySwitcher } from "@/components/Money";
import { fmt, intlLocale, localePath, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import { readTouch, track } from "@/lib/attribution";
import { loadStripe, myEsimPath, shopApi, ShopError, type CheckoutResult, type Me, type ShopOrder, type ShopPlan } from "@/lib/shop";
import { currentUser, initAuth, onAuthChange, type Who } from "@/lib/auth";
import { PAY_STRINGS } from "./strings";
import { ACCOUNT_STRINGS } from "./account-strings";
import { AccountBox } from "./AccountBox";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const STRIPE_LOCALES: Record<Locale, string> = { en: "en", fr: "fr", es: "es", de: "de", ar: "ar", pt: "pt", it: "it" };

/** Destination name of a plan in the page language. */
export function destinationName(plan: NonNullable<ReturnType<typeof planById>>, lang: Locale, globalName: string) {
  const s = plan.scope;
  if (s.kind === "country") return countryByIso2(s.iso2)?.names[lang] ?? s.iso2;
  if (s.kind === "region") return REGIONS.find((r) => r.id === s.id)?.names[lang] ?? s.id;
  return globalName;
}
/** "Maroc · 10 GB · 30 jours" from a SKU, or the shop's name when the plan is unknown here. */
export function planLabel(sku: string | undefined, fallback: string, lang: Locale, S: { unlimited: string; days: string }, globalName: string) {
  const p = sku ? planById(sku) : null;
  if (!p) return fallback;
  return `${destinationName(p, lang, globalName)} · ${p.dataGb === null ? S.unlimited : `${p.dataGb} GB`} · ${fmt(S.days, { n: p.validityDays })}`;
}

export function PayShell({ lang, children, note }: { lang: Locale; children: React.ReactNode; note?: string }) {
  return (
    <div className="min-h-dvh bg-[#F4F7FC] text-ice-900">
      <header className="border-b border-[#DCE3EE] bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <a href={localePath(lang, "/")} aria-label="BleuSIM" className="h-7"><Logo className="h-7" adaptive /></a>
          {note && <span className="flex items-center gap-2 text-sm text-[#5B6B86]"><LockIcon />{note}</span>}
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8 md:py-12">{children}</main>
    </div>
  );
}
const LockIcon = () => (
  <svg aria-hidden viewBox="0 0 20 20" className="size-4" fill="currentColor"><path d="M10 2a4 4 0 0 0-4 4v2H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9a1 1 0 0 0-1-1h-1V6a4 4 0 0 0-4-4Zm-2 6V6a2 2 0 1 1 4 0v2H8Z" /></svg>
);

export function PayView() {
  const { locale: lang, t: dict } = useI18n();
  const S = PAY_STRINGS[lang];
  const A = ACCOUNT_STRINGS[lang];
  const il = intlLocale(lang);
  const [planId, setPlanId] = useState("");
  const [qty, setQty] = useState(1);
  const [shop, setShop] = useState<ShopPlan | null>(null);
  const [fatal, setFatal] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [compat, setCompat] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formReady, setFormReady] = useState(false);
  const [who, setWho] = useState<Who | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [useCredits, setUseCredits] = useState(true);
  const { code: curCode, list: curList, ready: curReady } = useCurrency();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const stripeRef = useRef<any>(null); const elementsRef = useRef<any>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const idem = useMemo(() => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`), []);

  // Plan from the address (?plan=bls-ma-10gb-30d&qty=1), price from the shop.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const id = (p.get("plan") ?? "").toLowerCase();
    setPlanId(id);
    setQty(Math.min(5, Math.max(1, Number.parseInt(p.get("qty") ?? "1", 10) || 1)));
    if (!/^bls-[a-z0-9-]{3,40}$/.test(id)) { setFatal(S.unknownPlan); return; }
  }, [S]);
  // Price from the shop, in the visitor's currency (asked again when they change it in the menu).
  useEffect(() => {
    if (!planId || !curReady || !/^bls-[a-z0-9-]{3,40}$/.test(planId)) return;
    let alive = true;
    shopApi<ShopPlan>(`/plan?sku=${encodeURIComponent(planId.toUpperCase())}&cur=${encodeURIComponent(curCode)}`)
      .then((sp) => { if (!alive) return; if (sp.accounts?.enabled) initAuth(sp.accounts); setShop(sp); if (!sp.stripe.ready) setFatal(S.notOpen); })
      .catch((e) => alive && setFatal(e instanceof ShopError && e.status === 404 ? S.unknownPlan : S.genericError));
    return () => { alive = false; };
  }, [S, planId, curCode, curReady]);

  const local = planId ? planById(planId) : null;
  const unit = shop?.price ?? local?.price.amount ?? 0;
  const currency = shop?.currency ?? local?.price.currency ?? "USD";
  // Credits and cashback are kept in USD; shown here in the order's currency at today's rate (the shop does the same).
  const rate = currency === "USD" ? 1 : (curList.find((c) => c.code === currency)?.rate ?? 1);
  const mu = curList.find((c) => c.code === currency)?.decimals === 0 ? 1 : 100; // Stripe amounts: cents, or yen
  const total = Math.round(unit * qty * 100) / 100;
  const cents = Math.round(unit * mu) * qty;

  // Account (Supabase) and BleuSIM credits.
  const accounts = shop?.accounts;
  const lastToken = useRef<string | null | undefined>(undefined);
  const refreshWho = async () => {
    const w = await currentUser();
    if ((w?.token ?? null) === lastToken.current) return; // Supabase fires several auth events per sign-in
    lastToken.current = w?.token ?? null;
    setWho(w);
    setMe(w ? await shopApi<Me>("/me", { token: w.token }).catch(() => null) : null);
  };
  useEffect(() => {
    if (!accounts?.enabled) return;
    refreshWho();
    return onAuthChange(() => { refreshWho(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accounts?.enabled]);
  const balanceCents = Math.floor((me?.credits.balance ?? 0) * rate * mu);
  let creditCents = useCredits ? Math.min(balanceCents, cents) : 0;
  const floor = mu === 1 ? 100 : 50; // Stripe minimum charge (about 0.50; ¥100)
  if (creditCents < cents && cents - creditCents < floor) creditCents = Math.max(0, cents - floor);
  const payCents = cents - creditCents;
  const earnCents = accounts?.enabled ? Math.floor((payCents / mu * 100 / rate * (accounts.credits.cashbackPercent ?? 0)) / 100) : 0; // USD cents
  const needSignIn = !!accounts?.required && !who;

  // Stripe Payment Element (deferred intent: the PaymentIntent is created only when the customer pays).
  useEffect(() => {
    if (!shop?.stripe.ready || shop.stripe.mock || !shop.stripe.publishableKey || !mountRef.current || elementsRef.current) return;
    let cancelled = false;
    loadStripe(shop.stripe.publishableKey).then((stripe) => {
      if (cancelled || !mountRef.current) return;
      stripeRef.current = stripe;
      const elements = stripe.elements({
        mode: "payment", amount: cents, currency: currency.toLowerCase(), locale: STRIPE_LOCALES[lang],
        appearance: { theme: "stripe", variables: { colorPrimary: "#0047D6", colorText: "#0B1B3F", borderRadius: "12px", fontFamily: "Inter, system-ui, sans-serif" } },
        fonts: [{ cssSrc: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" }],
      });
      const pe = elements.create("payment", { layout: { type: "accordion", defaultCollapsed: false, radios: false, spacedAccordionItems: true }, fields: { billingDetails: { email: "never" } } });
      pe.on("ready", () => setFormReady(true));
      pe.mount(mountRef.current);
      elementsRef.current = elements;
    }).catch(() => setErr(S.stripeLoadFailed));
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop]);
  useEffect(() => { if (payCents > 0) elementsRef.current?.update({ amount: payCents, currency: currency.toLowerCase() }); }, [payCents, currency]);

  useEffect(() => {
    if (shop && local) track("begin_checkout", { currency, value: total, items: [{ item_id: shop.sku, item_name: shop.name, quantity: qty, price: unit }] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shop]);

  const attribution = () => { const tt = readTouch(); return tt ? { source: tt.source, medium: tt.medium, campaign: tt.campaign } : undefined; };
  const done = (o: CheckoutResult) => {
    track("purchase", { transaction_id: String(o.order), currency, value: o.total, items: [{ item_id: shop!.sku, item_name: shop!.name, quantity: qty, price: unit }] });
    window.location.assign(myEsimPath(lang, o.order, o.key));
  };

  async function submit(e: React.FormEvent, mockPay = false) {
    e.preventDefault();
    if (!shop || busy) return;
    setErr(null);
    if (needSignIn) { setErr(A.signTitle); document.getElementById("acct-h")?.scrollIntoView({ behavior: "smooth" }); return; }
    const buyer = who?.email ?? email.trim();
    if (!EMAIL_RE.test(buyer)) { setErr(S.emailHint); document.getElementById("email")?.focus(); return; }
    const byCard = payCents > 0;
    setBusy(true);
    try {
      const stripe = stripeRef.current; const elements = elementsRef.current;
      if (!mockPay && byCard) {
        if (!stripe || !elements) throw new Error(S.stripeLoadFailed);
        const { error: subErr } = await elements.submit();
        if (subErr) { setErr(subErr.message ?? S.genericError); setBusy(false); return; }
      }
      const o = await shopApi<CheckoutResult>("/checkout", { method: "POST", token: who?.token, json: { sku: shop.sku, qty, email: buyer, lang, idem, currency, useCredits: creditCents > 0, attribution: attribution() } });
      if (o.paid) return done(o);
      if (mockPay) {
        await shopApi<ShopOrder>("/confirm", { method: "POST", json: { order: o.order, key: o.key, mockPay: true } });
        return done(o);
      }
      const { error } = await stripe.confirmPayment({
        elements, clientSecret: o.clientSecret, redirect: "if_required",
        confirmParams: { return_url: `${window.location.origin}${myEsimPath(lang, o.order, o.key)}`, payment_method_data: { billing_details: { email: buyer } } },
      });
      if (error) { setErr(error.message ?? S.genericError); setBusy(false); return; }
      await shopApi<ShopOrder>("/confirm", { method: "POST", json: { order: o.order, key: o.key } }).catch(() => null);
      done(o);
    } catch (e2) {
      setErr(e2 instanceof ShopError ? e2.message : (e2 as Error).message || S.genericError);
      setBusy(false);
    }
  }

  const destName = local ? destinationName(local, lang, dict.common.global) : shop?.name ?? "";
  const dataLabel = local ? (local.dataGb === null ? S.unlimited : `${local.dataGb} GB`) : "";

  if (fatal) {
    return (
      <PayShell lang={lang}>
        <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-[#DCE3EE] bg-white p-8 text-center">
          <p className="text-lg font-semibold">{fatal}</p>
          <a href={localePath(lang, "/destinations/")} className="mt-5 inline-block rounded-full bg-[#0047D6] px-6 py-3 font-medium text-white">{S.backToDestinations}</a>
        </div>
      </PayShell>
    );
  }

  const legal = (() => {
    const parts = S.terms.split(/(\{terms\}|\{privacy\})/);
    return parts.map((p, i) => p === "{terms}" ? <a key={i} href={localePath(lang, "/terms/")} className="underline">{S.termsLink}</a>
      : p === "{privacy}" ? <a key={i} href={localePath(lang, "/privacy/")} className="underline">{S.privacyLink}</a> : <span key={i}>{p}</span>);
  })();

  return (
    <PayShell lang={lang} note={S.secure}>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_360px] md:gap-8">
        <form onSubmit={(e) => submit(e)} className="order-2 rounded-3xl border border-[#DCE3EE] bg-white p-6 md:order-1 md:p-8" noValidate>
          <h1 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">{S.payTitle}</h1>
          {shop?.stripe.test && <p role="note" className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900">{S.testBanner}</p>}

          {accounts?.enabled && <div className="mt-6"><AccountBox A={A} who={who} onChange={refreshWho} mock={accounts.mock && !accounts.supabaseUrl} /></div>}
          {!who && !accounts?.required && <div className="mt-6">
            <label htmlFor="email" className="block text-sm font-medium">{S.email}</label>
            <input id="email" type="email" inputMode="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 h-12 w-full rounded-xl border border-[#DCE3EE] bg-white px-4 text-base outline-none focus:border-[#0047D6] focus:ring-2 focus:ring-[#0047D6]/20" />
            <p className="mt-1.5 text-xs text-[#5B6B86]">{S.emailHint}</p>
          </div>}

          {who && balanceCents > 0 && (
            <label className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-[#BFE6D2] bg-[#EFFAF4] px-4 py-3">
              <span><span className="block text-sm font-medium">{A.useCredits}</span><span className="text-xs text-[#2A6A4A]">{fmt(A.available, { amount: formatPrice(balanceCents / mu, currency, il) })}{me?.credits.test ? ` · ${A.testCredits}` : ""}</span></span>
              <input type="checkbox" checked={useCredits} onChange={(e) => setUseCredits(e.target.checked)} className="size-5 accent-[#0E7A4A]" />
            </label>
          )}

          <div hidden={payCents === 0 || needSignIn}>
          <h2 className="mt-7 text-sm font-medium">{S.payment}</h2>
          {shop?.stripe.mock ? (
            <p className="mt-2 rounded-xl border border-dashed border-[#DCE3EE] p-4 text-sm text-[#5B6B86]">Stripe (local test double)</p>
          ) : (
            <div className="mt-2 min-h-[120px]">
              <div ref={mountRef} />
              {!formReady && <div aria-busy className="h-[120px] animate-pulse rounded-xl bg-[#F4F7FC]" />}
            </div>
          )}
          </div>

          <label className="mt-6 flex items-start gap-3 text-sm">
            <input type="checkbox" required checked={compat} onChange={(e) => setCompat(e.target.checked)} className="mt-0.5 size-4 accent-[#0047D6]" />
            <span>{S.compat} <a href={`${localePath(lang, "/")}#devices`} className="text-[#0047D6] underline">{S.checkDevices}</a></span>
          </label>

          {err && <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{err}</p>}

          {shop?.stripe.mock && payCents > 0 ? (
            <button type="button" disabled={busy || !compat || needSignIn} onClick={(e) => submit(e as unknown as React.FormEvent, true)} className="mt-6 h-13 w-full rounded-full bg-[#0047D6] py-3.5 font-semibold text-white disabled:opacity-50">{busy ? S.paying : S.mockPay}</button>
          ) : (
            <button disabled={busy || !compat || !shop || needSignIn || (payCents > 0 && !formReady)} className="mt-6 flex h-13 w-full items-center justify-center gap-2 rounded-full bg-[#0047D6] py-3.5 font-semibold text-white transition hover:bg-[#003BB3] disabled:opacity-50">
              <LockIcon />{busy ? S.paying : payCents === 0 ? A.payCredits : fmt(S.pay, { price: formatPrice(payCents / mu, currency, il) })}
            </button>
          )}
          <p className="mt-3 text-center text-xs text-[#5B6B86]">{legal}</p>
        </form>

        <aside aria-label={S.yourPlan} className="order-1 h-fit rounded-3xl border border-[#DCE3EE] bg-white p-6 md:order-2 md:sticky md:top-6">
          <p className="text-xs font-medium uppercase tracking-wide text-[#5B6B86]">{S.yourPlan}</p>
          <div className="mt-2 flex items-center gap-3">
            {local?.scope.kind === "country" && <img src={`/flags/${local.scope.iso2.toLowerCase()}.svg`} alt="" width={36} height={36} className="size-9 rounded-full border border-[#DCE3EE] object-cover" />}
            <div>
              <p className="font-display text-xl font-semibold">{destName || "…"}</p>
              {local && <p className="text-sm text-[#5B6B86]">{dataLabel} · {fmt(S.days, { n: local.validityDays })}</p>}
            </div>
          </div>
          <ul className="mt-5 space-y-2 text-sm text-[#2A3550]">
            {S.facts.map((f) => <li key={f} className="flex gap-2"><span aria-hidden className="text-[#18B26B]">✓</span>{f}</li>)}
          </ul>
          <div className="mt-5 flex items-center justify-between border-t border-[#DCE3EE] pt-4">
            <div><span id="qty-l" className="text-sm font-medium">{S.esims}</span><p className="text-xs text-[#5B6B86]">{S.esimsHint}</p></div>
            <div role="group" aria-labelledby="qty-l" className="flex items-center gap-1">
              <button type="button" aria-label={S.removeOne} disabled={busy || qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid size-9 place-items-center rounded-full border border-[#DCE3EE] text-lg disabled:opacity-35">−</button>
              <output aria-live="polite" className="w-7 text-center font-semibold">{qty}</output>
              <button type="button" aria-label={S.addOne} disabled={busy || qty >= 5} onClick={() => setQty((q) => q + 1)} className="grid size-9 place-items-center rounded-full border border-[#DCE3EE] text-lg disabled:opacity-35">+</button>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="flex items-center gap-2 text-sm font-medium">{S.total}<CurrencySwitcher tone="adaptive" /></span>
            <span className={`font-display font-semibold ${creditCents > 0 ? "text-base text-[#5B6B86] line-through" : "text-2xl"}`}>{shop ? formatPrice(total, currency, il) : S.loading}</span>
          </div>
          {creditCents > 0 && (<>
            <div className="mt-2 flex items-baseline justify-between text-sm text-[#0E7A4A]"><span>{A.creditsLine}</span><span>−{formatPrice(creditCents / mu, currency, il)}</span></div>
            <div className="mt-2 flex items-baseline justify-between"><span className="text-sm font-medium">{A.toPay}</span><span className="font-display text-2xl font-semibold">{formatPrice(payCents / mu, currency, il)}</span></div>
          </>)}
          {earnCents > 0 && (
            <div className="mt-4 rounded-xl bg-[#EEF3FF] px-3 py-2.5 text-sm">
              <div className="flex justify-between font-medium text-[#0047D6]"><span>{A.earn}</span><span>+{formatPrice(earnCents / 100, "USD", il)}</span></div>
              <p className="mt-0.5 text-xs text-[#5B6B86]">{fmt(A.earnHint, { pct: accounts!.credits.cashbackPercent })}</p>
            </div>
          )}
        </aside>
      </div>
    </PayShell>
  );
}
