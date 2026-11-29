// Stripe PaymentSheet (card, Apple Pay, Google Pay) for orders the API sends to Stripe. The SDK is loaded only
// when a payment needs it, so builds and Expo Go keep working when Stripe isn't configured.
import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra ?? {}) as { merchantCountry?: string };
/** Country of the company that receives the payments (Apple Pay / Google Pay need it). Set at launch. */
export const MERCHANT_COUNTRY = process.env.EXPO_PUBLIC_MERCHANT_COUNTRY ?? extra.merchantCountry ?? "FR";
export const APPLE_MERCHANT_ID = "merchant.com.bleusim.app";

export type PayResult = { ok: true } | { ok: false; canceled: boolean; message?: string };

export async function payWithStripe(o: { clientSecret: string; publishableKey: string; email: string; currency: string }): Promise<PayResult> {
  try {
    const stripe = await import("@stripe/stripe-react-native");
    await stripe.initStripe({ publishableKey: o.publishableKey, merchantIdentifier: APPLE_MERCHANT_ID, urlScheme: "bleusim" });
    const testEnv = o.publishableKey.startsWith("pk_test_");
    const init = await stripe.initPaymentSheet({
      merchantDisplayName: "BLEUSIM",
      paymentIntentClientSecret: o.clientSecret,
      defaultBillingDetails: { email: o.email },
      applePay: { merchantCountryCode: MERCHANT_COUNTRY },
      googlePay: { merchantCountryCode: MERCHANT_COUNTRY, currencyCode: o.currency, testEnv },
      returnURL: "bleusim://stripe-redirect",
    });
    if (init.error) return { ok: false, canceled: false, message: init.error.message };
    const res = await stripe.presentPaymentSheet();
    if (res.error) return { ok: false, canceled: res.error.code === "Canceled", message: res.error.message };
    return { ok: true };
  } catch (e) {
    return { ok: false, canceled: false, message: e instanceof Error ? e.message : String(e) };
  }
}
