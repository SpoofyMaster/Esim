"use client";
// Customer sign-in on bleusim.com (Supabase Auth: Google, Apple, or a 6-digit code by e-mail). The Supabase address and
// public key come from the shop (/plan → accounts), so the static site needs no build-time configuration. The shop
// checks every token with Supabase itself before trusting it.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AccountsInfo } from "@/lib/shop";

export interface Who { email: string; token: string }

let client: SupabaseClient | null = null;
let mockMode = false;
let settings: { url: string; key: string } | null = null;
const MOCK_KEY = "bleusim_mock_auth";
const APP_KEY = "bleusim_app_token";

/** The iPhone app opens the payment page with its access token in the #fragment (never sent to a server), so the
 *  person arrives signed in. It is kept for this tab only and dropped when it expires; the shop verifies it with Supabase. */
function adoptAppToken() {
  if (typeof window === "undefined") return;
  const m = window.location.hash.match(/app_token=([^&]+)/);
  if (!m?.[1]) return;
  sessionStorage.setItem(APP_KEY, decodeURIComponent(m[1]));
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
}
function appUser(): Who | null {
  if (typeof window === "undefined") return null;
  const token = sessionStorage.getItem(APP_KEY);
  if (!token) return null;
  try {
    const part = token.split(".")[1] ?? "";
    const p = JSON.parse(atob(part.replace(/-/g, "+").replace(/_/g, "/"))) as { email?: string; exp?: number };
    if (p.email && p.exp && p.exp * 1000 > Date.now() + 60_000) return { email: p.email, token };
  } catch { /* not a token */ }
  sessionStorage.removeItem(APP_KEY);
  return null;
}

export function initAuth(a: AccountsInfo) {
  adoptAppToken();
  mockMode = a.mock && !a.supabaseUrl;
  if (a.supabaseUrl && a.supabaseAnonKey) settings = { url: a.supabaseUrl, key: a.supabaseAnonKey };
  if (!client && a.supabaseUrl && a.supabaseAnonKey) {
    client = createClient(a.supabaseUrl, a.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce" } });
  }
}

/** Which sign-in methods are switched on in Supabase (Google / Apple only once their keys are set). */
export async function providers(): Promise<{ google: boolean; apple: boolean; email: boolean }> {
  if (mockMode || !settings) return { google: false, apple: false, email: true };
  try {
    const r = await fetch(`${settings.url}/auth/v1/settings`, { headers: { apikey: settings.key } });
    const j = await r.json();
    return { google: !!j.external?.google, apple: !!j.external?.apple, email: !!j.external?.email };
  } catch { return { google: false, apple: false, email: true }; }
}

export async function currentUser(): Promise<Who | null> {
  if (mockMode) {
    const email = localStorage.getItem(MOCK_KEY);
    return email ? { email, token: `mock:${email.replace(/[^a-z0-9]/gi, "").slice(0, 30) || "user"}:${email}` } : null;
  }
  if (!client) return appUser();
  const { data } = await client.auth.getSession();
  const s = data.session;
  return s?.user?.email ? { email: s.user.email, token: s.access_token } : appUser();
}

export function onAuthChange(cb: () => void): () => void {
  if (!client) return () => {};
  const { data } = client.auth.onAuthStateChange(() => cb());
  return () => data.subscription.unsubscribe();
}

/** Google / Apple: leaves the page and comes back to it signed in. */
export async function signInWith(provider: "google" | "apple") {
  if (!client) throw new Error("Sign-in is not available yet.");
  const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href } });
  if (error) throw error;
}

export async function sendCode(email: string) {
  if (mockMode) return;
  if (!client) throw new Error("Sign-in is not available yet.");
  const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function verifyCode(email: string, code: string) {
  if (mockMode) { localStorage.setItem(MOCK_KEY, email); return; }
  if (!client) throw new Error("Sign-in is not available yet.");
  const { error } = await client.auth.verifyOtp({ email, token: code, type: "email" });
  if (error) throw error;
}

export async function signOut() {
  if (typeof window !== "undefined") sessionStorage.removeItem(APP_KEY);
  if (mockMode) { localStorage.removeItem(MOCK_KEY); return; }
  await client?.auth.signOut();
}
