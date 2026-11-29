// Card / Apple Pay / Google Pay through Stripe (PaymentIntents + PaymentSheet in the app).
// Enabled when STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET are set; otherwise checkout keeps the sandbox flow.
// Test-mode keys (sk_test_…) move no real money: use them until Badr approves live payments.
import Stripe from "stripe";

export interface PaymentIntentRef { id: string; clientSecret: string }
export type GatewayEvent =
  | { id: string; type: "succeeded" | "failed"; paymentRef: string }
  | { id: string; type: "ignored" };

export interface PaymentGateway {
  id: "stripe";
  publishableKey: string | null;
  createIntent(o: { amountMinor: number; currency: string; orderId: string; orderNumber: string; email: string }): Promise<PaymentIntentRef>;
  /** Verifies the webhook signature against the raw body; throws if it doesn't match. */
  parseWebhook(raw: Buffer, signature: string | undefined): GatewayEvent;
}

export function createStripeGateway(opts: { secretKey: string; webhookSecret: string; publishableKey?: string; client?: Stripe }): PaymentGateway {
  const stripe = opts.client ?? new Stripe(opts.secretKey);
  return {
    id: "stripe",
    publishableKey: opts.publishableKey ?? null,
    async createIntent({ amountMinor, currency, orderId, orderNumber, email }) {
      const pi = await stripe.paymentIntents.create(
        { amount: amountMinor, currency: currency.toLowerCase(), automatic_payment_methods: { enabled: true }, receipt_email: email, metadata: { orderId, orderNumber } },
        { idempotencyKey: `order-${orderId}` }, // a retried checkout never creates a second charge
      );
      if (!pi.client_secret) throw new Error("Stripe returned no client secret");
      return { id: pi.id, clientSecret: pi.client_secret };
    },
    parseWebhook(raw, signature) {
      if (!signature) throw new Error("missing signature");
      const evt = stripe.webhooks.constructEvent(raw, signature, opts.webhookSecret);
      if (evt.type === "payment_intent.succeeded" || evt.type === "payment_intent.payment_failed") {
        const pi = evt.data.object as Stripe.PaymentIntent;
        return { id: evt.id, type: evt.type === "payment_intent.succeeded" ? "succeeded" : "failed", paymentRef: pi.id };
      }
      return { id: evt.id, type: "ignored" };
    },
  };
}

export function gatewayFromEnv(): PaymentGateway | undefined {
  const secretKey = process.env.STRIPE_SECRET_KEY, webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) return undefined;
  if (secretKey.startsWith("sk_live_") && process.env.ALLOW_LIVE_PAYMENTS !== "true") throw new Error("Live Stripe key refused: set ALLOW_LIVE_PAYMENTS=true only when live payments are approved");
  return createStripeGateway({ secretKey, webhookSecret, publishableKey: process.env.STRIPE_PUBLISHABLE_KEY });
}
