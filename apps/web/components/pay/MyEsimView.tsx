"use client";
// bleusim.com/my-esim/?order=…&key=…: after paying (and from the link in the e-mail) the customer sees the order here,
// then the eSIM itself as soon as eSIM Access has issued it: one-tap install buttons, QR code, activation code.
import { useEffect, useState } from "react";
import { fmt, localePath } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import { shopApi, type ShopEsim, type ShopOrder } from "@/lib/shop";
import { PayShell, planLabel } from "./PayView";
import { PAY_STRINGS, type PayStrings } from "./strings";

const POLL_MS = 4000;
const POLL_MAX_MS = 15 * 60 * 1000;

export function MyEsimView() {
  const { locale: lang, t: dict } = useI18n();
  const S = PAY_STRINGS[lang];
  const label = (sku: string | undefined, name: string) => planLabel(sku, name, lang, S, dict.common.global);
  const [order, setOrder] = useState<ShopOrder | null>(null);
  const [missing, setMissing] = useState(false);
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const id = p.get("order") ?? ""; const key = p.get("key") ?? "";
    if (!/^\d+$/.test(id) || !/^wc_order_[A-Za-z0-9]+$/.test(key)) { setMissing(true); return; }
    setJustPaid(p.has("payment_intent") || document.referrer.includes("/pay/"));
    const q = `order=${id}&key=${encodeURIComponent(key)}`;
    let stop = false; const started = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = async (first: boolean) => {
      try {
        // First call asks Stripe about the payment (covers a return from 3-D Secure); then we just read the status.
        const o = first ? await shopApi<ShopOrder>("/confirm", { method: "POST", json: { order: Number(id), key } }).catch(() => shopApi<ShopOrder>(`/order?${q}`))
          : await shopApi<ShopOrder>(`/order?${q}`);
        if (stop) return;
        setOrder(o);
        const waiting = o.state === "preparing" || (o.state === "unpaid" && Date.now() - started < 3 * 60 * 1000);
        if (waiting && Date.now() - started < POLL_MAX_MS) timer = setTimeout(() => tick(o.state === "unpaid"), POLL_MS);
      } catch {
        if (!stop) setMissing(true);
      }
    };
    tick(true);
    return () => { stop = true; if (timer) clearTimeout(timer); };
  }, []);

  if (missing) {
    return (
      <PayShell lang={lang}>
        <div role="alert" className="mx-auto max-w-lg rounded-3xl border border-[#DCE3EE] bg-white p-8 text-center">
          <p className="font-semibold">{S.notFound}</p>
          <p className="mt-2 text-sm text-[#5B6B86]">{S.help}</p>
        </div>
      </PayShell>
    );
  }
  if (!order) return <PayShell lang={lang}><div aria-busy className="mx-auto h-64 max-w-2xl animate-pulse rounded-3xl bg-white" /></PayShell>;

  const items = order.items.map((i) => (i.qty > 1 ? `${i.qty} × ${label(i.sku, i.name)}` : label(i.sku, i.name))).join(", ");
  return (
    <PayShell lang={lang}>
      <div className="mx-auto max-w-2xl">
        <p className="text-sm text-[#5B6B86]">{fmt(S.orderTitle, { n: order.number })} · {items}</p>
        {order.state === "ready" ? (
          <>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">{S.ready}</h1>
            <p className="mt-2 text-[#2A3550]">{S.readyIntro}</p>
            <div className="mt-6 space-y-5">{order.esims.map((e) => <EsimCard key={e.iccid || e.activationCode} e={{ ...e, name: label(e.sku, e.name) }} S={S} />)}</div>
          </>
        ) : order.state === "preparing" || (order.state === "unpaid" && justPaid) ? (
          <Status tone="blue" title={order.state === "preparing" ? S.thanks : S.checkingPayment} body={`${order.state === "preparing" ? S.preparing : ""} ${fmt(S.sentTo, { email: order.email })}`} spinner />
        ) : order.state === "delayed" ? (
          <Status tone="amber" title={S.thanks} body={fmt(S.delayed, { email: order.email })} />
        ) : (
          <Status tone="grey" title={order.state === "refunded" ? S.refunded : order.state === "cancelled" ? S.cancelled : S.unpaid} body="" />
        )}
        <p className="mt-8 text-sm text-[#5B6B86]">{S.help} <a href={localePath(lang, "/")} className="underline">bleusim.com</a></p>
      </div>
    </PayShell>
  );
}

function Status({ tone, title, body, spinner }: { tone: "blue" | "amber" | "grey"; title: string; body: string; spinner?: boolean }) {
  const c = { blue: "border-[#0047D6]/20 bg-white", amber: "border-amber-300 bg-amber-50", grey: "border-[#DCE3EE] bg-white" }[tone];
  return (
    <div role="status" aria-live="polite" className={`mt-4 rounded-3xl border p-7 ${c}`}>
      <div className="flex items-center gap-3">
        {spinner && <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-[#0047D6] border-t-transparent" />}
        <h1 className="font-display text-2xl font-semibold tracking-tight">{title}</h1>
      </div>
      {body.trim() && <p className="mt-3 text-[#2A3550]">{body}</p>}
    </div>
  );
}

function EsimCard({ e, S }: { e: ShopEsim; S: PayStrings }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(e.activationCode); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* ignore */ } };
  return (
    <section className="rounded-3xl border border-[#DCE3EE] bg-white p-6">
      <h2 className="font-semibold">{e.name}</h2>
      {e.activationCode && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <a href={e.iphone} className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#0047D6] px-5 font-semibold text-white">{S.installIphone}</a>
          <a href={e.android} className="flex h-12 flex-1 items-center justify-center rounded-full bg-[#0B1B3F] px-5 font-semibold text-white">{S.installAndroid}</a>
        </div>
      )}
      {e.qr && (
        <div className="mt-5 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          <img src={e.qr} alt="eSIM QR code" width={200} height={200} className="size-[200px] rounded-xl border border-[#DCE3EE] bg-white p-2" />
          <p className="text-sm text-[#2A3550]">{S.scan}</p>
        </div>
      )}
      {e.activationCode && (
        <div className="mt-5">
          <p className="text-sm text-[#5B6B86]">{S.manual}</p>
          <div className="mt-1.5 flex items-center gap-2">
            <code className="flex-1 break-all rounded-xl bg-[#F4F7FC] px-3 py-2 text-sm" dir="ltr">{e.activationCode}</code>
            <button type="button" onClick={copy} className="h-10 rounded-full border border-[#DCE3EE] px-4 text-sm font-medium">{copied ? S.copied : S.copy}</button>
          </div>
        </div>
      )}
      <p className="mt-4 text-xs text-[#5B6B86]" dir="ltr">ICCID {e.iccid}</p>
    </section>
  );
}
