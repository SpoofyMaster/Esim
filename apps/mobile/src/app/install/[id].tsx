// Install details for one of the signed-in user's eSIMs (from My eSIMs): one-tap install, QR code, manual codes.
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button, Tap, Txt } from "@/components/ui";
import { Icon } from "@/components/Icon";
import { InstallEsim } from "@/components/InstallEsim";
import { useAsync } from "@/lib/catalog";
import { api } from "@/lib/session";
import { C, R, shadow } from "@/lib/theme";
import { useI18n } from "@/i18n";

export default function InstallScreen() {
  const { id = "" } = useLocalSearchParams<{ id: string }>();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const { data, error, reload } = useAsync(() => api<{ iccid: string; lpa: string; isSandbox: boolean }>(`/me/esims/${encodeURIComponent(id)}/install`), [id]);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 40, gap: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t.common.close} style={s.round}><Icon name="close" size={22} /></Tap>
        <Txt v="h3" accessibilityRole="header" style={{ flex: 1, textAlign: "center", marginEnd: 48 }}>{t.install.title}</Txt>
      </View>
      {error ? (
        <View style={s.card}><Txt v="body">{t.install.loadError}</Txt><Button title={t.common.retry} kind="ghost" onPress={reload} /></View>
      ) : !data ? <ActivityIndicator color={C.blue} /> : (
        <View style={s.card}><InstallEsim lpa={data.lpa} isSandbox={data.isSandbox} /></View>
      )}
      <Button title={t.install.steps} kind="ghost" onPress={() => router.push({ pathname: "/guide", params: { focus: "steps" } })} />
    </ScrollView>
  );
}
const s = StyleSheet.create({
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 20, gap: 14, ...shadow.card },
});
