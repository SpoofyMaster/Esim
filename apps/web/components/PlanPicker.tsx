"use client";
// The plan picker on every sales page: plan cards with a radio choice (the recommended plan first), one unlimited
// card with a day stepper, the usage rule, quantity, the total and "Go to checkout". The same layout as the app's
// plans screen. Every plan is in the server-rendered HTML; only the selection is client state.
import { payPath } from "@/lib/shop";
import { priceIn, useCurrency } from "@/lib/currency";
import { formatPrice } from "@/lib/catalog-format";
import { isLocale } from "@/lib/i18n";
import { useMemo, useRef, useState } from "react";
import { planGroups, defaultPlan, bundleName, usageLabel, dataExitLabel, type Plan, type PlanGroup } from "@bleusim/catalog";
import type { Dict } from "@/lib/i18n/dict/en";

type S = Dict["plans"];
export interface PlanPickerProps {
  plans: Plan[];
  strings: S;
  intl: string;
  name: string;
  kind: "country" | "region" | "global";
  regionName: string;
  /** Country names (coverage and data exit) in the page language. */
  names: Record<string, string>;
  cashbackPct: number;
  /** "{n} GB" in the page language. */
  gb: string;
  /** Guides next to the purchase box (compatibility, activation), once published. */
  help?: { href: string; label: string }[];
}

const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
export const MAX_QTY = 5;

