import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" backgroundColor="#050a07" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "#050a07" } }} />
    </>
  );
}