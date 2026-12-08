// In-app checkout: plan summary, delivery email, sandbox payment through the BleuSIM API, then the order QR.
// If the API can't be reached the Pay button explains it: no fake orders.
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, TextInput, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge, Button, Flag, IconBubble, Tap, Txt } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { catalog, destName, formatPrice, useAsync } from "@/lib/catalog";
import { api, OfflineError, useSession } from "@/lib/session";
import { DEFAULT_RULES, getCredits, money } from "@/lib/credits";
import { payWithStripe } from "@/lib/payments";
import { C, R, shadow } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const newKey = () => `m-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

export default function Checkout() {
  const { dest = "", plan: planId = "", qty: qtyParam = "1" } = useLocalSearchParams<{ dest: string; plan: string; qty?: string }>();
  // Identical eSIMs in one order (one per traveller), chosen on the plans screen: 1 to 5.
  const qty = Math.min(5, Math.max(1, Number.parseInt(qtyParam, 10) || 1));
  const { t, locale, rtl } = useI18n();
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const { data, loading } = useAsync(() => catalog.plans(dest), [dest]);
  const plan = data?.find((p) => p.id === planId);
  const [email, setEmail] = useState(user?.email ?? "");
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [idem, setIdem] = useState(newKey);
  const valid = EMAIL.test(email.trim());
  // Credits wallet (signed-in buyers): on by default when there is a balance in the plan's currency.
  const wallet = useAsync(() => (user ? getCredits().catch(() => null) : Promise.resolve(null)), [user?.id]);
  const [useCredits, setUseCredits] = useState(true);
  const priceMinor = plan ? Math.round(plan.price.amount * 100) * qty : 0;
  const available = wallet.data && plan && wallet.data.balance.currency === plan.price.currency ? wallet.data.balance.minor : 0;
  const creditsUsed = useCredits ? Math.min(available, priceMinor) : 0;
  const toPayMinor = priceMinor - creditsUsed;
  const isCountry = !dest.startsWith("region:") && dest !== "global";

  async function pay() {
    setTouched(true);
    if (!valid || !plan) return;
    setBusy(true); setError(null);
    try {
      const o = await api<{ orderId: string; accessToken: string; paymentRef: string | null; paid?: boolean; paymentProvider?: string; clientSecret?: string; publishableKey?: string | null; amount: { currency: string } }>("/checkout", { method: "POST", json: { retailPlanId: plan.id, quantity: qty, email: email.trim(), idempotencyKey: idem, useCredits: creditsUsed > 0 } });
      if (o.paymentProvider === "stripe" && o.clientSecret && o.publishableKey) {
        // Card / Apple Pay / Google Pay. The order screen then waits for Stripe's webhook to confirm and issue the eSIM.
        const r = await payWithStripe({ clientSecret: o.clientSecret, publishableKey: o.publishableKey, email: email.trim(), currency: o.amount.currency });
        if (!r.ok) {
          setIdem(newKey()); // a retry starts a fresh order; this one stays unpaid
          if (!r.canceled) setError(t.checkout.failed);
          return;
        }
      } else if (!o.paid && o.paymentRef) {
        // Sandbox payment (no Stripe keys configured). Fully covered by credits: already paid, nothing to do.
        await api(`/sandbox/payments/${o.paymentRef}/complete`, { method: "POST", json: { outcome: "succeeded" } });
      }
      router.replace({ pathname: "/order/[id]", params: { id: o.orderId, token: o.accessToken } });
    } catch (e) {
      setError(e instanceof OfflineError ? t.checkout.offline : t.checkout.failed);
    } finally { setBusy(false); }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[s.head, { paddingTop: insets.top + 8 }]}>
        <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t.common.back} style={s.round}><Icon name={rtl ? "chevronRight" : "chevronLeft"} size={22} /></Tap>
        <Txt v="h3" style={{ flex: 1, textAlign: "center" }}>{t.checkout.title}</Txt>
        <View style={{ width: 48 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: insets.bottom + 150 }} keyboardShouldPersistTaps="handled">
        {loading ? null : !plan ? <Txt v="body">{t.common.loadError}</Txt> : (
          <>
            <Txt v="caption">{t.checkout.yourPlan}</Txt>
            <View style={s.card}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                {isCountry ? <Flag iso={dest} size={44} /> : <IconBubble name={dest === "global" ? "globe" : "layers"} tone={dest === "global" ? "pink" : "blue"} size={44} />}
                <View style={{ flex: 1 }}>
                  <Txt v="h3">{destName(dest, locale, t.common.global)}</Txt>
                  <Txt v="small">{`${plan.dataGb === null ? t.plans.unlimited : fmt(t.common.gb, { n: plan.dataGb })} · ${fmt(plan.validityDays === 1 ? t.common.day : t.common.days, { n: plan.validityDays })}${qty > 1 ? ` · × ${qty}` : ""}`}</Txt>
                </View>
                {plan.source === "DEV_FIXTURE" && <Badge text={t.common.sandboxBadge} tone="amber" />}
              </View>
              <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border }} />
              <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                <Txt v="label">{t.checkout.total}</Txt>
                <Txt v="h2">{formatPrice(plan.price.amount * qty, plan.price.currency, locale)}</Txt>
              </View>
            </View>

            <View style={{ gap: 6 }}>
              <Txt v="label" nativeID="checkout-email-label">{t.checkout.email}</Txt>
              <TextInput testID="checkout-email" accessibilityLabel={t.checkout.email} value={email} onChangeText={setEmail} onBlur={() => setTouched(true)}
                keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" placeholder="you@example.com" placeholderTextColor={C.faint}
                style={[s.input, { textAlign: rtl ? "right" : "left" }, touched && !valid && { borderColor: "#E5484D" }]} />
              <Txt v="caption" style={touched && !valid ? { color: "#E5484D" } : undefined}>{touched && !valid ? t.checkout.emailInvalid : t.checkout.emailHint}</Txt>
            </View>

            {available > 0 && (
              <View style={s.card}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Txt v="label">{t.checkout.useCredits}</Txt>
                    <Txt v="small">{fmt(t.checkout.creditsAvailable, { amount: money(available, plan.price.currency, locale) })}</Txt>
                  </View>
                  <Switch value={useCredits} onValueChange={setUseCredits} accessibilityLabel={t.checkout.useCredits} trackColor={{ true: C.blue }} />
                </View>
                {creditsUsed > 0 && (
                  <>
                    <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: C.border }} />
                    <View style={s.line}><Txt v="small">{t.checkout.credits}</Txt><Txt v="label" style={{ color: "#0E7A4A" }}>{`−${money(creditsUsed, plan.price.currency, locale)}`}</Txt></View>
                    <View style={s.line}><Txt v="label">{t.checkout.toPay}</Txt><Txt v="h3">{money(toPayMinor, plan.price.currency, locale)}</Txt></View>
                  </>
                )}
              </View>
            )}
            {!user && <Txt v="small" style={{ color: C.ink2 }}>{fmt(t.checkout.signInForCredits, { percent: DEFAULT_RULES.cashbackPercent })}</Txt>}

            <View style={s.note}><Icon name="info" size={18} color={C.amberInk} /><Txt v="small" style={{ flex: 1, color: C.amberInk }}>{t.checkout.sandboxPayment}</Txt></View>
            {error && <View style={[s.note, { backgroundColor: "#FDECEC" }]}><Icon name="info" size={18} color="#B4232A" /><Txt v="small" style={{ flex: 1, color: "#B4232A" }}>{error}</Txt></View>}
            <Txt v="caption">{t.checkout.legal}</Txt>
          </>
        )}
      </ScrollView>
      {plan && (
        <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
          <Button title={busy ? t.checkout.processing : toPayMinor === 0 ? t.checkout.payWithCredits : fmt(t.checkout.pay, { price: money(toPayMinor, plan.price.currency, locale) })} loading={busy} onPress={pay} />
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, gap: 14, ...shadow.card },
  input: { height: 54, borderRadius: R.md, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border, paddingHorizontal: 16, fontSize: 16, color: C.ink },
  line: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  note: { flexDirection: "row", gap: 10, alignItems: "flex-start", backgroundColor: C.amberSoft, borderRadius: R.md, padding: 14 },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: "rgba(244,247,252,0.97)", borderTopWidth: StyleSheet.hairlineWidth, borderColor: C.border },
});
