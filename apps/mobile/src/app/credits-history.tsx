// Credits history: every grant and spend, with expiry dates.
import { FlatList, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Card, IconBubble, Tap, Txt } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icon";
import { useAsync } from "@/lib/catalog";
import { getMe, money, type CreditKind } from "@/lib/credits";
import { OfflineError } from "@/lib/session";
import { C } from "@/lib/theme";
import { fmt, intlLocale, useI18n } from "@/i18n";

const ICON: Record<CreditKind, IconName> = { CASHBACK: "percent", SPEND: "sim", SPEND_RETURNED: "refresh", ADJUSTMENT: "wallet" };

export default function CreditsHistory() {
  const { t, locale, rtl } = useI18n();
  const insets = useSafeAreaInsets();
  const c = t.credits;
  const { data, error, loading, reload } = useAsync(getMe, []);
  const date = (iso: string) => new Intl.DateTimeFormat(intlLocale(locale), { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso));
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={[s.head, { paddingTop: insets.top + 8 }]}>
        <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t.common.back} style={s.round}><Icon name={rtl ? "chevronRight" : "chevronLeft"} size={22} /></Tap>
        <Txt v="h3" style={{ flex: 1, textAlign: "center" }}>{c.historyTitle}</Txt>
        <View style={{ width: 48 }} />
      </View>
      <FlatList
        data={data?.history ?? []}
        keyExtractor={(e, i) => `${e.createdAt}-${i}`}
        contentContainerStyle={{ padding: 20, gap: 10, paddingBottom: insets.bottom + 40 }}
        ListHeaderComponent={data ? <Txt v="caption" style={{ marginBottom: 4 }}>{`${c.balance}: ${money(data.credits.balance, data.credits.currency, locale)}`}</Txt> : undefined}
        ListEmptyComponent={loading ? undefined : (
          <Card style={{ padding: 20, gap: 10 }}>
            <Txt v="body" style={{ color: C.ink2 }}>{error ? (error instanceof OfflineError ? t.auth.noConnection : t.common.loadError) : c.noCredits}</Txt>
            {!!error && <Tap onPress={reload} accessibilityRole="button"><Txt v="label" style={{ color: C.blue }}>{t.common.retry}</Txt></Tap>}
          </Card>
        )}
        renderItem={({ item: e }) => {
          const cur = data?.credits.currency ?? "USD";
          const positive = e.kind !== "SPEND";
          // Cashback withdrawn after a refund (nothing left and the note says so) is shown crossed out, like expired credits.
          const expired = positive && e.kind === "CASHBACK" && e.remaining === 0 && (!!e.expiresAt && new Date(e.expiresAt) < new Date() || /withdrawn/i.test(e.note ?? ""));
          const sub = [date(e.createdAt), e.order ? fmt(c.order, { n: String(e.order) }) : null,
            e.kind === "CASHBACK" && e.expiresAt ? (expired ? c.expired : fmt(c.expires, { date: date(e.expiresAt) })) : null].filter(Boolean).join(" · ");
          const title = e.kind === "SPEND_RETURNED" ? c.returned : c.kinds[e.kind as keyof typeof c.kinds] ?? e.kind;
          return (
            <Card style={[s.row, expired && { opacity: 0.55 }]}>
              <IconBubble name={ICON[e.kind]} tone={positive ? "green" : "blue"} size={44} />
              <View style={{ flex: 1, gap: 2 }}><Txt v="label">{title}</Txt><Txt v="caption">{sub}</Txt></View>
              <Txt v="label" style={{ color: positive ? "#0E7A4A" : C.ink, textDecorationLine: expired ? "line-through" : "none" }}>
                {`${positive ? "+" : "−"}${money(Math.abs(e.amount), cur, locale)}`}
              </Txt>
            </Card>
          );
        }}
      />
    </View>
  );
}
const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingBottom: 8, gap: 8 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
});
