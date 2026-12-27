import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "https://eglogtewyuwkfxjcibjf.supabase.co";
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_lHHcBCoa7bccnroGvwCW5Q_xiQYb41W";

if (!supabaseUrl || !supabaseKey) {
  console.warn("NOBTI Supabase environment variables are missing. Add them to mobile/.env.");
}

export const supabase = createClient(
  supabaseUrl || "https://example.supabase.co",
  supabaseKey || "missing-public-key",
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false
    }
  }
);

export function usernameToEmail(value: string) {
  const username = value.trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(username)) {
    throw new Error("اسم المستخدم خاصو يكون من 3 حتى 24 حرف أو رقم، ويقدر يحتوي على . _ -");
  }
  return username + "@nobti.local";
}

export function getSupabaseConfigError() {
  return !supabaseUrl || !supabaseKey
    ? "خاص إعداد اتصال Supabase قبل استعمال التطبيق."
    : null;
}