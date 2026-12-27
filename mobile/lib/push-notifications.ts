import Constants from "expo-constants";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { supabase } from "./supabase";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

export async function registerQueuePushToken(publicToken: string, askPermission: boolean) {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "إشعارات NOBTI",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 150, 250],
      sound: "default"
    });
  }

  let permission = await Notifications.getPermissionsAsync();
  if (!permission.granted && askPermission) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!permission.granted) return { registered: false, reason: "permission_denied" };

  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) return { registered: false, reason: "expo_project_not_linked" };

  const expoToken = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  const { error } = await supabase.rpc("register_queue_push_token", {
    p_public_token: publicToken,
    p_expo_push_token: expoToken
  });
  if (error) throw error;
  return { registered: true };
}