"use client";
// Mounted once per layout: records the first touch and loads GA4 when it is configured and allowed (T9).
import { useEffect } from "react";
import { loadGa4, rememberTouch } from "@/lib/attribution";
import { CookieBanner } from "@/components/site/CookieBanner";

export function Measurement() {
  useEffect(() => {
    rememberTouch();
    loadGa4();
    // Analytics switched on in the cookie preferences: load at once.
    const on = () => loadGa4();
    window.addEventListener("bleusim:consent", on);
    return () => window.removeEventListener("bleusim:consent", on);
  }, []);
  return <CookieBanner />;
}
