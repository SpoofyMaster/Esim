// Credits tab: BleuSIM credits balance (cashback on every plan), history and how they work.
import { useCallback, useState } from "react";
import { StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { Screen } from "@/components/Screen";
import { Button, Card, IconBubble, Tap, Txt } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icon";
import { useAsync } from "@/lib/catalog";
import { DEFAULT_RULES, getMe, money, type CreditRules } from "@/lib/credits";
import { OfflineError, useSession } from "@/lib/session";
import { C, R, shadow } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

export default function CreditsTab() {
  const { t, locale } = useI18n();
  const { user, ready } = useSession();
  const c = t.credits;
  // Refetched every time the tab is shown, so the balance is current after a purchase.
  const [visits, setVisits] = useState(0);
  useFocusEffect(useCallback(() => { setVisits((n) => n + 1); }, []));
  const data = useAsync(() => (user ? getMe() : Promise.resolve(null)), [user?.id, visits]);
  const r: CreditRules = data.data?.credits.rules ?? DEFAULT_RULES;

  const steps: [IconName, string, string][] = [["percent", c.cashbackTitle, fmt(c.cashbackBody, { percent: r.cashbackPercent })], ["wallet", c.spendTitle, c.useAtCheckout], ["clock", c.expiryNote.split(".")[0] ?? "", fmt(c.expiryNote, { months: r.validityMonths })]];
  const how = (
    <Card style={{ padding: 18, gap: 16 }}>
      <Txt v="h3">{c.how}</Txt>
      {steps.map(([icon, title, body], i) => (
        <View key={i} style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
          <IconBubble name={icon} size={44} />
          <View style={{ flex: 1, gap: 3 }}>{i < 2 && <Txt v="label">{title}</Txt>}<Txt v="small" style={{ color: C.ink2 }}>{body}</Txt></View>
        </View>
      ))}
    </Card>
  );

  if (!ready) return <Screen title={c.title} />;

  if (!user) {
    return (
      <Screen title={c.title}>
        <Card style={{ padding: 22, gap: 12, alignItems: "center" }}>
          <IconBubble name="wallet" size={64} />
          <Txt v="h2" style={{ textAlign: "center" }}>{c.signInTitle}</Txt>
          <Txt v="body" style={{ textAlign: "center", color: C.ink2 }}>{fmt(c.cashbackSignIn, { percent: r.cashbackPercent })}</Txt>
          <Button title={t.home.signIn} kind="dark" onPress={() => router.push("/signin")} style={{ alignSelf: "stretch", marginTop: 6 }} />
        </Card>
        {how}
        <InfoLink label={c.whatAre} />
      </Screen>
    );
  }

  if (data.error) {
    return (
      <Screen title={c.title}>
        <Card style={{ padding: 20, gap: 12 }}>
          <Txt v="body">{data.error instanceof OfflineError ? t.auth.noConnection : t.common.loadError}</Txt>
          <Button title={t.common.retry} kind="ghost" onPress={data.reload} />
        </Card>
      </Screen>
    );
  }

  const d = data.data;
  const bal = d ? money(d.credits.balance, d.credits.currency, locale) : " ";
  return (
    <Screen>
      <View style={{ alignItems: "center", paddingTop: 36, paddingBottom: 8, gap: 6 }}>
        <Tap onPress={() => router.push("/credits-info")} accessibilityRole="button" accessibilityLabel={c.whatAre} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Txt v="label" style={{ color: C.ink2 }}>{c.balance}</Txt><Icon name="info" size={18} color={C.ink2} />
        </Tap>
        <Txt v="display" accessibilityLabel={`${c.balance}: ${bal}`} style={{ fontSize: 48, lineHeight: 58 }}>{bal}</Txt>
        {d?.credits.test && <Txt v="caption" style={{ textAlign: "center" }}>{c.testWallet}</Txt>}
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pill label={c.useOnPlan} onPress={() => router.push("/search")} />
        <Pill label={c.history} onPress={() => router.push("/credits-history")} />
      </View>
      {how}
      <Txt v="caption" style={{ textAlign: "center", marginTop: 6 }}>{fmt(c.perks, { percent: r.cashbackPercent, months: r.validityMonths })}</Txt>
      <InfoLink label={c.whatAre} />
    </Screen>
  );
}

function Pill({ label, onPress }: { label: string; onPress: () => void }) {
  return <Tap onPress={onPress} accessibilityRole="button" style={s.pill}><Txt v="label" numberOfLines={1}>{label}</Txt></Tap>;
}

function InfoLink({ label }: { label: string }) {
  return (
    <Tap onPress={() => router.push("/credits-info")} accessibilityRole="button" style={{ alignSelf: "center", padding: 10 }}>
      <Txt v="label" style={{ color: C.blue }}>{label}</Txt>
    </Tap>
  );
}

const s = StyleSheet.create({
  pill: { flex: 1, height: 50, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, ...shadow.card },
});
