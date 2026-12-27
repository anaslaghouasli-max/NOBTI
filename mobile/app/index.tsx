import { router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GREEN = "#102a22";
const LIME = "#d7ff70";

function RoleCard({
  eyebrow,
  title,
  description,
  icon,
  number,
  action,
  onPress,
  business = false
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  number: string;
  action: string;
  onPress: () => void;
  business?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title + ". " + description}
      onPress={onPress}
      style={({ pressed }) => [
        styles.roleCard,
        business ? styles.businessCard : styles.customerCard,
        pressed && styles.pressed
      ]}
    >
      {business ? (
        <>
          <View pointerEvents="none" style={[styles.cardOrb, styles.businessOrb]} />
          <View style={styles.cardTop}>
            <View style={styles.roleMeta}>
              <Text style={styles.businessEyebrow}>{eyebrow}</Text>
              <Text style={styles.businessNumber}>{number}</Text>
            </View>
            <View style={styles.businessIconBubble}><Text style={styles.businessIcon}>{icon}</Text></View>
          </View>
          <Text style={styles.businessTitle}>{title}</Text>
          <Text style={styles.businessDescription}>{description}</Text>
          <View style={styles.businessBottom}>
            <Text style={styles.businessHint}>لوحة التحكم الخاصة بك</Text>
            <View style={styles.businessAction}>
              <Text style={styles.businessActionText}>{action}</Text>
              <Text style={styles.businessArrow}>←</Text>
            </View>
          </View>
        </>
      ) : (
        <>
          <View style={styles.customerTop}>
            <View style={styles.customerIconBubble}><Text style={styles.customerIcon}>▦</Text></View>
            <View style={styles.customerHeading}>
              <Text style={styles.customerEyebrow}>{eyebrow}</Text>
              <Text style={styles.customerTitle}>{title}</Text>
            </View>
            <Text style={styles.customerNumber}>{number}</Text>
          </View>
          <Text style={styles.customerDescription}>{description}</Text>
          <View style={styles.customerBottom}>
            <View style={styles.customerAction}>
              <Text style={styles.customerActionText}>{action}</Text>
              <Text style={styles.customerArrow}>←</Text>
            </View>
            <Text style={styles.customerHint}>مجانا · بلا إنشاء حساب</Text>
          </View>
        </>
      )}
    </Pressable>
  );
}

