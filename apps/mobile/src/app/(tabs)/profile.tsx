import { ActionSheetIOS, Alert, Platform, View } from "react-native";
import { router } from "expo-router";
import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { Screen } from "@/components/Screen";
import { SignInPanel } from "@/components/SignInPanel";
import { Card, IconBubble, RowCard, SandboxNote, Tap, Txt } from "@/components/ui";
import { Icon, Logo } from "@/components/Icon";
import { useSession } from "@/lib/session";
import { useCurrency } from "@/lib/currency";
import { WEB_URL } from "@/lib/config";
import { C } from "@/lib/theme";
import { LOCALES, LOCALE_NAMES, fmt, useI18n, type Locale } from "@/i18n";


export default function Profile() {
  const { t, locale, setLocale } = useI18n();
  const { user, signOut, deleteAccount } = useSession();
  const { code: curCode, list: curList, setCurrency } = useCurrency();
  const web = (path: string) => WebBrowser.openBrowserAsync(`${WEB_URL}${locale === "en" ? "" : `/${locale}`}${path}`);

  function confirmDelete() {
    Alert.alert(t.profile.deleteTitle, t.profile.deleteBody, [
      { text: t.profile.cancel, style: "cancel" },
      { text: t.profile.deleteConfirm, style: "destructive", onPress: () => {
        deleteAccount().then(() => Alert.alert(t.profile.deleted), () => Alert.alert(t.profile.deleteFailed));
      } },
    ]);
  }

  function chooseLanguage() {
    const names = LOCALES.map((l) => LOCALE_NAMES[l]);
    const pick = (i: number) => { const l = LOCALES[i] as Locale | undefined; if (l && l !== locale) setLocale(l); };
    if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ options: [...names, t.search.cancel], cancelButtonIndex: names.length, title: t.profile.language }, pick);
    else Alert.alert(t.profile.language, undefined, [...LOCALES.map((l, i) => ({ text: names[i]!, onPress: () => pick(i) })), { text: t.search.cancel, style: "cancel" as const }]);
  }

  function chooseCurrency() {
    const names = curList.map((c) => `${c.symbol} - ${c.name}`);
    const pick = (i: number) => { const c = curList[i]; if (c) setCurrency(c.code); };
    if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ options: [...names, t.search.cancel], cancelButtonIndex: names.length, title: t.profile.currency }, pick);
    else Alert.alert(t.profile.currency, undefined, [...names.map((n, i) => ({ text: n, onPress: () => pick(i) })), { text: t.search.cancel, style: "cancel" as const }]);
  }
  const curNow = curList.find((c) => c.code === curCode);

  return (
    <Screen title={user ? t.profile.title : undefined}>
      {!user ? (
        <View style={{ alignItems: "center", paddingTop: 36, gap: 14 }}>
          <Logo size={64} />
          <Txt v="title" style={{ textAlign: "center", marginVertical: 12 }}>{t.profile.signInTitle}</Txt>
          <SignInPanel />
          <Txt v="small" style={{ textAlign: "center", marginTop: 6 }}>{t.profile.legal}</Txt>
        </View>
      ) : (
        <Card style={{ padding: 18, flexDirection: "row", alignItems: "center", gap: 14 }}>
          <IconBubble name="user" />
          <Txt v="label" style={{ flex: 1 }}>{fmt(t.profile.signedInAs, { email: user.email })}</Txt>
          <Tap onPress={signOut} accessibilityRole="button"><Txt v="label" style={{ color: C.blue }}>{t.profile.signOut}</Txt></Tap>
        </Card>
      )}

      <Txt v="h2" style={{ marginTop: 28 }}>{t.profile.settings}</Txt>
      <RowCard title={t.profile.language} sub={LOCALE_NAMES[locale]} leading={<IconBubble name="language" />} onPress={chooseLanguage} />
      <RowCard title={t.profile.currency} sub={curNow ? `${curNow.code} · ${curNow.symbol} - ${curNow.name}` : curCode} leading={<IconBubble name="wallet" />} onPress={chooseCurrency} />
      {user && (
        <>
          <Txt v="h2" style={{ marginTop: 18 }}>{t.profile.account}</Txt>
          <RowCard title={t.profile.deleteAccount} leading={<IconBubble name="close" tone="pink" />} onPress={confirmDelete} a11y={t.profile.deleteAccount} />
        </>
      )}
      <Txt v="h2" style={{ marginTop: 18 }}>{t.profile.legalTitle}</Txt>
      <RowCard title={t.profile.privacy} leading={<IconBubble name="doc" />} trailing={<Icon name="external" size={20} color={C.faint} />} onPress={() => web("/privacy")} />
      <RowCard title={t.profile.terms} leading={<IconBubble name="doc" />} trailing={<Icon name="external" size={20} color={C.faint} />} onPress={() => web("/terms")} />
      <RowCard title={t.profile.cookies} leading={<IconBubble name="doc" />} trailing={<Icon name="external" size={20} color={C.faint} />} onPress={() => web("/cookies")} />
      <Txt v="caption" style={{ textAlign: "center", marginTop: 16 }}>BleuSIM · {fmt(t.profile.version, { v: Constants.expoConfig?.version ?? "0.1.0" })}</Txt>
      <SandboxNote text={t.profile.sandboxBuild} />
    </Screen>
  );
}

