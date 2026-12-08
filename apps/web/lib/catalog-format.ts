export const formatPrice = (amount: number, currency: string, locale = "en") =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);

/** Label for development fixtures (CLAUDE.md: sandbox data is always labelled). Shown only when the catalog serves
 * DEV_FIXTURE plans, never with the real price list; kept out of the translated dictionaries so the published
 * pages carry no development wording. */
export const DEV_FIXTURE_NOTE = "Development fixtures: these plans and prices are not real offers.";
