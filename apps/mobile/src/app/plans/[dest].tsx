// Plans for one destination: the same layout as the website's plan picker. Plan cards with a radio choice (the
// recommended plan first), one unlimited card with a day stepper, the usage rule, when the plan starts, the number
// of eSIMs, then the total and "Go to checkout". Region and global screens choose between bundles first.
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { COUNTRIES, REGIONS } from "@bleusim/geospatial";
import { planGroups, defaultPlan, bundleName, usageLabel, dataExitLabel, type PlanGroup } from "@bleusim/catalog";
import { Button, Flag, IconBubble, Tap, Txt } from "@/components/ui";
import { Icon, type IconName } from "@/components/Icon";
import { catalog, destImage, destName, formatPrice, useAsync, type Plan } from "@/lib/catalog";
import { DEFAULT_RULES } from "@/lib/credits";
import { C, F, R, shadow } from "@/lib/theme";
import { fmt, useI18n } from "@/i18n";

const MAX_QTY = 5;

export default function Plans() {
  const { dest = "" } = useLocalSearchParams<{ dest: string }>();
  const { t, locale } = useI18n();
  const k = t.picker;
  const insets = useSafeAreaInsets();
  const { data: plans, loading, error, reload } = useAsync(() => catalog.plans(dest), [dest]);
  const name = destName(dest, locale, t.common.global);
  const isCountry = !dest.startsWith("region:") && dest !== "global";
  const img = destImage(dest);
  const regionName = dest === "global" ? t.common.global : REGIONS.find((r) => r.id === dest.slice(7))?.names[locale] ?? name;

  const groups = useMemo(() => planGroups(plans ?? []), [plans]);
  const [g, setG] = useState(0);
  const group: PlanGroup | undefined = groups[g] ?? groups[0];
  const [sel, setSel] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState(0);
  useEffect(() => { setG(0); setQty(1); }, [plans]);
  useEffect(() => { setSel(group ? defaultPlan(group)?.id ?? null : null); }, [group]);
  const plan = group?.plans.find((p) => p.id === sel) ?? (group ? defaultPlan(group) : null);

  const nameOf = (iso: string) => COUNTRIES.find((c) => c.iso2 === iso)?.names[locale] ?? iso;
  const price = (n: number, cur: string) => formatPrice(n, cur, locale);
  const daysOf = (n: number) => fmt(n === 1 ? k.day : k.days, { n });
  const credits = fmt(k.credits, { pct: DEFAULT_RULES.cashbackPercent });
  const multi = (plan?.coverage.length ?? 0) > 1;
  const tech = plan ? (plan.tech?.length ? plan.tech : [...new Set(plan.networks.flatMap((n) => n.tech))]) : [];

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={s.head}>
        <Tap onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={t.common.close} style={s.round}><Icon name="close" size={22} /></Tap>
        <Txt v="h3" style={{ flex: 1, textAlign: "center" }}>{t.plans.title}</Txt>
        <View style={{ width: 48 }} />
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 170, gap: 12 }}>
        {img ? (
          <View style={s.banner}>
            <Image source={img} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} accessibilityIgnoresInvertColors />
            <LinearGradient colors={["transparent", "rgba(6,21,46,0.82)"]} style={s.bannerShade} />
            <View style={s.bannerRow}>
              {isCountry ? <Flag iso={dest} size={36} /> : <IconBubble name={dest === "global" ? "globe" : "layers"} tone={dest === "global" ? "pink" : "blue"} size={36} />}
              <Txt v="h2" accessibilityRole="header" style={{ flex: 1, color: "#fff" }}>{name}</Txt>
            </View>
          </View>
        ) : (
          <View style={s.dest}>
            {isCountry ? <Flag iso={dest} size={40} /> : <IconBubble name={dest === "global" ? "globe" : "layers"} tone={dest === "global" ? "pink" : "blue"} size={40} />}
            <Txt v="h2" accessibilityRole="header" style={{ flex: 1 }}>{name}</Txt>
          </View>
        )}

        {loading && <ActivityIndicator style={{ marginTop: 40 }} color={C.blue} />}
        {!!error && <View style={{ alignItems: "center", gap: 12, marginTop: 30 }}><Txt v="body">{t.common.loadError}</Txt><Button title={t.common.retry} kind="ghost" onPress={reload} /></View>}
        {!loading && !error && plans?.length === 0 && (
          <View style={{ gap: 14, marginTop: 20 }}>
            <Txt v="body">{fmt(t.plans.none, { name })}</Txt>
            <Button title={t.plans.seeGlobal} kind="ghost" onPress={() => router.replace({ pathname: "/plans/[dest]", params: { dest: "global" } })} />
          </View>
        )}

        {group && plan && (
          <>
            <Txt v="h3" style={{ marginTop: 4 }}>{fmt(k.choose, { name })}</Txt>
            {groups.length > 1 && (
              <View style={{ gap: 8 }}>
                <Txt v="label" style={{ color: C.muted }}>{k.coverage}</Txt>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {groups.map((x, i) => (
                    <Tap key={x.bundle ?? i} onPress={() => setG(i)} accessibilityRole="radio" accessibilityState={{ checked: i === g }} style={[s.chip, i === g && s.chipOn]}>
                      <Txt v="label" style={{ color: i === g ? "#fff" : C.ink }}>{bundleName(x.coverage, regionName, nameOf, k)}</Txt>
                    </Tap>
                  ))}
                </ScrollView>
              </View>
            )}

            <View accessibilityRole="radiogroup" style={s.grid}>
              {group.cards.map((c) => {
                if (c.kind === "unlimited") {
                  const on = c.options.find((o) => o.id === plan.id);
                  const shown = on ?? c.options[Math.min(1, c.options.length - 1)]!;
                  const idx = c.options.indexOf(shown);
                  const move = (d: number) => { const o = c.options[idx + d]; if (o) setSel(o.id); };
                  return (
                    <View key="unl" style={[s.card, s.wide, on && s.cardOn]}>
                      <Tap onPress={() => setSel(shown.id)} accessibilityRole="radio" accessibilityState={{ checked: !!on }} style={s.cardBody}>
                        <Radio on={!!on} />
                        <View style={{ flex: 1 }}>
                          <Txt v="h3" style={{ fontSize: 18 }}>{k.unlimited}</Txt>
                          <Txt v="small">{usageLabel(shown.usage, shown, k)[0] ?? ""}</Txt>
                        </View>
                        <View style={{ alignItems: "flex-end" }}>
                          <Txt v="h3" style={{ fontSize: 17 }}>{price(shown.price.amount, shown.price.currency)}</Txt>
                          <Txt v="caption">{fmt(k.perDay, { price: price(shown.price.amount / shown.validityDays, shown.price.currency) })}</Txt>
                        </View>
                      </Tap>
                      <View style={s.stepRow}>
                        <Stepper value={daysOf(shown.validityDays)} less={k.fewerDays} more={k.moreDays} canLess={idx > 0} canMore={idx < c.options.length - 1} onLess={() => move(-1)} onMore={() => move(1)} />
                      </View>
                      <Ribbon text={credits} />
                    </View>
                  );
                }
                const p = c.plan;
                const on = p.id === plan.id;
                return (
                  <View key={p.id} style={s.half}>
                    <Tap onPress={() => setSel(p.id)} accessibilityRole="radio" accessibilityState={{ checked: on }}
                      accessibilityLabel={`${fmt(t.common.gb, { n: p.dataGb! })}, ${daysOf(p.validityDays)}, ${price(p.price.amount, p.price.currency)}`}
                      style={[s.card, on && s.cardOn, { flex: 1 }]}>
                      <View style={[s.cardBody, { alignItems: "flex-start" }]}>
                        <Radio on={on} />
                        <View style={{ flex: 1 }}>
                          <Txt v="h3" style={{ fontSize: 18 }}>{fmt(t.common.gb, { n: p.dataGb! })}</Txt>
                          <Txt v="small">{daysOf(p.validityDays)}</Txt>
                          <Txt v="label" style={{ marginTop: 6, fontSize: 16 }}>{price(p.price.amount, p.price.currency)}</Txt>
                        </View>
                      </View>
                      <Ribbon text={credits} />
                    </Tap>
                    {p.featured && <View style={s.badge}><Txt v="caption" style={{ color: "#fff", fontFamily: F.semibold }}>{k.recommended}</Txt></View>}
                  </View>
                );
              })}
            </View>

            {usageLabel(plan.usage, plan, k).length > 0 && (
              <View style={s.box}>
                <Txt v="label">{k.includesTitle}</Txt>
                {usageLabel(plan.usage, plan, k).map((u) => <Line key={u} icon="check" text={u} />)}
              </View>
            )}
            <View style={[s.box, s.boxLine]}>
              <IconBubble name="rocket" tone="blue" size={36} />
              <View style={{ flex: 1, gap: 2 }}>
                <Txt v="label">{k.startsTitle}</Txt>
                <Txt v="small" style={{ color: C.ink2 }}>{multi ? k.startsBodyMulti : fmt(k.startsBody, { name })}</Txt>
              </View>
            </View>
            <View style={[s.box, s.boxLine, { backgroundColor: C.card, borderWidth: 1, borderColor: C.border }]}>
              <View style={{ flex: 1 }}>
                <Txt v="label">{k.qty}</Txt>
                <Txt v="caption">{k.qtyHint}</Txt>
              </View>
              <Stepper value={String(qty)} less={k.less} more={k.more} canLess={qty > 1} canMore={qty < MAX_QTY} onLess={() => setQty((q) => q - 1)} onMore={() => setQty((q) => q + 1)} />
            </View>
            <Tap onPress={() => Alert.alert(k.compatTitle, k.compatBody, [{ text: k.close }])} accessibilityRole="button" style={s.compat}>
              <Icon name="phone" size={18} /><Txt v="label">{k.compat}</Txt>
            </Tap>

            <View style={s.tabs} accessibilityRole="tablist">
              {[k.tabFeatures, k.tabDescription, k.tabTechnical].map((x, i) => (
                <Tap key={x} onPress={() => setTab(i)} accessibilityRole="tab" accessibilityState={{ selected: tab === i }} style={[s.tab, tab === i && s.tabOn]}>
                  <Txt v="label" style={{ color: tab === i ? C.ink : C.faint }}>{x}</Txt>
                </Tap>
              ))}
            </View>
            {tab === 0 && (
              <View style={{ gap: 4 }}>
                {[k.feat1, k.feat2, tech.length ? fmt(k.feat3, { tech: tech.join(" / ") }) : null, multi ? fmt(k.feat4, { n: plan.coverage.length }) : null, fmt(k.feat5, { pct: DEFAULT_RULES.cashbackPercent })]
                  .filter((x): x is string => !!x).map((x) => <Line key={x} icon="check" text={x} />)}
              </View>
            )}
            {tab === 1 && (
              <Txt v="small" style={{ color: C.ink2, lineHeight: 21 }}>
                {fmt(isCountry ? k.descCountry : k.descMulti, { name, price: price(group.plans.reduce((a, b) => (b.price.amount < a.price.amount ? b : a)).price.amount, plan.price.currency), count: group.plans.length })}
              </Txt>
            )}
            {tab === 2 && <Technical plan={plan} k={k} nameOf={nameOf} multi={multi} tech={tech} />}
          </>
        )}
      </ScrollView>

      {plan && (
        <View style={[s.footer, { paddingBottom: insets.bottom + 12 }]}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
            <Txt v="small">{k.totalLabel}{qty > 1 ? ` · ${qty} eSIMs` : ""}</Txt>
            <Txt v="h2" style={{ fontSize: 22 }}>{price(plan.price.amount * qty, plan.price.currency)}</Txt>
          </View>
          <Button title={k.checkout} onPress={() => router.push({ pathname: "/checkout", params: { dest, plan: plan.id, qty: String(qty) } })} />
          <View style={{ flexDirection: "row", justifyContent: "center", gap: 14, marginTop: 8 }}>
            {[k.trustPay, k.trustDelivery].map((x) => <View key={x} style={{ flexDirection: "row", alignItems: "center", gap: 4 }}><Icon name="check" size={13} color={C.blue} /><Txt v="caption">{x}</Txt></View>)}
          </View>
        </View>
      )}
    </View>
  );
}

