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
  onPress,
  light = false
}: {
  eyebrow: string;
  title: string;
  description: string;
  icon: string;
  onPress: () => void;
  light?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.roleCard,
        light ? styles.businessCard : styles.customerCard,
        pressed && styles.pressed
      ]}
    >
      <View style={styles.cardTop}>
        <Text style={[styles.cardEyebrow, light && styles.businessEyebrow]}>{eyebrow}</Text>
        <View style={[styles.iconBubble, light && styles.businessIcon]}>
          <Text style={styles.icon}>{icon}</Text>
        </View>
      </View>
      <Text style={[styles.cardTitle, light && styles.businessTitle]}>{title}</Text>
      <Text style={[styles.cardDescription, light && styles.businessDescription]}>
        {description}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={[styles.cardAction, light && styles.businessAction]}>
          {light ? "فضاء المحل" : "بدا دابا"}
        </Text>
        <Text style={[styles.arrow, light && styles.businessAction]}>←</Text>
      </View>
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
          <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>بسيط وسريع</Text></View>
        </View>

        <View style={styles.hero}>
          <View style={styles.heroGlow} />
          <Text style={styles.heroKicker}>مرحبا بك فـ NOBTI</Text>
          <Text style={styles.heroTitle}>الانتظار،{ "\n" }بطريقة أذكى.</Text>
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
          <Text style={styles.sectionTitle}>كيفاش بغيتي تستعمل NOBTI؟</Text>
          <Text style={styles.sectionSubtitle}>اختار الفضاء المناسب ليك</Text>
        </View>

        <RoleCard
          eyebrow="CUSTOMER"
          title="أنا زبون"
          description="قلب على المحل، خد رقم الانتظار وتبع الدور ديالك بلا ما تبقى واقف فالصف."
          icon="⌁"
          onPress={() => router.push("/customer")}
        />
        <RoleCard
          eyebrow="BUSINESS"
          title="أنا صاحب محل"
          description="سير النوبات، نظم الزبناء وتابع الخدمة من لوحة واحدة."
          icon="▤"
          light
          onPress={() => router.push("/business")}
        />

        <View style={styles.footer}>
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
  container: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 30, maxWidth: 560, width: "100%", alignSelf: "center" },
  header: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 22 },
  brandMark: { width: 46, height: 46, borderRadius: 15, backgroundColor: GREEN, alignItems: "center", justifyContent: "center" },
  brandN: { color: LIME, fontSize: 25, fontWeight: "900" },
  brand: { color: GREEN, fontSize: 22, fontWeight: "900", letterSpacing: 1.4 },
  tagline: { color: "#758276", fontSize: 10, marginTop: 1 },
  livePill: { marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#fffefa", borderWidth: 1, borderColor: "#e3e9df", borderRadius: 30, paddingHorizontal: 10, paddingVertical: 8 },
  liveDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: "#9bd64c" },
  liveText: { color: "#657466", fontSize: 9, fontWeight: "700" },
  hero: { backgroundColor: GREEN, borderRadius: 27, padding: 25, minHeight: 250, overflow: "hidden", marginBottom: 27 },
  heroGlow: { position: "absolute", width: 240, height: 240, borderRadius: 120, backgroundColor: "#d7ff7012", right: -100, top: -110 },
  heroKicker: { color: LIME, fontSize: 11, fontWeight: "800", marginBottom: 14 },
  heroTitle: { color: "#fffefa", fontSize: 39, lineHeight: 49, fontWeight: "900", textAlign: "left" },
  heroDescription: { color: "#c6d4ca", fontSize: 12, lineHeight: 22, marginTop: 12, maxWidth: 310 },
  heroPills: { flexDirection: "row", gap: 7, flexWrap: "wrap", marginTop: 18 },
  heroPill: { color: LIME, fontSize: 9, fontWeight: "700", borderColor: "#d7ff7040", borderWidth: 1, borderRadius: 30, paddingHorizontal: 10, paddingVertical: 6 },
  sectionHeading: { marginBottom: 13 },
  sectionTitle: { color: GREEN, fontSize: 18, fontWeight: "900", textAlign: "right" },
  sectionSubtitle: { color: "#78847b", fontSize: 11, marginTop: 4, textAlign: "right" },
  roleCard: { borderRadius: 23, padding: 21, marginBottom: 13, borderWidth: 1 },
  customerCard: { backgroundColor: "#fffefa", borderColor: "#dfe8dc" },
  businessCard: { backgroundColor: "#e8f0e4", borderColor: "#d6e4d1" },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.92 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 17 },
  cardEyebrow: { color: "#829080", fontSize: 9, fontWeight: "900", letterSpacing: 1.5 },
  businessEyebrow: { color: "#6a805d" },
  iconBubble: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#edf5e2", alignItems: "center", justifyContent: "center" },
  businessIcon: { backgroundColor: GREEN },
  icon: { color: GREEN, fontSize: 24, fontWeight: "700" },
  cardTitle: { color: GREEN, fontSize: 21, fontWeight: "900", textAlign: "right" },
  businessTitle: { color: GREEN },
  cardDescription: { color: "#758176", fontSize: 11, lineHeight: 21, textAlign: "right", marginTop: 6 },
  businessDescription: { color: "#617363" },
  cardFooter: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 17, justifyContent: "flex-start" },
  cardAction: { color: GREEN, fontSize: 11, fontWeight: "900" },
  businessAction: { color: GREEN },
  arrow: { color: GREEN, fontSize: 17, fontWeight: "900" },
  footer: { alignItems: "center", paddingTop: 20, marginTop: 8, borderTopWidth: 1, borderTopColor: "#e1e8dc" },
  footerBrand: { color: GREEN, fontSize: 13, fontWeight: "900", letterSpacing: 2 },
  footerCopy: { color: "#829080", fontSize: 10, marginTop: 4 },
  version: { color: "#a0a99f", fontSize: 9, marginTop: 12 }
});