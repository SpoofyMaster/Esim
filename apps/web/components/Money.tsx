"use client";
// Prices in the visitor's currency. The static HTML carries the US$ price; once the browser knows the currency
// (remembered choice, or the country from the IP address), the same element shows A$, € or £.
import { intlLocale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/client";
import { formatMoney, priceIn, setCurrency, useCurrency } from "@/lib/currency";

export function useMoney() {
  const { locale } = useI18n();
  const { code, list, ready } = useCurrency();
  const il = intlLocale(locale);
  return {
    code, list, ready,
    /** The plan's price in the chosen currency. */
    price: (usd: number, plan?: string) => priceIn(usd, plan, code, list),
    /** Formatted: "A$21.99". */
    fmt: (usd: number, plan?: string) => { const p = priceIn(usd, plan, code, list); return formatMoney(p.amount, p.currency, il); },
  };
}

export function Money({ usd, plan }: { usd: number; plan?: string }) {
  const m = useMoney();
  return <span data-price>{m.fmt(usd, plan)}</span>;
}

/** A sentence with a {price} placeholder, e.g. "From {price}". */
export function MoneyFill({ template, usd, plan, vars }: { template: string; usd: number; plan?: string; vars?: Record<string, string | number> }) {
  const m = useMoney();
  const text = template.replace(/\{(\w+)\}/g, (_, k: string) => (k === "price" ? m.fmt(usd, plan) : String(vars?.[k] ?? `{${k}}`)));
  return <>{text}</>;
}

/** Currency menu, next to the language menu (code on the button, "A$ - Australian dollar" in the list). */
export function CurrencySwitcher({ tone = "dark" }: { tone?: "dark" | "adaptive" }) {
  const { t } = useI18n();
  const { code, list } = useCurrency();
  const cls = tone === "dark" ? "border-white/15 text-ice-100 hover:border-white/35" : "border-ice-200 bg-white text-ice-900 hover:border-ice-400";
  const label = (t.common as Record<string, string>).currency ?? "Currency";
  return (
    <label className={`relative inline-flex h-9 cursor-pointer items-center rounded-full border ps-3 pe-7 text-sm focus-within:ring-2 focus-within:ring-cyan-400 ${cls}`}>
      <span className="sr-only">{label}</span>
      <span aria-hidden>{code}</span>
      <select value={code} onChange={(e) => setCurrency(e.target.value)} data-testid="currency-switcher" aria-label={label}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0">
        {list.map((c) => <option key={c.code} value={c.code} className="bg-white text-ice-900">{c.symbol} - {c.name}</option>)}
      </select>
      <svg aria-hidden width="10" height="10" viewBox="0 0 10 10" className="pointer-events-none absolute end-3 opacity-70"><path d="M1 3l4 4 4-4" stroke="currentColor" fill="none" strokeWidth="1.5" /></svg>
    </label>
  );
}