function Technical({ plan, k, nameOf, multi, tech }: { plan: Plan; k: ReturnType<typeof useI18n>["t"]["picker"]; nameOf: (i: string) => string; multi: boolean; tech: string[] }) {
  const exit = dataExitLabel(plan.dataExit, nameOf, k.europe, k.or);
  const isos = multi ? [...new Set(plan.networks.map((n) => n.iso2))] : plan.coverage.slice(0, 1);
  const ops = isos.map((iso) => (multi ? `${nameOf(iso)}: ` : "") + plan.networks.filter((n) => n.iso2 === iso).map((n) => n.operator + (n.tech.length ? ` (${n.tech.join("/")})` : "")).join(", ")).join("\n");
  const rows: [string, string][] = [
    [k.techOperators, plan.networks.length ? ops : k.notListed],
    [k.techNetwork, tech.length ? tech.join(" / ") : k.notListed],
    ...(exit ? [[k.techDataExit, `${exit}\n${k.techDataExitHint}`] as [string, string]] : []),
    [k.techActivation, k.techActivationValue],
    [k.techType, k.techTypeValue],
    [k.techSku, plan.id.toUpperCase()],
  ];
  return <View>{rows.map(([a, b]) => <View key={a} style={s.techRow}><Txt v="label">{a}</Txt><Txt v="small" style={{ color: C.ink2 }}>{b}</Txt></View>)}</View>;
}

