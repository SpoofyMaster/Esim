"use client";
// First-visit cookie choice (UK GDPR / PECR): analytics stays off until the visitor accepts. "Reject" and "Accept"
// carry equal weight; "Settings" opens the full preferences page. The choice is stored like the preferences page does.
import { useEffect, useState } from "react";
import { GA4_ID } from "@/lib/attribution";

const KEY = "bleusim.cookieConsent";
type L = "en" | "fr" | "es" | "de" | "ar" | "pt" | "it";
const T: Record<L, { text: string; accept: string; reject: string; settings: string }> = {
  en: { text: "We use optional analytics cookies (Google Analytics) to see which pages help travellers. They load only if you accept.", accept: "Accept analytics", reject: "Reject", settings: "Settings" },
  fr: { text: "Nous utilisons des cookies d’analyse facultatifs (Google Analytics) pour savoir quelles pages aident les voyageurs. Ils ne se chargent que si vous acceptez.", accept: "Accepter l’analyse", reject: "Refuser", settings: "Paramètres" },
  es: { text: "Usamos cookies de análisis opcionales (Google Analytics) para saber qué páginas ayudan a los viajeros. Solo se cargan si las aceptas.", accept: "Aceptar análisis", reject: "Rechazar", settings: "Ajustes" },
  de: { text: "Wir nutzen optionale Analyse-Cookies (Google Analytics), um zu sehen, welche Seiten Reisenden helfen. Sie werden nur geladen, wenn du zustimmst.", accept: "Analyse erlauben", reject: "Ablehnen", settings: "Einstellungen" },
  ar: { text: "نستخدم ملفات تعريف ارتباط تحليلية اختيارية (Google Analytics) لمعرفة الصفحات التي تساعد المسافرين. لا يتم تحميلها إلا إذا وافقت.", accept: "قبول التحليلات", reject: "رفض", settings: "الإعدادات" },
  pt: { text: "Usamos cookies de análise opcionais (Google Analytics) para perceber que páginas ajudam os viajantes. Só são carregados se aceitar.", accept: "Aceitar análise", reject: "Recusar", settings: "Definições" },
  it: { text: "Usiamo cookie di analisi facoltativi (Google Analytics) per capire quali pagine aiutano i viaggiatori. Vengono caricati solo se accetti.", accept: "Accetta analisi", reject: "Rifiuta", settings: "Impostazioni" },
};

export function CookieBanner() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<L>("en");
  useEffect(() => {
    if (!GA4_ID) return;
    try { if (localStorage.getItem(KEY)) return; } catch { return; }
    const l = document.documentElement.lang.slice(0, 2) as L;
    setLang(l in T ? l : "en");
    if (!location.pathname.includes("/cookies")) setOpen(true);
  }, []);
  if (!open) return null;
  const t = T[lang];
  const pre = lang === "en" ? "" : `/${lang}`;
  const choose = (analytics: boolean) => {
    try { localStorage.setItem(KEY, JSON.stringify({ analytics, marketing: false, savedAt: new Date().toISOString() })); window.dispatchEvent(new Event("bleusim:consent")); } catch { /* storage blocked */ }
    setOpen(false);
  };
  return (
    <div role="region" aria-label={t.settings} dir={lang === "ar" ? "rtl" : "ltr"}
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border border-ice-200 bg-white p-4 text-ice-900 shadow-[0_24px_60px_-20px_rgba(13,21,38,0.45)] sm:p-5">
      <p className="text-sm leading-relaxed text-ice-700">{t.text}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button onClick={() => choose(false)} className="h-10 flex-1 rounded-full border border-ice-900 px-5 text-sm font-medium hover:bg-ice-50 sm:flex-none">{t.reject}</button>
        <button onClick={() => choose(true)} className="h-10 flex-1 rounded-full border border-ice-900 px-5 text-sm font-medium hover:bg-ice-50 sm:flex-none">{t.accept}</button>
        <a href={`${pre}/cookies/`} className="ms-auto text-sm text-blue-600 underline">{t.settings}</a>
      </div>
    </div>
  );
}
