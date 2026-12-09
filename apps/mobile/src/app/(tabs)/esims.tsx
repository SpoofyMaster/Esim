import { useCallback, useState } from "react";
import { ActivityIndicator, RefreshControl, StyleSheet, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Screen } from "@/components/Screen";
import { Badge, Button, Card, IconBubble, Txt } from "@/components/ui";
import { useAsync } from "@/lib/catalog";
import { getMe, type ShopOrder } from "@/lib/credits";
import { useSession } from "@/lib/session";
import { C, R } from "@/lib/theme";
import { fmt, intlLocale, useI18n } from "@/i18n";

/** My eSIMs: the signed-in account's orders from the shop, newest first, each with its install details. */
export default function Esims() {
  const { t, locale } = useI18n();
  const e = t.esims;
  const { user, ready } = useSession();
  // Refetched every time the tab is shown, so an eSIM bought on the payment page appears without restarting the app.
  const [visits, setVisits] = useState(0);
  useFocusEffect(useCallback(() => { setVisits((n) => n + 1); }, []));
  const me = useAsync(() => (user ? getMe() : Promise.resolve(null)), [user?.id, visits]);
  const orders = (me.data?.orders ?? []).filter((o) => o.state !== "cancelled" && o.state !== "unpaid");
  const label: Record<ShopOrder["state"], string> = { preparing: e.stPreparing, ready: e.stReady, delayed: e.stDelayed, refunded: e.stRefunded, cancelled: e.stRefunded, unpaid: e.stPreparing };
  const date = (iso: string | null) => (iso ? new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "medium" }).format(new Date(iso)) : "");

  if (!ready) return <Screen title={e.title}><ActivityIndicator color={C.blue} /></Screen>;
  if (!user) {
    return (
      <Screen title={e.title}>
        <Empty title={e.signedOutTitle} body={e.signedOutBody} />
        <Button title={t.home.signIn} kind="dark" onPress={() => router.push("/signin")} />
        <Button title={e.browse} kind="ghost" onPress={() => router.push("/search")} />
      </Screen>
    );
  }
  return (
    <Screen title={e.title} refreshControl={<RefreshControl refreshing={me.loading && !!me.data} onRefresh={me.reload} />}>
      {me.loading && !me.data && <ActivityIndicator color={C.blue} />}
      {!!me.error && <><Txt v="body">{t.common.loadError}</Txt><Button title={t.common.retry} kind="ghost" onPress={me.reload} /></>}
      {!me.error && me.data && orders.length === 0 && (<><Empty title={e.emptyTitle} body={e.emptyBody} /><Button title={e.browse} onPress={() => router.push("/search")} /></>)}
      {orders.map((o) => {
        const esims = o.esims.length ? o.esims : [null];
        return esims.map((sim, i) => (
          <LinearGradient key={`${o.order}-${i}`} colors={o.state === "refunded" ? ["#5B6B86", "#7D8BA3", "#A3AEC2"] : ["#0047D6", "#0057FF", "#39C6FF"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.esim}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              <IconBubble name="sim" size={34} />
              <Txt v="h3" style={{ color: "#fff", flex: 1 }} numberOfLines={2}>{sim?.name ?? o.items[0]?.name ?? ""}</Txt>
              <Badge text={label[o.state]} tone={o.state === "ready" ? "green" : "amber"} />
            </View>
            <Txt v="caption" style={{ color: "rgba(255,255,255,0.85)", marginTop: 12 }}>
              {[fmt(e.orderNo, { n: o.number }), date(o.date), sim?.iccid ? `ICCID ${sim.iccid}` : null].filter(Boolean).join(" · ")}
            </Txt>
            {o.state === "preparing" && !sim && <Txt v="small" style={{ color: "#fff", marginTop: 8 }}>{e.preparingBody}</Txt>}
            {sim?.activationCode && o.state !== "refunded" ? (
              <Button title={e.install} kind="ghost" style={{ marginTop: 14, backgroundColor: "#fff", height: 46 }}
                onPress={() => router.push({ pathname: "/install/[id]", params: { id: sim.iccid || `${o.order}-${i}`, lpa: sim.activationCode, test: me.data?.credits.test ? "1" : "0" } })} />
            ) : null}
          </LinearGradient>
        ));
      })}
    </Screen>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <Card style={{ padding: 24, alignItems: "center", gap: 10 }}>
      <IconBubble name="sim" size={64} />
      <Txt v="h2" style={{ textAlign: "center", marginTop: 6 }}>{title}</Txt>
      <Txt v="body" style={{ textAlign: "center", color: C.muted }}>{body}</Txt>
    </Card>
  );
}
const s = StyleSheet.create({
  esim: { borderRadius: R.xl, padding: 20 },
});