function Radio({ on }: { on: boolean }) {
  return <View style={[s.radio, on && { borderColor: C.blue }]}>{on && <View style={s.radioDot} />}</View>;
}
function Ribbon({ text }: { text: string }) {
  return <View style={s.ribbon}><Icon name="percent" size={13} color={C.blue} /><Txt v="caption" style={{ color: C.blueDark, fontFamily: F.medium, flex: 1, fontSize: 12, lineHeight: 15 }} numberOfLines={2}>{text}</Txt></View>;
}
function Line({ icon, text }: { icon: IconName; text: string }) {
  return <View style={{ flexDirection: "row", gap: 8, alignItems: "flex-start", paddingVertical: 3 }}><Icon name={icon} size={17} color={C.blue} /><Txt v="small" style={{ color: C.ink, flex: 1 }}>{text}</Txt></View>;
}
function Stepper({ value, less, more, canLess, canMore, onLess, onMore }: { value: string; less: string; more: string; canLess: boolean; canMore: boolean; onLess: () => void; onMore: () => void }) {
  return (
    <View style={s.stepper}>
      <Tap onPress={canLess ? onLess : undefined} disabled={!canLess} accessibilityRole="button" accessibilityLabel={less} style={[s.stepBtn, !canLess && { opacity: 0.35 }]}><Txt v="h3">−</Txt></Tap>
      <Txt v="label" accessibilityLiveRegion="polite" style={{ minWidth: 64, textAlign: "center" }}>{value}</Txt>
      <Tap onPress={canMore ? onMore : undefined} disabled={!canMore} accessibilityRole="button" accessibilityLabel={more} style={[s.stepBtn, !canMore && { opacity: 0.35 }]}><Txt v="h3">+</Txt></Tap>
    </View>
  );
}

