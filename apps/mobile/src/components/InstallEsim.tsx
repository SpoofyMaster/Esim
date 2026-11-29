// Installing an eSIM from its LPA string ("LPA:1$<SM-DP+ address>$<activation code>"):
// - iPhone on iOS 17.4+: one tap hands the profile to iOS's own eSIM setup (Apple's universal link), no scanning.
// - Android: the activation code is copied and the network settings open, where "Add eSIM" takes the code.
// - Everyone: the QR code for installing from another screen, and both values with copy buttons for manual entry.
import { useEffect, useState } from "react";
import { Alert, Linking, Platform, StyleSheet, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { SvgXml } from "react-native-svg";
import QRCode from "qrcode";
import { Button, Tap, Txt } from "./ui";
import { Icon } from "./Icon";
import { C, R } from "@/lib/theme";
import { useI18n } from "@/i18n";

export function parseLpa(lpa: string) {
  const [, smdp = "", code = ""] = lpa.split("$");
  return { smdp, code };
}

/** iOS 17.4 added installing an eSIM from a link (esimsetup.apple.com) without scanning a QR code. */
export function canOneTapIos() {
  if (Platform.OS !== "ios") return false;
  const [major = 0, minor = 0] = String(Platform.Version).split(".").map(Number);
  return major > 17 || (major === 17 && minor >= 4);
}
export const appleSetupUrl = (lpa: string) => `https://esimsetup.apple.com/esim_qrcode_provisioning?carddata=${encodeURIComponent(lpa)}`;

export function InstallEsim({ lpa, isSandbox }: { lpa: string; isSandbox: boolean }) {
  const { t } = useI18n();
  const i = t.install;
  const { smdp, code } = parseLpa(lpa);
  const [qr, setQr] = useState<string | null>(null);
  useEffect(() => { QRCode.toString(lpa, { type: "svg", margin: 1, color: { dark: "#0D1526", light: "#FFFFFF" } }).then(setQr); }, [lpa]);

  const ios = Platform.OS === "ios";
  const oneTap = ios ? canOneTapIos() : Platform.OS === "android";
  async function install() {
    if (ios) { await Linking.openURL(appleSetupUrl(lpa)); return; }
    await Clipboard.setStringAsync(lpa);
    Alert.alert(i.oneTapAndroid, i.androidCopied, [{ text: "OK", onPress: () => { Linking.sendIntent("android.settings.WIRELESS_SETTINGS").catch(() => Linking.openSettings()); } }]);
  }

  return (
    <View style={{ gap: 14, alignSelf: "stretch" }}>
      {oneTap && (
        <View style={{ gap: 8 }}>
          <Button title={ios ? i.oneTapIos : i.oneTapAndroid} icon={<Icon name="sim" size={20} color="#fff" />} onPress={install} disabled={isSandbox} />
          <Txt v="caption" style={{ textAlign: "center" }}>{isSandbox ? i.sandbox : i.oneTapBody}</Txt>
        </View>
      )}
      {ios && !oneTap && <Txt v="small" style={{ color: C.ink2 }}>{i.oldIos}</Txt>}

      <View style={s.qrCard}>
        {qr && <View accessibilityLabel="QR code" style={{ padding: 8, backgroundColor: "#fff", borderRadius: R.md }}><SvgXml xml={qr} width={oneTap ? 170 : 220} height={oneTap ? 170 : 220} /></View>}
        <Txt v="small" style={{ textAlign: "center" }}>{i.otherDevice}</Txt>
      </View>

      <Txt v="label" style={{ marginTop: 4 }}>{i.manualTitle}</Txt>
      <CopyRow label={i.smdp} value={smdp} />
      <CopyRow label={i.code} value={code} />
    </View>
  );
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 1800); return () => clearTimeout(id); }, [copied]);
  return (
    <Tap onPress={async () => { await Clipboard.setStringAsync(value); setCopied(true); }} accessibilityRole="button" accessibilityLabel={`${t.install.copy} ${label}`} style={s.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt v="caption">{label}</Txt>
        <Txt v="body" selectable style={{ fontSize: 14, color: C.ink, writingDirection: "ltr", textAlign: "left" }}>{value}</Txt>
      </View>
      {copied ? <Txt v="label" style={{ color: C.blue }}>{t.install.copied}</Txt> : <Icon name="copy" size={22} color={C.ink2} />}
    </Tap>
  );
}

const s = StyleSheet.create({
  qrCard: { alignItems: "center", gap: 10, backgroundColor: C.bg, borderRadius: R.md, padding: 14 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.bg, borderRadius: R.md, padding: 14 },
});
