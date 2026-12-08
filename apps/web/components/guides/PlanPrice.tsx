// <PlanPrice country="turkey" plan="10gb" />: the ONLY way a BleuSIM price appears in a guide (SEO mission T3).
// The price comes from the price list, like the plan pages and the JSON-LD Offers; a price not yet validated
// shows "See plans" instead. In Markdown articles the same tag is replaced at build time (lib/content/render.ts).
import { planPriceLabel } from "@/lib/content/render";

export function PlanPrice({ country, plan }: { country: string; plan: string }) {
  const p = planPriceLabel(country, plan);
  return <a href={p.href} className="font-semibold text-blue-600" data-plan={`${country}:${plan}`}>{p.text}</a>;
}
