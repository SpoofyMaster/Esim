// "Choose your default currency": a bottom sheet with one row per currency ("€ - Euro") and a radio button.
import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Tap, Txt } from "@/components/ui";
import { useCurrency } from "@/lib/currency";
import { C, R } from "@/lib/theme";
import { useI18n, type Locale } from "@/i18n";

const NAMES: Record<string, Partial<Record<Locale, string>>> = {
  USD: { en: "US dollar", fr: "Dollar américain", es: "Dólar estadounidense", de: "US-Dollar", it: "Dollaro statunitense", pt: "Dólar americano", ar: "دولار أمريكي" },
  EUR: { en: "Euro", fr: "Euro", es: "Euro", de: "Euro", it: "Euro", pt: "Euro", ar: "يورو" },
  GBP: { en: "British pound", fr: "Livre sterling", es: "Libra esterlina", de: "Britisches Pfund", it: "Sterlina britannica", pt: "Libra esterlina", ar: "جنيه إسترليني" },
  CHF: { en: "Swiss franc", fr: "Franc suisse", es: "Franco suizo", de: "Schweizer Franken", it: "Franco svizzero", pt: "Franco suíço", ar: "فرنك سويسري" },
  CAD: { en: "Canadian dollar", fr: "Dollar canadien", es: "Dólar canadiense", de: "Kanadischer Dollar", it: "Dollaro canadese", pt: "Dólar canadense", ar: "دولار كندي" },
  AUD: { en: "Australian dollar", fr: "Dollar australien", es: "Dólar australiano", de: "Australischer Dollar", it: "Dollaro australiano", pt: "Dólar australiano", ar: "دولار أسترالي" },
  SEK: { en: "Swedish krona", fr: "Couronne suédoise", es: "Corona sueca", de: "Schwedische Krone", it: "Corona svedese", pt: "Coroa sueca", ar: "كرونة سويدية" },
  JPY: { en: "Japanese yen", fr: "Yen japonais", es: "Yen japonés", de: "Japanischer Yen", it: "Yen giapponese", pt: "Iene japonês", ar: "ين ياباني" },
  MXN: { en: "Mexican peso", fr: "Peso mexicain", es: "Peso mexicano", de: "Mexikanischer Peso", it: "Peso messicano", pt: "Peso mexicano", ar: "بيزو مكسيكي" },
};

/** "€ - Euro", in the app's language (falls back to the English name the shop sends). */
export function currencyLabel(code: string, symbol: string, fallback: string, l: Locale) {
  return `${symbol} - ${NAMES[code]?.[l] ?? fallback}`;
}

export function CurrencySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t, locale, rtl } = useI18n();
  const { code, list, setCurrency } = useCurrency();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View style={s.wrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityRole="button" accessibilityLabel={t.search.cancel} />
        <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]} accessibilityViewIsModal>
          <View style={s.grabber} />
          <Txt v="title" style={[s.title, { textAlign: rtl ? "right" : "left" }]}>{t.profile.currencyTitle}</Txt>
          <ScrollView style={s.card} bounces={false}>
            {list.map((c, i) => {
              const on = c.code === code;
              const label = currencyLabel(c.code, c.symbol, c.name, locale);
              return (
                <Tap key={c.code} onPress={() => { setCurrency(c.code); onClose(); }} accessibilityRole="radio" accessibilityState={{ checked: on }} accessibilityLabel={label}
                  style={[s.row, { flexDirection: rtl ? "row-reverse" : "row" }, on && s.rowOn, i > 0 && s.sep]}>
                  <Txt v="bodyMedium" style={s.label}>{label}</Txt>
                  <View style={[s.radio, on && s.radioOn]}>{on && <View style={s.dot} />}</View>
                </Tap>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(13,21,38,0.35)" },
  sheet: { backgroundColor: "#F2F3F5", borderTopLeftRadius: R.xl, borderTopRightRadius: R.xl, paddingHorizontal: 20, paddingTop: 10, maxHeight: "88%" },
  grabber: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: "#C9CDD4", marginBottom: 18 },
  title: { fontSize: 26, marginBottom: 18, color: C.ink },
  card: { backgroundColor: C.card, borderRadius: R.lg, flexGrow: 0 },
  row: { alignItems: "center", justifyContent: "space-between", paddingHorizontal: 22, minHeight: 64 },
  rowOn: { backgroundColor: "#E6E7EA" },
  sep: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#D6D9DE" },
  label: { fontSize: 18, color: C.ink, flex: 1 },
  radio: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: "#4A5263", alignItems: "center", justifyContent: "center" },
  radioOn: { borderColor: C.ink, borderWidth: 2.5 },
  dot: { width: 17, height: 17, borderRadius: 9, backgroundColor: C.ink },
});
