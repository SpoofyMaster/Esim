// Measurement (SEO mission T9), client side.
// - First touch: where the visitor first came from (utm_* parameters, or the referring site, AI assistants named),
//   kept on this device until checkout, where it is sent with the order. It never leaves the device otherwise.
// - GA4 is loaded only when NEXT_PUBLIC_GA4_ID is set AND the visitor allowed analytics cookies.
"use client";

const TOUCH_KEY = "bleusim.firstTouch";
const CONSENT_KEY = "bleusim.cookieConsent";
const TOUCH_TTL_DAYS = 90;
// bleusim.com web stream (property "bleusim.com", account "BleuSIM", created 8 Dec 2026). A measurement ID is public:
// it ships in every page. NEXT_PUBLIC_GA4_ID overrides it (set it to "" to switch analytics off).
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "G-XJWL3GB8GH";

/** Referrers counted as "AI traffic" (T9 segment). */
export const AI_REFERRERS = ["chatgpt.com", "chat.openai.com", "perplexity.ai", "copilot.microsoft.com", "gemini.google.com", "claude.ai"];

export interface Touch { source: string; medium: string; campaign?: string; term?: string; content?: string; landing: string; at: string }

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };
const clip = (s: string | null | undefined, n = 100) => (s ? s.slice(0, n) : undefined);

/** The touch for this page view, or null when it carries no information (direct visit, internal navigation). */
export function touchFrom(href: string, referrer: string): Touch | null {
  const u = new URL(href);
  const p = u.searchParams;
  const at = new Date().toISOString();
  const landing = u.pathname.slice(0, 200);
  if (p.get("utm_source")) return { source: clip(p.get("utm_source"))!, medium: clip(p.get("utm_medium")) ?? "(not set)", campaign: clip(p.get("utm_campaign")), term: clip(p.get("utm_term")), content: clip(p.get("utm_content")), landing, at };
  const ref = host(referrer);
  if (!ref || ref === u.hostname.replace(/^www\./, "")) return null;
  const ai = AI_REFERRERS.find((d) => ref === d || ref.endsWith(`.${d}`));
  if (ai) return { source: ai, medium: "ai-assistant", landing, at };
  const search = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|qwant|yandex|baidu)\./.test(ref + ".");
  return { source: ref, medium: search ? "organic" : "referral", landing, at };
}

export function rememberTouch() {
  try {
    const t = touchFrom(window.location.href, document.referrer);
    const old = readTouch();
    if (t && !old) localStorage.setItem(TOUCH_KEY, JSON.stringify(t));
  } catch { /* storage unavailable */ }
}
export function readTouch(): Touch | null {
  try {
    const raw = localStorage.getItem(TOUCH_KEY);
    if (!raw) return null;
    const t = JSON.parse(raw) as Touch;
    if (Date.now() - Date.parse(t.at) > TOUCH_TTL_DAYS * 86_400_000) { localStorage.removeItem(TOUCH_KEY); return null; }
    return t;
  } catch { return null; }
}

export function analyticsAllowed() {
  try { return !!(JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "{}") as { analytics?: boolean }).analytics; } catch { return false; }
}

type Gtag = (...args: unknown[]) => void;
declare global { interface Window { dataLayer?: unknown[]; gtag?: Gtag } }

/** Loads GA4 once, if configured and allowed. */
export function loadGa4() {
  if (!GA4_ID || !analyticsAllowed() || window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() { window.dataLayer!.push(arguments); } as Gtag;
  window.gtag("js", new Date());
  // The first touch is passed as campaign data, so GA4 attributes the purchase to it.
  const t = readTouch();
  window.gtag("config", GA4_ID, { anonymize_ip: true, ...(t ? { campaign_source: t.source, campaign_medium: t.medium, campaign_name: t.campaign } : {}) });
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_ID)}`;
  document.head.appendChild(s);
}

/** A GA4 event; does nothing when GA4 is not loaded. */
export function track(name: string, params: Record<string, unknown>) {
  loadGa4();
  window.gtag?.("event", name, params);
}
