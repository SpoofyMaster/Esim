// Sign-in sheet (from My eSIMs, Credits or Home): Apple, Google or a 6-digit e-mail code.
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from "react-native";
import { router } from "expo-router";
import { Tap, Txt } from "@/components/ui";
import { Icon, Logo } from "@/components/Icon";
import { SignInPanel } from "@/components/SignInPanel";
import { C } from "@/lib/theme";
import { useI18n } from "@/i18n";

export default function SignIn() {
  const { t } = useI18n();
  const done = () => { if (router.canGoBack()) router.back(); else router.replace("/"); };
  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <Tap onPress={() => router.back()} accessibilityLabel={t.common.close} style={s.round}><Icon name="close" size={22} /></Tap>
        </View>
        <View style={{ alignItems: "center", gap: 14, marginBottom: 10 }}>
          <Logo size={56} />
          <Txt v="title" style={{ textAlign: "center" }}>{t.profile.signInTitle}</Txt>
        </View>
        <SignInPanel onDone={done} />
        <Txt v="small" style={{ textAlign: "center", marginTop: 6 }}>{t.profile.legal}</Txt>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
const s = StyleSheet.create({
  round: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
});
