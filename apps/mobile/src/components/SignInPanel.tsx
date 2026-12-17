// "Sign up or log in": Apple (native), Google (secure browser sheet) or a 6-digit code by e-mail. One BleuSIM account,
// shared with bleusim.com, whichever way the person chooses.
import { useState } from "react";
import { Platform, StyleSheet, TextInput, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Button, Tap, Txt } from "@/components/ui";
import { AppleSignInButton, useAppleSignInAvailable } from "@/components/AppleSignIn";
import { OfflineError, useSession } from "@/lib/session";
import { REVIEW_EMAIL } from "@/lib/config";
import { C, F, R } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

const Google = () => <Svg width={20} height={20} viewBox="0 0 24 24"><Path d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.7h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z" fill="#4285F4" /><Path d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z" fill="#34A853" /><Path d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.2 1.1 4.6L6.4 14Z" fill="#FBBC05" /><Path d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.8 9.4 6 12 6Z" fill="#EA4335" /></Svg>;

export function SignInPanel({ onDone }: { onDone?: () => void }) {
  const { t, rtl } = useI18n();
  const a = t.auth;
  const { signInGoogle, sendCode, verifyCode, signInPassword } = useSession();
  const appleOk = useAppleSignInAvailable();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [password, setPassword] = useState("");
  // The store reviewers' account signs in with a password, because App Review cannot read the code e-mail. Everyone else gets a code.
  const review = email.trim().toLowerCase() === REVIEW_EMAIL;
  const [busy, setBusy] = useState<"google" | "send" | "verify" | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const input = [s.input, { textAlign: rtl ? "right" : "left", fontFamily: rtl ? undefined : F.body }] as const;
  const fail = (e: unknown, fallback: string) => setErr(e instanceof OfflineError || /network|fetch/i.test(String((e as Error)?.message)) ? a.noConnection : fallback);

  async function google() {
    setBusy("google"); setErr(null);
    try { if (await signInGoogle()) onDone?.(); } catch (e) { fail(e, a.tryAgain); } finally { setBusy(null); }
  }
  async function send() {
    setBusy("send"); setErr(null);
    try { if (!review) await sendCode(email.trim().toLowerCase()); setSent(true); } catch (e) { fail(e, a.tryAgain); } finally { setBusy(null); }
  }
  async function verify() {
    setBusy("verify"); setErr(null);
    try {
      if (review) await signInPassword(REVIEW_EMAIL, password);
      else await verifyCode(email.trim().toLowerCase(), code.trim());
      onDone?.();
    } catch (e) { fail(e, a.badCode); } finally { setBusy(null); }
  }
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <View style={{ alignSelf: "stretch", gap: 12 }}>
      {Platform.OS === "ios" && appleOk && <AppleSignInButton onDone={onDone} onError={() => setErr(a.tryAgain)} />}
      <Tap onPress={google} disabled={!!busy} accessibilityRole="button" accessibilityLabel={t.profile.google} style={s.google}>
        <Google /><Txt v="label" style={{ fontSize: 17 }}>{busy === "google" ? "…" : t.profile.google}</Txt>
      </Tap>
      <View style={s.or}><View style={s.line} /><Txt v="caption">{t.profile.email}</Txt><View style={s.line} /></View>
      {!sent ? (
        <>
          <Txt v="small" style={{ color: C.ink2 }}>{a.codeIntro}</Txt>
          <TextInput value={email} onChangeText={(v) => { setEmail(v); setErr(null); }} placeholder={a.email} placeholderTextColor={C.faint} autoCapitalize="none" autoComplete="email"
            keyboardType="email-address" textContentType="emailAddress" accessibilityLabel={a.email} style={input} onSubmitEditing={() => emailOk && send()} returnKeyType="send" />
          <Button title={a.sendCode} loading={busy === "send"} disabled={!emailOk || !!busy} onPress={send} />
        </>
      ) : review ? (
        <>
          <TextInput value={password} onChangeText={(v) => { setPassword(v); setErr(null); }} placeholder="Password" placeholderTextColor={C.faint} secureTextEntry
            autoCapitalize="none" autoCorrect={false} textContentType="password" autoComplete="password" accessibilityLabel="Password" style={input}
            onSubmitEditing={() => password.length > 0 && verify()} returnKeyType="go" />
          <Button title={a.verify} loading={busy === "verify"} disabled={password.length === 0 || !!busy} onPress={verify} />
          <Tap onPress={() => { setSent(false); setPassword(""); setErr(null); }} accessibilityRole="button" style={{ alignItems: "center", padding: 8 }}>
            <Txt v="label" style={{ color: C.blue }}>{a.otherEmail}</Txt>
          </Tap>
        </>
      ) : (
        <>
          <Txt v="small" style={{ color: C.ink2 }}>{fmt(a.codeSent, { email: email.trim() })}</Txt>
          <TextInput value={code} onChangeText={(v) => { setCode(v.replace(/\D/g, "").slice(0, 6)); setErr(null); }} placeholder={a.code} placeholderTextColor={C.faint}
            keyboardType="number-pad" textContentType="oneTimeCode" autoComplete="one-time-code" maxLength={6} accessibilityLabel={a.code}
            style={[input, { letterSpacing: 6, fontSize: 22, textAlign: "center" }]} onSubmitEditing={() => code.length === 6 && verify()} />
          <Button title={a.verify} loading={busy === "verify"} disabled={code.length !== 6 || !!busy} onPress={verify} />
          <Tap onPress={() => { setSent(false); setCode(""); setErr(null); }} accessibilityRole="button" style={{ alignItems: "center", padding: 8 }}>
            <Txt v="label" style={{ color: C.blue }}>{a.otherEmail}</Txt>
          </Tap>
        </>
      )}
      {!!err && <Txt v="small" accessibilityRole="alert" style={{ color: "#C62F35" }}>{err}</Txt>}
    </View>
  );
}
const s = StyleSheet.create({
  input: { height: 54, borderRadius: R.md, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16, fontSize: 17, color: C.ink },
  google: { height: 56, borderRadius: R.pill, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  or: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 4 },
  line: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: C.border },
});
