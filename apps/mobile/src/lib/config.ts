import Constants from "expo-constants";
import { Platform } from "react-native";
// Website (checkout, legal pages, 3D explorer) and API. In development the simulator reaches the Mac at localhost.
const extra = (Constants.expoConfig?.extra ?? {}) as { webUrl?: string };
export const WEB_URL = process.env.EXPO_PUBLIC_WEB_URL ?? (__DEV__ ? "http://localhost:3000" : extra.webUrl ?? "https://bleusim.com");
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? "http://localhost:4000" : "https://api.bleusim.com");
// Customer accounts (same Supabase project as bleusim.com; the publishable key is public by design) and the shop API.
export const SUPABASE_URL = "https://ejgziozseejwfbixlsbi.supabase.co";
export const SUPABASE_KEY = "sb_publishable_yW0gX9XbHQWZPk3rJ7TJGA_IioxmR70";
export const SHOP_API = process.env.EXPO_PUBLIC_SHOP_API ?? "https://shop.bleusim.com/wp-json/bleusim/v1";
/** App Store / Google Play reviewer account: signs in with a password (set in Supabase, never in code) instead of the e-mailed code. */
export const REVIEW_EMAIL = "review@bleusim.com";
export const POPULAR = ["US", "JP", "TH", "GB", "TR", "PT", "FR", "DE", "NL", "MA"];
export const BEST = ["US", "JP", "TH", "MA"];
// "Go to checkout" opens the BleuSIM payment page on bleusim.com (Stripe: card, Apple Pay, Google Pay) in the in-app
// browser; the WooCommerce shop behind it delivers the eSIM. English has no language prefix on the website.
const WEB_LANGS = ["fr", "es", "de", "ar", "pt", "it"];
// A signed-in person's access token rides in the #fragment (never sent to a server, removed by the page at once),
// so the payment page opens already signed in with the same account.
export const buyUrl = (planId: string, qty: number, lang: string, token?: string | null, cur = "USD") =>
  `${WEB_URL}${WEB_LANGS.includes(lang) ? `/${lang}` : ""}/pay/?plan=${encodeURIComponent(planId.toLowerCase())}&qty=${qty}&cur=${cur}&utm_source=app&utm_medium=${Platform.OS}${token ? `#app_token=${encodeURIComponent(token)}` : ""}`;
