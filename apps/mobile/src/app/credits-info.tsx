// "What are credits?": how they're earned (cashback), how they're used, when they expire.
import { ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, IconBubble, Tap, Txt } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icon";
import { useAsync } from "@/lib/catalog";
import { DEFAULT_RULES, getMe } from "@/lib/credits";
import { useSession } from "@/lib/session";
import { C } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

export default function CreditsInfo() {
  const { t } = useI18n();
  const { user } = useSession();
  const insets = useSafeAreaInsets();
  const c = t.credits;
  const { data: r = DEFAULT_RULES } = useAsync(() => (user ? getMe().then((m) => m.credits.rules) : Promise.reject(new Error("signed out"))).catch(() => DEFAULT_RULES), [user?.id]);
  const earn: [IconName, "blue" | "pink" | "green", string, string][] = [
    ["percent", "green", c.cashbackTitle, fmt(c.cashbackBody, { percent: r.cashbackPercent })],
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t.common.close} style={s.round}><Icon name="close" size={22} /></Tap>
        <Txt v="h3" style={{ flex: 1, textAlign: "center", marginEnd: 48 }}>{c.how}</Txt>
      </View>
      <View style={s.hero}>
        <IconBubble name="wallet" size={72} />
        <Txt v="display" accessibilityRole="header" style={{ textAlign: "center" }}>{c.whatTitle}</Txt>
        <Txt v="body" style={{ textAlign: "center", color: C.ink2 }}>{c.whatBody}</Txt>
      </View>
      <Txt v="h2" style={{ marginTop: 8 }}>{c.earnTitle}</Txt>
      {earn.map(([icon, tone, title, body]) => (
        <Card key={title} style={s.row}>
          <IconBubble name={icon} tone={tone} size={48} />
          <View style={{ flex: 1, gap: 4 }}><Txt v="h3">{title}</Txt><Txt v="small" style={{ color: C.ink2 }}>{body}</Txt></View>
        </Card>
      ))}
      <Txt v="h2" style={{ marginTop: 8 }}>{c.spendTitle}</Txt>
      <Card style={s.row}>
        <IconBubble name="wallet" size={48} />
        <Txt v="small" style={{ flex: 1, color: C.ink2 }}>{c.useAtCheckout}</Txt>
      </Card>
      <Txt v="caption" style={{ textAlign: "center", marginTop: 10 }}>{fmt(c.expiryNote, { months: r.validityMonths })}</Txt>
    </ScrollView>
  );
}
const s = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  hero: { alignItems: "center", gap: 12, paddingVertical: 18 },
  row: { flexDirection: "row", gap: 14, padding: 18, alignItems: "flex-start" },
});
