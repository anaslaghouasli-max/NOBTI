import React, { useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { WebView } from "react-native-webview";
import { useFocusEffect } from "expo-router";

const HOME = "https://nobti.anaslaghouasli.workers.dev";
const HOST = "nobti.anaslaghouasli.workers.dev";

export default function HomeScreen() {
  const WebViewAny = WebView as any;
  const web = useRef<any>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      if (Platform.OS !== "android") return;
      const sub = BackHandler.addEventListener("hardwareBackPress", () => {
        if (canGoBack) { web.current?.goBack(); return true; }
        return false;
      });
      return () => sub.remove();
    }, [canGoBack])
  );

  const navigation = (request: { url: string }) => {
    const url = request.url;
    if (url.startsWith("https://") || url.startsWith("http://")) {
      try {
        const parsed = new URL(url);
        if (parsed.hostname === HOST || parsed.hostname.endsWith(".workers.dev")) return true;
      } catch {}
      Linking.openURL(url).catch(() => {});
      return false;
    }
    if (url.startsWith("tel:") || url.startsWith("mailto:") || url.startsWith("whatsapp:") || url.startsWith("https://wa.me/")) {
      Linking.openURL(url).catch(() => {});
      return false;
    }
    return false;
  };

  return (
    <View style={styles.root}>
      <WebViewAny
        ref={web}
        source={{ uri: HOME }}
        style={styles.web}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        setSupportMultipleWindows={false}
        startInLoadingState
        onLoadStart={() => { setLoading(true); setFailed(false); }}
        onLoadEnd={() => setLoading(false)}
        onError={() => { setLoading(false); setFailed(true); }}
        onHttpError={(event: any) => { if (event.nativeEvent.statusCode >= 500) setFailed(true); }}
        onNavigationStateChange={(state: any) => setCanGoBack(state.canGoBack)}
        onShouldStartLoadWithRequest={navigation}
        renderLoading={() => (
          <View style={styles.loader}><ActivityIndicator size="large" color="#d7ff70" /><Text style={styles.loadingText}>NOBTI</Text></View>
        )}
      />
      {loading && <View pointerEvents="none" style={styles.topLoader}><ActivityIndicator color="#d7ff70" /></View>}
      {failed && (
        <View style={styles.error}>
          <Text style={styles.logo}>N</Text>
          <Text style={styles.title}>Connexion interrompue</Text>
          <Text style={styles.message}>Vérifie ta connexion Internet puis réessaie.</Text>
          <Pressable style={styles.retry} onPress={() => { setFailed(false); web.current?.reload(); }}>
            <Text style={styles.retryText}>Réessayer</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#050a07" },
  web: { flex: 1, backgroundColor: "#050a07" },
  loader: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#050a07" },
  loadingText: { color: "#d7ff70", fontSize: 18, fontWeight: "800", marginTop: 12, letterSpacing: 2 },
  topLoader: { position: "absolute", top: 8, right: 12 },
  error: { ...StyleSheet.absoluteFill, backgroundColor: "#050a07", alignItems: "center", justifyContent: "center", padding: 28 },
  logo: { color: "#d7ff70", fontSize: 76, fontWeight: "900" },
  title: { color: "#fff", fontSize: 21, fontWeight: "800", marginTop: 18 },
  message: { color: "#aab4a6", fontSize: 14, textAlign: "center", marginTop: 10 },
  retry: { marginTop: 24, paddingHorizontal: 30, paddingVertical: 13, borderRadius: 14, backgroundColor: "#d7ff70" },
  retryText: { color: "#10180b", fontSize: 15, fontWeight: "800" }
});