export default function HomeScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.brandMark}><Text style={styles.brandN}>N</Text></View>
          <View>
            <Text style={styles.brand}>NOBTI</Text>
            <Text style={styles.tagline}>دورك منظم. وقتك محفوظ.</Text>
          </View>
          <View style={styles.livePill}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>تجربة سهلة</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <View style={styles.heroOrb} />
          <Text style={styles.heroKicker}>مرحبا بك فـ NOBTI</Text>
          <Text style={styles.heroTitle}>الانتظار،{"\n"}بطريقة أذكى.</Text>
          <Text style={styles.heroDescription}>
            خذ نوبتك من تليفونك، أو نظّم طابور المحل ديالك من فضاء واحد.
          </Text>
          <View style={styles.heroPills}>
            <Text style={styles.heroPill}>QR Code</Text>
            <Text style={styles.heroPill}>تتبع مباشر</Text>
            <Text style={styles.heroPill}>تسيير سهل</Text>
          </View>
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionEyebrow}>اختار طريقة الاستعمال</Text>
            <Text style={styles.sectionTitle}>شنو بغيتي تدير اليوم؟</Text>
          </View>
          <View style={styles.sectionCount}><Text style={styles.sectionCountText}>02</Text></View>
        </View>

        <RoleCard
          eyebrow="CUSTOMER SPACE"
          title="أنا زبون"
          description="خد رقم الانتظار ديالك من هاتفك، وتابع شحال باقي ليك حتى يجي دورك."
          icon="⌁"
          number="01"
          action="ناخد النوبة"
          onPress={() => router.push("/customer")}
        />
        <RoleCard
          eyebrow="BUSINESS SPACE"
          title="أنا صاحب محل"
          description="نظّم طابور الزبناء، سيّر النوبات وتابع الخدمة من لوحة تحكم واحدة."
          icon="▦"
          number="02"
          action="ندخل لفضاء المحل"
          business
          onPress={() => router.push("/business")}
        />

        <View style={styles.footer}>
          <View style={styles.footerLine} />
          <Text style={styles.footerBrand}>NOBTI</Text>
          <Text style={styles.footerCopy}>تنظيم أحسن. انتظار أقل.</Text>
          <Text style={styles.version}>نسخة تجريبية 0.1.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f2f4ed" },
  container: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 32, maxWidth: 560, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 23 },
  brandMark: { width: 47, height: 47, borderRadius: 16, backgroundColor: GREEN, alignItems: "center", justifyContent: "center", shadowColor: GREEN, shadowOpacity: 0.16, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  brandN: { color: LIME, fontSize: 26, fontWeight: "900" },
  brand: { color: GREEN, fontSize: 22, fontWeight: "900", letterSpacing: 1.5 },
  tagline: { color: "#758276", fontSize: 10, marginTop: 2 },
  livePill: { marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 7, backgroundColor: "#fffefa", borderWidth: 1, borderColor: "#e3e9df", borderRadius: 30, paddingHorizontal: 11, paddingVertical: 9 },
  liveDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: "#8fc85a" },
  liveText: { color: "#657466", fontSize: 9, fontWeight: "800" },
  hero: { backgroundColor: GREEN, borderRadius: 28, padding: 25, minHeight: 246, overflow: "hidden", marginBottom: 28 },
  heroGlow: { position: "absolute", width: 250, height: 250, borderRadius: 130, backgroundColor: "#d7ff7015", right: -105, top: -125 },
  heroOrb: { position: "absolute", width: 155, height: 155, borderRadius: 90, borderWidth: 1, borderColor: "#ffffff12", right: -58, bottom: -100 },
  heroKicker: { color: LIME, fontSize: 11, fontWeight: "800", marginBottom: 13 },
  heroTitle: { color: "#fffefa", fontSize: 38, lineHeight: 49, fontWeight: "900", textAlign: "left" },
  heroDescription: { color: "#c6d4ca", fontSize: 12, lineHeight: 22, marginTop: 11, maxWidth: 310, textAlign: "left" },
  heroPills: { flexDirection: "row", gap: 7, flexWrap: "wrap", marginTop: 17 },
  heroPill: { color: LIME, fontSize: 9, fontWeight: "700", borderColor: "#d7ff7040", borderWidth: 1, borderRadius: 30, paddingHorizontal: 10, paddingVertical: 6 },
  sectionHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 14, paddingHorizontal: 2 },
  sectionEyebrow: { color: "#819078", fontSize: 9, fontWeight: "800", marginBottom: 4, textAlign: "right" },
  sectionTitle: { color: GREEN, fontSize: 19, fontWeight: "900", textAlign: "right" },
  sectionCount: { width: 37, height: 37, borderRadius: 13, backgroundColor: "#e6eddf", alignItems: "center", justifyContent: "center" },
  sectionCountText: { color: GREEN, fontSize: 11, fontWeight: "900" },
  roleCard: { borderRadius: 25, padding: 21, marginBottom: 14, borderWidth: 1, overflow: "hidden" },
  customerTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  customerIconBubble: { width: 58, height: 58, borderRadius: 19, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  customerIcon: { color: LIME, fontSize: 30, fontWeight: "900" },
  customerHeading: { flex: 1, alignItems: "flex-end" },
  customerEyebrow: { color: "#718568", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  customerTitle: { color: GREEN, fontSize: 24, fontWeight: "900", marginTop: 4, textAlign: "right" },
  customerNumber: { color: "#91a786", fontSize: 11, fontWeight: "900", alignSelf: "flex-start" },
  customerDescription: { color: "#60745d", fontSize: 12, lineHeight: 22, textAlign: "right", marginTop: 15 },
  customerBottom: { marginTop: 18, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#d2e1c8", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  customerAction: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: GREEN, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 12 },
  customerActionText: { color: LIME, fontSize: 12, fontWeight: "900" },
  customerArrow: { color: LIME, fontSize: 17, fontWeight: "900" },
  customerHint: { color: "#73856c", fontSize: 9, fontWeight: "800" },
  businessBottom: { marginTop: 19, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#ffffff24", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },

  customerCard: { backgroundColor: "#e7f2d9", borderColor: "#cbdcbd", borderRadius: 28, padding: 20, marginBottom: 14, borderWidth: 1, overflow: "hidden" },
  businessCard: { backgroundColor: GREEN, borderColor: GREEN },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.94 },
  cardOrb: { position: "absolute", width: 150, height: 150, borderRadius: 80, backgroundColor: "#edf5e2", right: -78, bottom: -95 },
  businessOrb: { backgroundColor: "#ffffff0b" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 17 },
  roleMeta: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardEyebrow: { color: "#849181", fontSize: 9, fontWeight: "900", letterSpacing: 1.05 },
  businessEyebrow: { color: "#b8c9bb" },
  cardNumber: { color: "#aab5a5", fontSize: 10, fontWeight: "800" },
  businessNumber: { color: "#829b89" },
  iconBubble: { width: 47, height: 47, borderRadius: 16, backgroundColor: "#edf5e2", borderWidth: 1, borderColor: "#e2edda", alignItems: "center", justifyContent: "center" },
  businessIconBubble: { backgroundColor: "#d7ff70", borderColor: "#d7ff70" },
  icon: { color: GREEN, fontSize: 27, fontWeight: "800" },
  businessIcon: { color: GREEN },
  cardTitle: { color: GREEN, fontSize: 22, fontWeight: "900", textAlign: "right" },
  businessTitle: { color: "#fffefa" },
  cardDescription: { color: "#758176", fontSize: 12, lineHeight: 22, textAlign: "right", marginTop: 7 },
  businessDescription: { color: "#c4d4c8" },
  cardBottom: { marginTop: 19, paddingTop: 14, borderTopWidth: 1, borderTopColor: "#e9eee5", flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardAction: { flexDirection: "row", alignItems: "center", gap: 9, backgroundColor: GREEN, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10 },
  businessAction: { backgroundColor: LIME, flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 10 },
  cardActionText: { color: "#fffefa", fontSize: 11, fontWeight: "900" },
  businessActionText: { color: GREEN },
  arrow: { color: LIME, fontSize: 16, fontWeight: "900" },
  businessArrow: { color: GREEN },
  cardHint: { color: "#8a9689", fontSize: 9, fontWeight: "700" },
  businessHint: { color: "#9eb2a3", fontSize: 9, fontWeight: "700" },
  footer: { alignItems: "center", paddingTop: 18, marginTop: 8 },
  footerLine: { height: 1, width: "100%", backgroundColor: "#e1e8dc", marginBottom: 19 },
  footerBrand: { color: GREEN, fontSize: 13, fontWeight: "900", letterSpacing: 2 },
  footerCopy: { color: "#829080", fontSize: 10, marginTop: 4 },
  version: { color: "#a0a99f", fontSize: 9, marginTop: 11 }
});
