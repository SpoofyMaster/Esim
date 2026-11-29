// Credits tab: balance, referral code (copy, share, QR), friend's code, voucher codes and how it works.
import { useCallback, useEffect, useState } from "react";
import { Modal, Share, StyleSheet, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { SvgXml } from "react-native-svg";
import QRCode from "qrcode";
import { Screen } from "@/components/Screen";
import { Button, Card, IconBubble, SandboxNote, Tap, Txt } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icon";
import { useAsync } from "@/lib/catalog";
import { addFriendCode, DEFAULT_RULES, getCredits, getRules, money, redeemVoucher, type CreditRules } from "@/lib/credits";
import { OfflineError, useSession } from "@/lib/session";
import { WEB_URL } from "@/lib/config";
import { C, R, shadow } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

export default function CreditsTab() {
  const { t, locale, rtl } = useI18n();
  const { user, ready } = useSession();
  const c = t.credits;
  const rules = useAsync(() => getRules().catch(() => DEFAULT_RULES), []);
  // Refetched every time the tab is shown, so the balance is current after a purchase or a redeemed code.
  const [visits, setVisits] = useState(0);
  useFocusEffect(useCallback(() => { setVisits((n) => n + 1); }, []));
  const data = useAsync(() => (user ? getCredits() : Promise.resolve(null)), [user?.id, visits]);
  const r: CreditRules = data.data?.rules ?? rules.data ?? DEFAULT_RULES;
  const reward = money(r.referralMinor, r.currency, locale);

  const steps: [IconName, string, string][] = [["userPlus", c.h1, c.h1Body], ["clock", c.h2, c.h2Body], ["gift", c.h3, fmt(c.h3Body, { amount: reward })]];
  const how = (
    <Card style={{ padding: 18, gap: 16 }}>
      <Txt v="h3">{c.how}</Txt>
      {steps.map(([icon, title, body]) => (
        <View key={title} style={{ flexDirection: "row", gap: 14, alignItems: "flex-start" }}>
          <IconBubble name={icon} size={44} />
          <View style={{ flex: 1, gap: 3 }}><Txt v="label">{title}</Txt><Txt v="small" style={{ color: C.ink2 }}>{body}</Txt></View>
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
          <Txt v="body" style={{ textAlign: "center", color: C.ink2 }}>{fmt(c.signInBody, { percent: r.cashbackPercent })}</Txt>
          <Button title={t.home.signIn} kind="dark" onPress={() => router.push("/signin")} style={{ alignSelf: "stretch", marginTop: 6 }} />
        </Card>
        <Card style={{ padding: 18 }}><Txt v="h3">{fmt(c.inviteTitle, { amount: reward })}</Txt></Card>
        {how}
        <InfoLink label={c.whatAre} />
      </Screen>
    );
  }

  if (data.error) {
    return (
      <Screen title={c.title}>
        <Card style={{ padding: 20, gap: 12 }}>
          <Txt v="body">{data.error instanceof OfflineError ? c.offline : t.common.loadError}</Txt>
          <Button title={t.common.retry} kind="ghost" onPress={data.reload} />
        </Card>
      </Screen>
    );
  }

  const d = data.data;
  return (
    <Screen>
      <View style={{ alignItems: "center", paddingTop: 36, paddingBottom: 8, gap: 6 }}>
        <Tap onPress={() => router.push("/credits-info")} accessibilityRole="button" accessibilityLabel={c.whatAre} style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Txt v="label" style={{ color: C.ink2 }}>{c.balance}</Txt><Icon name="info" size={18} color={C.ink2} />
        </Tap>
        <Txt v="display" accessibilityLabel={`${c.balance}: ${d ? money(d.balance.minor, d.balance.currency, locale) : ""}`} style={{ fontSize: 48, lineHeight: 58 }}>
          {d ? money(d.balance.minor, d.balance.currency, locale) : " "}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pill label={c.useOnPlan} onPress={() => router.push("/search")} />
        <Pill label={c.history} onPress={() => router.push("/credits-history")} />
      </View>

      {d && <Referral code={d.referralCode} reward={reward} invited={d.friendsInvited} how={how} />}
      {d?.canAddReferral && <CodeCard title={c.friendTitle} body={fmt(c.friendBody, { amount: reward })} placeholder={c.friendPlaceholder} action={c.add} rtl={rtl}
        submit={async (code) => { await addFriendCode(code); data.reload(); return fmt(c.friendAdded, { amount: reward }); }} />}
      <CodeCard title={c.voucherTitle} body={c.voucherBody} placeholder={c.voucherPlaceholder} action={c.redeem} rtl={rtl}
        submit={async (code) => { const res = await redeemVoucher(code); data.reload(); return fmt(c.redeemed, { amount: money(res.added.minor, res.added.currency, locale) }); }} />

      <Txt v="caption" style={{ textAlign: "center", marginTop: 6 }}>{fmt(c.perks, { percent: r.cashbackPercent, months: r.validityMonths })}</Txt>
      <InfoLink label={c.whatAre} />
      <SandboxNote text={t.common.sandbox} />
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

function Referral({ code, reward, invited, how }: { code: string; reward: string; invited: number; how: React.ReactNode }) {
  const { t } = useI18n();
  const c = t.credits;
  const [copied, setCopied] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [open, setOpen] = useState(false);
  const link = `${WEB_URL}/?ref=${encodeURIComponent(code)}`;
  useEffect(() => { if (!copied) return; const id = setTimeout(() => setCopied(false), 1800); return () => clearTimeout(id); }, [copied]);
  return (
    <Card style={{ padding: 0, overflow: "hidden" }}>
      <View style={{ padding: 18, gap: 14 }}>
        <Txt v="h2">{fmt(c.inviteTitle, { amount: reward })}</Txt>
        <Tap onPress={async () => { await Clipboard.setStringAsync(code); setCopied(true); }} accessibilityRole="button" accessibilityLabel={`${c.copy}: ${code}`} style={s.codeBox}>
          <View style={{ flex: 1 }}>
            <Txt v="caption">{c.codeLabel}</Txt>
            <Txt v="h2" selectable style={{ letterSpacing: 1.5 }}>{code}</Txt>
          </View>
          {copied ? <Txt v="label" style={{ color: C.blue }}>{c.copied}</Txt> : <Icon name="copy" size={24} />}
        </Tap>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Button title={c.share} icon={<Icon name="share" size={20} color="#fff" />} onPress={() => Share.share({ message: fmt(c.shareMessage, { code, amount: reward, url: link }) })} style={{ flex: 1 }} />
          <Tap onPress={() => setQrOpen(true)} accessibilityRole="button" accessibilityLabel={c.showQr} style={s.qrBtn}><Icon name="qr" size={24} /></Tap>
        </View>
        {invited > 0 && <Txt v="small" style={{ color: C.ink2 }}>{fmt(c.friendsInvited, { n: invited })}</Txt>}
      </View>
      <Tap onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }} style={s.howToggle}>
        <Txt v="label" style={{ flex: 1, color: C.ink2 }}>{c.how}</Txt>
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}><Icon name="chevronDown" size={20} color={C.ink2} /></View>
      </Tap>
      {open && <View style={{ padding: 12, paddingTop: 0 }}>{how}</View>}
      <QrModal open={qrOpen} onClose={() => setQrOpen(false)} value={link} code={code} reward={reward} />
    </Card>
  );
}

function QrModal({ open, onClose, value, code, reward }: { open: boolean; onClose: () => void; value: string; code: string; reward: string }) {
  const { t } = useI18n();
  const [svg, setSvg] = useState<string | null>(null);
  useEffect(() => { if (open) QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#020B1F", light: "#FFFFFF" } }).then(setSvg); }, [open, value]);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <Txt v="h2" style={{ textAlign: "center" }}>{t.credits.qrTitle}</Txt>
          <View style={s.qr} accessibilityLabel={value}>{svg && <SvgXml xml={svg} width={220} height={220} />}</View>
          <Txt v="h3" style={{ textAlign: "center", letterSpacing: 1.5 }}>{code}</Txt>
          <Txt v="small" style={{ textAlign: "center", color: C.ink2 }}>{fmt(t.credits.qrBody, { code, amount: reward })}</Txt>
          <Button title={t.common.close} kind="ghost" onPress={onClose} />
        </View>
      </View>
    </Modal>
  );
}

function CodeCard({ title, body, placeholder, action, rtl, submit }: { title: string; body: string; placeholder: string; action: string; rtl: boolean; submit: (code: string) => Promise<string> }) {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function go() {
    setBusy(true); setMsg(null);
    try { setMsg({ ok: true, text: await submit(code.trim()) }); setCode(""); }
    catch (e) {
      const status = (e as { status?: number }).status;
      setMsg({ ok: false, text: e instanceof OfflineError ? t.credits.offline : status === 409 ? (e as Error).message || t.credits.alreadyRedeemed : t.credits.invalidCode });
    } finally { setBusy(false); }
  }
  return (
    <Card style={{ padding: 18, gap: 12 }}>
      <View style={{ gap: 4 }}><Txt v="h3">{title}</Txt><Txt v="small" style={{ color: C.ink2 }}>{body}</Txt></View>
      <TextInput value={code} onChangeText={(v) => { setCode(v.toUpperCase()); setMsg(null); }} placeholder={placeholder} placeholderTextColor={C.faint} accessibilityLabel={placeholder}
        autoCapitalize="characters" autoCorrect={false} maxLength={40} onSubmitEditing={() => code.trim().length >= 3 && go()} returnKeyType="done"
        style={[s.input, { textAlign: rtl ? "right" : "left" }]} />
      <Button title={action} kind="dark" loading={busy} disabled={code.trim().length < 3} onPress={go} />
      {msg && <Txt v="small" accessibilityLiveRegion="polite" style={{ color: msg.ok ? "#0E7A4A" : "#B4232A" }}>{msg.text}</Txt>}
    </Card>
  );
}

const s = StyleSheet.create({
  pill: { flex: 1, height: 50, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.border, alignItems: "center", justifyContent: "center", paddingHorizontal: 12, ...shadow.card },
  codeBox: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: C.bg, borderRadius: R.md, padding: 16 },
  qrBtn: { width: 56, height: 56, borderRadius: 28, borderWidth: 1, borderColor: C.border, alignItems: "center", justifyContent: "center", backgroundColor: C.card },
  howToggle: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, borderColor: C.border },
  input: { height: 54, borderRadius: R.md, backgroundColor: C.card, borderWidth: 1.5, borderColor: C.border, paddingHorizontal: 16, fontSize: 16, color: C.ink, letterSpacing: 1 },
  backdrop: { flex: 1, backgroundColor: "rgba(2,11,31,0.45)", alignItems: "center", justifyContent: "center", padding: 24 },
  sheet: { width: "100%", maxWidth: 380, backgroundColor: C.card, borderRadius: R.lg, padding: 22, gap: 12, alignItems: "stretch" },
  qr: { alignSelf: "center", padding: 12, backgroundColor: "#fff", borderRadius: R.md, borderWidth: 1, borderColor: C.border },
});
