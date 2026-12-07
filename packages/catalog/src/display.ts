// How plans are laid out as cards, shared by the website and the app so both look and behave the same:
// the recommended plan first (the price list marks it), then data plans by size, then ONE unlimited card whose
// day stepper moves between the unlimited durations on offer. Region and global pages group plans by bundle.
import type { Plan } from "./index";

export type PlanCard = { kind: "plan"; plan: Plan } | { kind: "unlimited"; options: Plan[] };
export interface PlanGroup { bundle: string | null; coverage: string[]; cards: PlanCard[]; plans: Plan[] }

export function planGroups(plans: Plan[]): PlanGroup[] {
  const byBundle = new Map<string, Plan[]>();
  for (const p of plans) { const k = p.bundle?.code ?? ""; byBundle.set(k, [...(byBundle.get(k) ?? []), p]); }
  return [...byBundle.entries()].map(([bundle, list]) => {
    const unlimited = list.filter((p) => p.dataGb === null).sort((a, b) => a.validityDays - b.validityDays);
    const data = list.filter((p) => p.dataGb !== null).sort((a, b) => a.dataGb! - b.dataGb! || a.validityDays - b.validityDays);
    const featured = data.find((p) => p.featured) ?? null;
    const cards: PlanCard[] = [
      ...(featured ? [{ kind: "plan" as const, plan: featured }] : []),
      ...data.filter((p) => p !== featured).map((plan) => ({ kind: "plan" as const, plan })),
      ...(unlimited.length ? [{ kind: "unlimited" as const, options: unlimited }] : []),
    ];
    return { bundle: bundle || null, coverage: list[0]!.coverage, cards, plans: list };
  }).sort((a, b) => b.coverage.length - a.coverage.length);
}

/** The plan selected first: the recommended one, else the first card. */
export function defaultPlan(group: PlanGroup): Plan | null {
  const first = group.cards[0];
  if (!first) return null;
  return first.kind === "plan" ? first.plan : first.options[Math.min(1, first.options.length - 1)]!;
}

/** "Japan & South Korea" for small bundles, "Europe · 41 countries" for large ones. */
export function bundleName(coverage: string[], regionName: string, nameOf: (iso2: string) => string, t: { and: string; countries: string }) {
  if (coverage.length <= 3) {
    const names = coverage.map(nameOf);
    return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} ${t.and} ${names.at(-1)}`;
  }
  return `${regionName} · ${t.countries.replace("{n}", String(coverage.length))}`;
}
