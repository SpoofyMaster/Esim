// BleuSIM account in the app: the same Supabase sign-in as bleusim.com (Apple, Google or a 6-digit e-mail code).
// The session lives in AsyncStorage and refreshes itself while the app is open. The shop (WooCommerce) checks the
// access token with Supabase on every call, so the app's "My eSIMs" and credits come from the same account as the website.
import "react-native-url-polyfill/auto";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AppState } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import * as AppleAuthentication from "expo-apple-authentication";
import { createClient, type Session as SbSession } from "@supabase/supabase-js";
import { SHOP_API, SUPABASE_KEY, SUPABASE_URL } from "./config";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { storage: AsyncStorage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, flowType: "pkce" },
});
AppState.addEventListener("change", (s) => { if (s === "active") supabase.auth.startAutoRefresh(); else supabase.auth.stopAutoRefresh(); });

export interface User { id: string; email: string }
export class OfflineError extends Error {}
export class SignedOutError extends Error {}

const REDIRECT = "bleusim://auth-callback";

/** Calls the shop's customer API with the signed-in person's token. */
export async function shop<T>(path: string, init?: { method?: string }): Promise<T> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new SignedOutError("signed out");
  let r: Response;
  try {
    r = await fetch(`${SHOP_API}${path}`, { method: init?.method ?? "GET", headers: { accept: "application/json", authorization: `Bearer ${token}` } });
  } catch { throw new OfflineError("offline"); }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error((body as { message?: string }).message ?? `HTTP ${r.status}`), { status: r.status });
  return body as T;
}

interface Ctx {
  user: User | null;
  ready: boolean;
  /** Access token for handing the session to the bleusim.com payment page (valid about an hour). */
  token: string | null;
  signInApple: () => Promise<boolean>;
  signInGoogle: () => Promise<boolean>;
  sendCode: (email: string) => Promise<void>;
  verifyCode: (email: string, code: string) => Promise<void>;
  /** Only for the App Store / Google Play reviewer account (REVIEW_EMAIL), which cannot receive the e-mailed code. */
  signInPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}
const noop = async () => {};
const Session = createContext<Ctx>({ user: null, ready: false, token: null, signInApple: async () => false, signInGoogle: async () => false, sendCode: noop, verifyCode: noop, signInPassword: noop, signOut: noop, deleteAccount: noop });

const toUser = (s: SbSession | null): User | null => (s?.user ? { id: s.user.id, email: s.user.email ?? "" } : null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<SbSession | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session)).finally(() => setReady(true));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  /** Native "Sign in with Apple": Apple's identity token is exchanged for a BleuSIM session. False if cancelled. */
  const signInApple = useCallback(async () => {
    try {
      const c = await AppleAuthentication.signInAsync({ requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL] });
      if (!c.identityToken) throw new Error("no token");
      const { error } = await supabase.auth.signInWithIdToken({ provider: "apple", token: c.identityToken });
      if (error) throw error;
      const name = [c.fullName?.givenName, c.fullName?.familyName].filter(Boolean).join(" ");
      if (name) await supabase.auth.updateUser({ data: { full_name: name } }).catch(() => {});
      return true;
    } catch (e) {
      if ((e as { code?: string }).code === "ERR_REQUEST_CANCELED") return false;
      throw e;
    }
  }, []);

  /** Google: Google's page opens in a secure browser sheet and comes back to the app. False if closed. */
  const signInGoogle = useCallback(async () => {
    const { data, error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: REDIRECT, skipBrowserRedirect: true, queryParams: { prompt: "select_account" } } });
    if (error || !data.url) throw error ?? new Error("no url");
    const res = await WebBrowser.openAuthSessionAsync(data.url, REDIRECT);
    if (res.type !== "success") return false;
    const u = new URL(res.url);
    const code = u.searchParams.get("code");
    if (!code) throw new Error(u.searchParams.get("error_description") ?? "no code");
    const x = await supabase.auth.exchangeCodeForSession(code);
    if (x.error) {
      // On Android the auth-callback screen may have used the code first: that is a success too.
      const { data: now } = await supabase.auth.getSession();
      if (!now.session) throw x.error;
    }
    return true;
  }, []);

  const sendCode = useCallback(async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
    if (error) throw error;
  }, []);
  const verifyCode = useCallback(async (email: string, code: string) => {
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
    if (error) throw error;
  }, []);
  const signInPassword = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }, []);
  const signOut = useCallback(async () => { await supabase.auth.signOut().catch(() => {}); setSession(null); }, []);
  /** Deletes the account: the shop removes its credits, then Supabase deletes the sign-in itself. Orders stay for accounting. */
  const deleteAccount = useCallback(async () => {
    await shop("/web/me", { method: "DELETE" });
    const { error } = await supabase.rpc("delete_my_account");
    if (error) throw error;
    await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    setSession(null);
  }, []);

  return (
    <Session.Provider value={{ user: toUser(session), ready, token: session?.access_token ?? null, signInApple, signInGoogle, sendCode, verifyCode, signInPassword, signOut, deleteAccount }}>
      {children}
    </Session.Provider>
  );
}
export const useSession = () => useContext(Session);