const s = StyleSheet.create({
  head: { flexDirection: "row", alignItems: "center", paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 8 },
  round: { width: 48, height: 48, borderRadius: 24, backgroundColor: C.card, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.border },
  banner: { height: 156, borderRadius: R.lg, overflow: "hidden", backgroundColor: C.navy },
  bannerShade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 100 },
  bannerRow: { position: "absolute", left: 16, right: 16, bottom: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  dest: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: C.fill, borderRadius: R.lg, padding: 16 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: R.pill, backgroundColor: C.card, borderWidth: 1, borderColor: C.border },
  chipOn: { backgroundColor: C.blue, borderColor: C.blue },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 16, paddingTop: 8 },
  half: { width: "48.5%" },
  wide: { width: "100%" },
  card: { backgroundColor: C.card, borderRadius: R.lg, borderWidth: 1.5, borderColor: C.border, overflow: "hidden", ...shadow.card },
  cardOn: { borderColor: C.blue, borderWidth: 2 },
  cardBody: { flexDirection: "row", alignItems: "center", gap: 10, padding: 14 },
  badge: { position: "absolute", top: -10, left: 12, backgroundColor: C.blue, borderRadius: R.pill, paddingHorizontal: 9, paddingVertical: 2 },
  ribbon: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: C.blueSoft, paddingHorizontal: 12, paddingVertical: 6 },
  stepRow: { borderTopWidth: 1, borderColor: C.border, paddingHorizontal: 14, paddingVertical: 10, alignItems: "flex-start" },
  stepper: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: C.bg, borderRadius: R.pill, padding: 4 },
  stepBtn: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.card, alignItems: "center", justifyContent: "center", ...shadow.card },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.faint, alignItems: "center", justifyContent: "center", marginTop: 2 },
  radioDot: { width: 11, height: 11, borderRadius: 6, backgroundColor: C.blue },
  box: { backgroundColor: C.fill, borderRadius: R.lg, padding: 16, gap: 6 },
  boxLine: { flexDirection: "row", alignItems: "center", gap: 12 },
  compat: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, height: 50, borderRadius: R.lg, borderWidth: 1, borderColor: C.border, backgroundColor: C.card },
  tabs: { flexDirection: "row", gap: 18, borderBottomWidth: 1, borderColor: C.border, marginTop: 12 },
  tab: { paddingBottom: 10, borderBottomWidth: 2, borderColor: "transparent", marginBottom: -1 },
  tabOn: { borderColor: C.blue },
  techRow: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: C.border, gap: 3 },
  footer: { position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 12, backgroundColor: "rgba(244,247,252,0.97)", borderTopWidth: StyleSheet.hairlineWidth, borderColor: C.border },
});
