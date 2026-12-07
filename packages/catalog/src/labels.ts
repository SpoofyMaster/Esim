// Text for the price-list facts, in any language the caller provides strings for. Kept here so the website and the
// app word the speed rule and the data-exit country the same way.
import type { UsageRule } from "./index";

export interface UsageStrings {
  /** e.g. "{gb} GB/day at full speed" */ dailyFull: string;
  /** e.g. "then unlimited at up to {speed}" */ thenSpeed: string;
  /** e.g. "{gb} GB to use within {days} days" */ total: string;
}
export const speedLabel = (kbps: number) => (kbps >= 1000 ? `${kbps / 1000} Mbps` : `${kbps} kbps`);
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

/** One or two short lines describing how the data may be used. */
export function usageLabel(u: UsageRule | undefined, plan: { dataGb: number | null; validityDays: number }, t: UsageStrings): string[] {
  if (!u) return [];
  if (u.kind === "total") return plan.dataGb === null ? [] : [fill(t.total, { gb: plan.dataGb, days: plan.validityDays })];
  return [fill(t.dailyFull, { gb: u.fullSpeedGbPerDay }), fill(t.thenSpeed, { speed: speedLabel(u.thenKbps) })];
}
/** "United Kingdom", "France, Netherlands or United Kingdom", "Europe". */
export function dataExitLabel(codes: string[] | undefined, nameOf: (iso2: string) => string, europe: string, or: string) {
  if (!codes?.length) return null;
  const names = codes.map((c) => (c === "EU" ? europe : nameOf(c)));
  return names.length === 1 ? names[0]! : `${names.slice(0, -1).join(", ")} ${or} ${names.at(-1)}`;
}
