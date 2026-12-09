"use client";
// bleusim.com/account/: sign in, then the customer's eSIM orders and BleuSIM credits (balance and history).
import { useEffect, useRef, useState } from "react";
import { fmt, intlLocale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import { formatPrice } from "@/lib/catalog";
import { currentUser, initAuth, onAuthChange, type Who } from "@/lib/auth";
import { myEsimPath, shopApi, type Me, type ShopPlan } from "@/lib/shop";
import { PayShell, planLabel } from "./PayView";
import { PAY_STRINGS } from "./strings";
import { ACCOUNT_STRINGS } from "./account-strings";
import { AccountBox } from "./AccountBox";

export function AccountView() {
  const { locale: lang, t: dict } = useI18n();
  const S = PAY_STRINGS[lang];
  const A = ACCOUNT_STRINGS[lang];
  const il = intlLocale(lang);
  const [ready, setReady] = useState(false);
  const [mock, setMock] = useState(false);
  const [who, setWho] = useState<Who | null>(null);
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState(false);

  const lastToken = useRef<string | null | undefined>(undefined);
  const refresh = async () => {
    const w = await currentUser();
    if ((w?.token ?? null) === lastToken.current) return; // Supabase fires several auth events per sign-in
    lastToken.current = w?.token ?? null;
    setWho(w);
    setErr(false);
    setMe(w ? await shopApi<Me>("/me", { token: w.token }).catch(() => { setErr(true); return null; }) : null);
  };
  useEffect(() => {
    // Any plan gives the shop's sign-in settings.
    shopApi<ShopPlan>("/plan?sku=BLS-MA-10GB-30D").then((sp) => {
      if (sp.accounts?.enabled) { initAuth(sp.accounts); setMock(sp.accounts.mock && !sp.accounts.supabaseUrl); }
      setReady(true);
      refresh();
      return undefined;
    }).catch(() => { setReady(true); setErr(true); });
    return onAuthChange(() => { refresh(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const cur = me?.credits.currency ?? "USD";
  const date = (d: string | null) => (d ? new Date(d).toLocaleDateString(il, { day: "numeric", month: "short", year: "numeric" }) : "");

  return (
    <PayShell lang={lang}>
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight">{A.account}</h1>
        {ready && <AccountBox A={A} who={who} onChange={refresh} mock={mock} />}
        {err && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800">{A.error}</p>}
        {who && me && (<>
          <section className="rounded-3xl border border-[#DCE3EE] bg-white p-6">
            <h2 className="text-lg font-semibold">{A.credits}</h2>
            <p className="mt-2 text-sm text-[#5B6B86]">{A.balance}</p>
            <p className="font-display text-3xl font-semibold text-[#0E7A4A]">{formatPrice(me.credits.balance, cur, il)}</p>
            {me.credits.test && <p className="mt-1 text-xs text-amber-800">{A.testCredits}</p>}
            <p className="mt-2 text-sm text-[#5B6B86]">{fmt(A.earnHint, { pct: me.credits.rules.cashbackPercent })}</p>
            {me.history.length > 0 && (<>
              <h3 className="mt-5 text-sm font-medium">{A.history}</h3>
              <ul className="mt-2 divide-y divide-[#EDF1F7] text-sm">
                {me.history.map((h, i) => (
                  <li key={i} className="flex items-start justify-between gap-3 py-2.5">
                    <span><span className="block">{A.kinds[h.kind] ?? h.kind}{h.order ? ` · #${h.order}` : ""}</span>
                      <span className="text-xs text-[#5B6B86]">{date(h.createdAt)}{h.amount > 0 && h.expiresAt && h.remaining > 0 ? ` · ${fmt(A.expires, { date: date(h.expiresAt) })}` : ""}</span></span>
                    <span className={h.amount > 0 ? "font-medium text-[#0E7A4A]" : "text-[#5B6B86]"}>{h.amount > 0 ? "+" : "−"}{formatPrice(Math.abs(h.amount), cur, il)}</span>
                  </li>
                ))}
              </ul>
            </>)}
          </section>
          <section className="rounded-3xl border border-[#DCE3EE] bg-white p-6">
            <h2 className="text-lg font-semibold">{A.myEsims}</h2>
            {me.orders.length === 0 ? <p className="mt-2 text-sm text-[#5B6B86]">{A.noEsims}</p> : (
              <ul className="mt-3 divide-y divide-[#EDF1F7]">
                {me.orders.map((o) => (
                  <li key={o.order} className="flex items-center justify-between gap-3 py-3">
                    <span><span className="block font-medium">{o.items.map((it) => planLabel(it.sku, it.name, lang, S, dict.common.global)).join(", ")}</span>
                      <span className="text-xs text-[#5B6B86]">#{o.number} · {date(o.date)}</span></span>
                    <a href={myEsimPath(lang, o.order, o.key)} className="shrink-0 rounded-full border border-[#C9D3E3] px-4 py-2 text-sm font-medium hover:bg-[#F4F7FC]">{A.open}</a>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>)}
      </div>
    </PayShell>
  );
}