export function PlanPicker({ plans, strings: t, intl, name, kind, regionName, names, cashbackPct, gb, help = [] }: PlanPickerProps) {
  const groups = useMemo(() => planGroups(plans), [plans]);
  const [g, setG] = useState(0);
  const group = groups[g] ?? groups[0]!;
  const [planId, setPlanId] = useState(() => defaultPlan(group)?.id ?? "");
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  const plan = group.plans.find((p) => p.id === planId) ?? defaultPlan(group)!;
  const { code: cur, list: curList } = useCurrency();
  // Prices in the visitor's currency (same rule as the shop, which recomputes at checkout).
  const money = (usd: number, id?: string, q = 1) => { const x = priceIn(usd, id, cur, curList); return formatPrice(Math.round(x.amount * q * 100) / 100, x.currency, intl); };
  const daysOf = (n: number) => fill(n === 1 ? t.day : t.days, { n });
  const nameOf = (iso2: string) => names[iso2] ?? iso2;
  const groupLabel = (x: PlanGroup) => bundleName(x.coverage, regionName, nameOf, t);
  const usage = usageLabel(plan.usage, plan, t);
  const exit = dataExitLabel(plan.dataExit, nameOf, t.europe, t.or);
  const tech = plan.tech?.length ? plan.tech : [...new Set(plan.networks.flatMap((n) => n.tech))];
  const multi = plan.coverage.length > 1;
  const cheapest = group.plans.reduce((a, b) => (b.price.amount < a.price.amount ? b : a));

  const chooseGroup = (i: number) => { setG(i); setPlanId(defaultPlan(groups[i]!)?.id ?? ""); };
  const tabs = [t.tabFeatures, t.tabDescription, t.tabTechnical];

  return (
    <div>
      {groups.length > 1 && (
        <div className="mb-5">
          <label htmlFor="bundle" className="text-sm font-medium text-ice-600">{t.coverage}</label>
          <select id="bundle" value={g} onChange={(e) => chooseGroup(Number(e.target.value))}
            className="mt-1.5 block h-12 w-full rounded-xl border border-ice-200 bg-white px-3 text-base font-medium focus-visible:outline-2 focus-visible:outline-blue-500">
            {groups.map((x, i) => <option key={x.bundle ?? i} value={i}>{groupLabel(x)}</option>)}
          </select>
        </div>
      )}

      <fieldset>
        <legend className="sr-only">{fill(t.choose, { name })}</legend>
        {/* Plan cards: a grid of equal cards (radio, size, days, price, credits badge). The recommended plan carries a tab
            on top; the selected card gets a dark outline. */}
        <div className="grid grid-cols-2 gap-3 pt-6 sm:grid-cols-3">
          {group.cards.map((c) => {
            if (c.kind === "unlimited") {
              const sel = c.options.find((o) => o.id === plan.id);
              const shown = sel ?? c.options[Math.min(1, c.options.length - 1)]!;
              const idx = c.options.indexOf(shown);
              const move = (d: number) => { const o = c.options[idx + d]; if (o) { setPlanId(o.id); } };
              const rule = usageLabel(shown.usage, shown, t);
              return (
                <Card key="unlimited" on={!!sel}>
                  <label className="flex cursor-pointer flex-col">
                    <input type="radio" name="plan" value={shown.id} checked={!!sel} onChange={() => setPlanId(shown.id)} className="peer sr-only" />
                    <Radio on={!!sel} />
                    <span className="mt-3 block text-[17px] font-medium leading-tight text-ice-900">{t.unlimited}</span>
                  </label>
                  <div role="group" aria-label={t.unlimited} className="mt-2 flex items-center justify-between rounded-full border border-ice-200 px-1.5 py-1">
                    <StepButton label={t.fewerDays} disabled={idx <= 0} onClick={() => { move(-1); }}>−</StepButton>
                    <output aria-live="polite" className="whitespace-nowrap text-sm"><span className="font-medium text-ice-900">{shown.validityDays}</span> <span className="text-ice-500">{shown.validityDays === 1 ? t.day.replace("{n}", "").trim() : t.days.replace("{n}", "").trim()}</span></output>
                    <StepButton label={t.moreDays} disabled={idx >= c.options.length - 1} onClick={() => { move(1); }}>+</StepButton>
                  </div>
                  {rule[0] && <span className="mt-1.5 block text-xs leading-snug text-ice-500">{rule[0]}</span>}
                  <span className="mt-auto block pt-4 text-[17px] font-medium text-ice-900">{money(shown.price.amount, shown.id)}</span>
                  <Badge>{fill(t.credits, { pct: cashbackPct })}</Badge>
                </Card>
              );
            }
            const p = c.plan;
            const on = p.id === plan.id;
            return (
              <Card key={p.id} on={on} tab={p.featured ? t.recommended : undefined}>
                <label className="flex flex-1 cursor-pointer flex-col">
                  <input type="radio" name="plan" value={p.id} checked={on} onChange={() => setPlanId(p.id)} className="peer sr-only" />
                  <Radio on={on} />
                  <span className="mt-3 block text-[17px] font-medium leading-tight text-ice-900">{fill(gb, { n: p.dataGb! })}</span>
                  <span className="mt-2 block text-[15px] text-ice-500">{daysOf(p.validityDays)}</span>
                  <span className="mt-auto block pt-4 text-[17px] font-medium text-ice-900">{money(p.price.amount, p.id)}</span>
                  <Badge>{fill(t.credits, { pct: cashbackPct })}</Badge>
                </label>
              </Card>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-5 grid gap-3">
        {usage.length > 0 && (
          <div className="rounded-2xl bg-ice-50 p-4">
            <p className="text-sm font-semibold">{t.includesTitle}</p>
            <ul className="mt-2 space-y-1.5 text-sm text-ice-700">
              {usage.map((u) => <li key={u} className="flex gap-2"><Check />{u}</li>)}
            </ul>
          </div>
        )}
        <div className="flex gap-3 rounded-2xl bg-ice-50 p-4">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-blue-500">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2"><path d="M2 16l20-6-3-3-6 2-6-4-2 1 4 5-4 1-2-1-1 1z" strokeLinejoin="round" /></svg>
          </span>
          <div><p className="text-sm font-semibold">{t.startsTitle}</p><p className="mt-0.5 text-sm text-ice-600">{multi ? t.startsBodyMulti : fill(t.startsBody, { name })}{plan.activation.windowDays ? ` ${fill(t.installWindow, { n: plan.activation.windowDays })}` : ""}</p></div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p id="qty-l" className="flex items-center gap-1.5 text-[15px] font-medium text-ice-900">{t.qty}
          <span title={t.qtyHint} className="grid size-4 place-items-center rounded-full border border-ice-500 text-[10px] font-semibold text-ice-600" aria-hidden>i</span>
          <span className="sr-only">{t.qtyHint}</span>
        </p>
        <div role="group" aria-labelledby="qty-l" className="flex items-center gap-3 rounded-full border border-ice-200 p-1.5">
          <StepButton big label={t.less} disabled={qty <= 1} onClick={() => setQty((q) => Math.max(1, q - 1))}>−</StepButton>
          <output aria-live="polite" className="min-w-14 text-center text-[15px]"><span className="font-semibold text-ice-900">{qty}</span> <span className="text-ice-500">eSIM</span></output>
          <StepButton big label={t.more} disabled={qty >= MAX_QTY} onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}>+</StepButton>
        </div>
      </div>

      <div className="mt-5 flex items-baseline justify-between">
        <span className="text-sm text-ice-600">{t.totalLabel}</span>
        <span className="font-display text-2xl font-semibold">{money(plan.price.amount, plan.id, qty)}</span>
      </div>
      <a href={payPath(plan.id, qty, isLocale(intl.slice(0, 2)) ? (intl.slice(0, 2) as "en") : "en", cur)}
        className="mt-3 flex h-12 w-full items-center justify-center rounded-full bg-blue-500 text-base font-semibold text-white transition hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500">
        {t.checkout}
      </a>
      <button type="button" onClick={() => dialog.current?.showModal()}
        className="mt-3 flex h-12 w-full items-center justify-center rounded-full border border-ice-900 text-base font-medium text-ice-900 hover:bg-ice-50">
        {t.compat}
      </button>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-ice-600">
        {[t.trustPay, t.trustDelivery, t.trustData].map((x) => <li key={x} className="flex items-center gap-1.5"><Check />{x}</li>)}
      </ul>

      {help.length > 0 && <p className="mt-3 text-center text-xs text-ice-600">{help.map((h, i) => <span key={h.href}>{i > 0 && " · "}<a href={h.href} className="text-blue-600 underline">{h.label}</a></span>)}</p>}

      <dialog ref={dialog} aria-labelledby="compat-h" className="m-auto max-w-md rounded-3xl p-6 backdrop:bg-ice-900/40">
        <h2 id="compat-h" className="font-display text-xl font-semibold">{t.compatTitle}</h2>
        <p className="mt-2 text-sm text-ice-700">{t.compatBody}</p>
        <form method="dialog"><button className="mt-5 h-11 w-full rounded-xl bg-blue-500 font-medium text-white hover:bg-blue-600">{t.close}</button></form>
      </dialog>

      <section className="mt-6 border-t border-ice-200 pt-6">
        <div role="tablist" aria-label={name} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-ice-200 p-1">
          {tabs.map((label, i) => (
            <button key={label} role="tab" id={`tab-${i}`} aria-selected={tab === i} aria-controls={`panel-${i}`} tabIndex={tab === i ? 0 : -1}
              onClick={() => setTab(i)}
              onKeyDown={(e) => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const n = (i + (e.key === "ArrowRight" ? 1 : 2)) % 3; setTab(n); document.getElementById(`tab-${n}`)?.focus(); } }}
              className={`shrink-0 rounded-full px-4 py-1.5 text-[15px] font-medium transition ${tab === i ? "bg-ice-900 text-white" : "text-ice-900 hover:bg-ice-50"}`}>{label}</button>
          ))}
        </div>
        <div role="tabpanel" id="panel-0" aria-labelledby="tab-0" hidden={tab !== 0} className="pt-5">
          <ul className="grid gap-2.5 text-sm text-ice-700">
            {[t.feat1, t.feat2, tech.length ? fill(t.feat3, { tech: tech.join(" / ") }) : null, multi ? fill(t.feat4, { n: plan.coverage.length }) : null, fill(t.feat5, { pct: cashbackPct })]
              .filter(Boolean).map((x) => <li key={x} className="flex gap-2"><Check />{x}</li>)}
          </ul>
        </div>
        <div role="tabpanel" id="panel-1" aria-labelledby="tab-1" hidden={tab !== 1} className="pt-5 text-sm leading-relaxed text-ice-700">
          <p>{fill(kind === "country" ? t.descCountry : t.descMulti, { name, price: money(cheapest.price.amount, cheapest.id), count: group.plans.length })}</p>
        </div>
        <div role="tabpanel" id="panel-2" aria-labelledby="tab-2" hidden={tab !== 2} className="pt-5">
          <dl className="divide-y divide-ice-100 text-sm">
            <Row k={t.techOperators}>
              {plan.networks.length ? (
                <ul className={`space-y-1 ${multi ? "max-h-64 overflow-y-auto pe-2" : ""}`}>
                  {(multi ? [...new Set(plan.networks.map((n) => n.iso2))] : [plan.coverage[0]!]).map((iso) => (
                    <li key={iso}>{multi && <span className="font-medium">{nameOf(iso)}: </span>}
                      {plan.networks.filter((n) => n.iso2 === iso).map((n) => n.operator + (n.tech.length ? ` (${n.tech.join("/")})` : "")).join(", ")}</li>
                  ))}
                </ul>
              ) : t.notListed}
            </Row>
            <Row k={t.techNetwork}>{tech.length ? tech.join(" / ") : t.notListed}</Row>
            {exit && <Row k={t.techDataExit}>{exit}<span className="block text-xs text-ice-500">{t.techDataExitHint}</span></Row>}
            <Row k={t.techActivation}>{t.techActivationValue}</Row>
            <Row k={t.techType}>{t.techTypeValue}</Row>
            {/* Every plan of this bundle with its price: the same list as the page's structured data (T5). */}
            <Row k={t.techPrices}>
              <ul className="space-y-1">
                {group.plans.map((p) => <li key={p.id}>{p.dataGb === null ? t.unlimited : fill(gb, { n: p.dataGb })} · {daysOf(p.validityDays)}: <span className="font-medium text-ice-900">{money(p.price.amount, p.id)}</span></li>)}
              </ul>
            </Row>
            <Row k={t.techSku}><code className="text-xs">{plan.id.toUpperCase()}</code></Row>
          </dl>
        </div>
      </section>
    </div>
  );
}

function Card({ on, tab, children }: { on: boolean; tab?: string; children: React.ReactNode }) {
  return (
    <div className={`relative flex min-h-48 flex-col rounded-2xl border bg-white p-4 transition ${on ? "border-ice-900" : "border-ice-200 hover:border-ice-400"} ${tab ? "rounded-t-none sm:rounded-t-none" : ""}`}>
      {tab && <span className={`absolute -inset-x-px -top-6 flex h-6 items-center justify-center rounded-t-2xl text-xs font-medium text-white ${on ? "bg-ice-900" : "bg-blue-500"}`}>{tab}</span>}
      {children}
    </div>
  );
}
function Radio({ on }: { on: boolean }) {
  return <span aria-hidden className={`block size-4 shrink-0 rounded-full transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-blue-500 ${on ? "border-[5px] border-ice-900" : "border border-ice-300"}`} />;
}
function Badge({ children }: { children: React.ReactNode }) {
  return <span className="mt-2 flex items-center justify-center gap-1 self-start whitespace-nowrap rounded-md bg-blue-50 px-1.5 py-0.5 text-[10.5px] font-medium text-blue-700 sm:self-stretch"><svg aria-hidden viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="1.5" y="3.5" width="13" height="9" rx="1.5" /><path d="M10.5 8h2" /></svg>{children}</span>;
}
function Check() {
  return <svg aria-hidden viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0 text-blue-500" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 8.5l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
function StepButton({ label, disabled, onClick, big, children }: { label: string; disabled: boolean; onClick: () => void; big?: boolean; children: React.ReactNode }) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={`grid place-items-center rounded-full text-ice-900 transition hover:bg-ice-100 disabled:text-ice-300 disabled:hover:bg-transparent ${big ? "size-9 border border-ice-300 text-xl" : "size-7 text-lg"}`}>{children}</button>;
}
function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr]"><dt className="font-medium text-ice-900">{k}</dt><dd className="text-ice-700">{children}</dd></div>;
}
