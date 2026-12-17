/** Symbols used when formatting, so a dollar is never a lone "$" (US$, A$, CA$). */
const SYMBOLS: Record<string, string> = { USD: "US$", AUD: "A$", CAD: "CA$", NZD: "NZ$", EUR: "€", GBP: "£", CHF: "CHF" };

/** Intl formatting with our symbols: "US$12.99", "A$21.99", "16,99 €", "£9.99". */
export function formatPrice(amount: number, currency: string, locale = "en") {
  const nf = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 });
  const sym = SYMBOLS[currency];
  return sym ? nf.formatToParts(amount).map((p) => (p.type === "currency" ? sym : p.value)).join("") : nf.format(amount);
}

/** Label for development fixtures (CLAUDE.md: sandbox data is always labelled). Shown only when the catalog serves
 * DEV_FIXTURE plans, never with the real price list; kept out of the translated dictionaries so the published
 * pages carry no development wording. */
export const DEV_FIXTURE_NOTE = "Development fixtures: these plans and prices are not real offers.";
