"use client";
// BLEUSIM logo: "Orbit" symbol + wordmark. Symbol = planet with a connection orbit and a live node.
// The planet slowly turns on its axis: a strip of continents drifts across it (one turn every 12s) under fixed
// lighting, so it reads as a rotating globe. It uses SVG's own <animateTransform>, because Safari does not run
// CSS animations on these SVG shapes; the animation is paused for people who ask for reduced motion.
import { useEffect, useRef } from "react";

// One 22-unit "world" (x 5..27, the planet's width); drawn twice so the strip loops seamlessly.
const LAND = (
  <>
    <path d="M6.5 10.2c1.6-1.4 4-1.6 5.2-.3.9 1-.2 2.2.6 3.3.9 1.2 2.6.9 2.9 2.4.3 1.6-1.2 2.6-2.6 2.5-1.5-.1-2.1 1.4-3.4 1.2-1.4-.2-1.3-2-2.3-2.9-.9-.8-1.6-2.4-1.3-3.6.2-1 .9-1.9 1.9-2.6z" />
    <path d="M11.6 20.4c1.3-.6 2.9.1 3.2 1.4.3 1.4-.7 2.9-2 3.4-1.1.4-2.2-.5-2.4-1.6-.2-1.2.1-2.6 1.2-3.2z" />
    <path d="M17.4 8.6c1.9-.9 4.6-.6 5.9.9 1.1 1.3.4 3.1 1.4 4.4.8 1 2.2 1.3 2.3 2.7.1 1.6-1.6 2.3-2.9 2-1.6-.3-2.5 1.3-4 .9-1.5-.4-1.4-2.3-2.4-3.3-1.1-1.1-2.3-2.1-2-3.6.2-1.6 2.1-3.2 3.7-4z" />
    <path d="M22.4 21.2c1-.5 2.3-.1 2.7.9.4 1.1-.3 2.2-1.3 2.6-1 .4-2-.2-2.2-1.1-.2-.9.1-2 .8-2.4z" />
  </>
);

export function Symbol({ className = "", title }: { className?: string; title?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => { if (!svg) return; if (mq.matches) { svg.pauseAnimations(); svg.setCurrentTime(0); } else svg.unpauseAnimations(); };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return (
    <svg ref={ref} viewBox="0 0 32 32" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id="bs-planet" x1="6" y1="5" x2="26" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#39C6FF" />
          <stop offset="0.55" stopColor="#0057FF" />
          <stop offset="1" stopColor="#0A1E3F" />
        </linearGradient>
        {/* Fixed light: soft highlight top-left, darker limb, so the moving land reads as a sphere. */}
        <radialGradient id="bs-planet-shade" cx="12.5" cy="11.5" r="15" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="0.45" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="0.8" stopColor="#0A1E3F" stopOpacity="0.12" />
          <stop offset="1" stopColor="#0A1E3F" stopOpacity="0.5" />
        </radialGradient>
        <clipPath id="bs-planet-clip"><circle cx="16" cy="16" r="11" /></clipPath>
      </defs>
      <circle cx="16" cy="16" r="11" fill="url(#bs-planet)" />
      <g clipPath="url(#bs-planet-clip)">
        <g fill="#DDF6FF" fillOpacity="0.55">
          {LAND}
          <g transform="translate(22 0)">{LAND}</g>
          <animateTransform attributeName="transform" type="translate" from="0 0" to="-22 0" dur="12s" repeatCount="indefinite" />
        </g>
      </g>
      <circle cx="16" cy="16" r="11" fill="url(#bs-planet-shade)" />
      <path d="M3.2 21.5C1.6 18.4 7.4 12.2 16.2 8.1 25 4 31.4 4 30.3 7.6" fill="none" stroke="#F4F8FF" strokeWidth="1.7" strokeLinecap="round" />
      <path d="M30.3 7.6c-1 3.3-6.9 8.6-14.6 12.2C8.5 23.2 4.4 23.6 3.2 21.5" fill="none" stroke="#F4F8FF" strokeOpacity="0.35" strokeWidth="1.7" strokeLinecap="round" />
      <circle cx="23.9" cy="6.1" r="2.3" fill="#F4F8FF" />
      <circle cx="23.9" cy="6.1" r="4" fill="#39C6FF" fillOpacity="0.25" />
    </svg>
  );
}

export function Logo({ className = "", adaptive = false }: { className?: string; adaptive?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <Symbol className="h-full w-auto" />
      <span className={`font-display text-[1.15em] font-semibold leading-none tracking-[0.08em] ${adaptive ? "text-[var(--fg)]" : "text-white"}`}>
        BLEU<span className={`font-normal ${adaptive ? "text-[var(--accent)]" : "text-cyan-300"}`}>SIM</span>
      </span>
    </span>
  );
}
