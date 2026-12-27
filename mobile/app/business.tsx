import { router } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getSupabaseConfigError, supabase, usernameToEmail } from "../lib/supabase";

const GREEN = "#102a22";
const LIME = "#d7ff70";

export default function BusinessEntry() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit() {
    setMessage("");
    const configError = getSupabaseConfigError();
    if (configError) { setMessage(configError); return; }
    if (password.length < 8) { setMessage("كلمة السر خاصها تكون 8 أحرف على الأقل."); return; }
    if (mode === "signup" && password !== confirm) { setMessage("كلمتا السر ما متطابقينش."); return; }
    setBusy(true);
    try {
      const email = usernameToEmail(username);
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/business-dashboard");
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { username: username.trim().toLowerCase() } } });
        if (error) throw error;
        if (!data.session) {
          setMessage("الحساب تسجل، ولكن خاص إعداد تأكيد البريد فـ Supabase يتراجع، حيث NOBTI كتستعمل اسم المستخدم بدل البريد.");
        } else router.replace("/business-dashboard");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "وقع مشكل، عاود المحاولة.");
    } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
          <Pressable onPress={()=>router.back()} style={styles.back}><Text style={styles.backText}>رجوع ←</Text></Pressable>
          <View style={styles.brandRow}><View style={styles.brandMark}><Text style={styles.brandN}>N</Text></View><View><Text style={styles.brand}>NOBTI</Text><Text style={styles.brandSub}>BUSINESS SPACE</Text></View></View>
          <View style={styles.intro}><Text style={styles.kicker}>فضاء أصحاب المحلات</Text><Text style={styles.title}>{mode==="login"?"مرحبا بعودتك":"فتح حساب جديد"}</Text><Text style={styles.copy}>دخل لحسابك باش تسير النوبات ديال المحل ديالك من تليفونك.</Text></View>
          <View style={styles.form}>
            <Text style={styles.label}>اسم المستخدم</Text>
            <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} maxLength={24} placeholder="مثلاً: hassan123" placeholderTextColor="#9aa69a" style={styles.input} textAlign="left"/>
            <Text style={styles.label}>كلمة السر</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="8 أحرف على الأقل" placeholderTextColor="#9aa69a" style={styles.input} textAlign="left"/>
            {mode==="signup"&&<><Text style={styles.label}>تأكيد كلمة السر</Text><TextInput value={confirm} onChangeText={setConfirm} secureTextEntry placeholder="عاود كتب كلمة السر" placeholderTextColor="#9aa69a" style={styles.input} textAlign="left"/></>}
            {message?<View style={styles.messageBox}><Text style={styles.message}>{message}</Text></View>:null}
            <Pressable disabled={busy} onPress={submit} style={({pressed})=>[styles.primary,pressed&&styles.pressed,busy&&styles.disabled]}>{busy?<ActivityIndicator color={GREEN}/>:<Text style={styles.primaryText}>{mode==="login"?"دخول للحساب":"إنشاء الحساب"}</Text>}</Pressable>
            <Pressable disabled={busy} onPress={()=>{setMode(mode==="login"?"signup":"login");setMessage("");}} style={styles.switch}><Text style={styles.switchText}>{mode==="login"?"ما عندكش حساب؟ إنشاء حساب جديد":"عندك حساب من قبل؟ تسجيل الدخول"}</Text></Pressable>
          </View>
          <Text style={styles.foot}>حسابات NOBTI الحالية باقية صالحة بنفس اسم المستخدم وكلمة السر.</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#f2f4ed"},scroll:{padding:22,paddingBottom:40,maxWidth:560,width:"100%",alignSelf:"center",flexGrow:1},
 back:{alignSelf:"flex-start",paddingVertical:8,marginBottom:20},backText:{color:"#58704f",fontSize:12,fontWeight:"800"},
 brandRow:{flexDirection:"row",alignItems:"center",gap:11},brandMark:{width:48,height:48,borderRadius:15,backgroundColor:GREEN,alignItems:"center",justifyContent:"center"},
 brandN:{color:LIME,fontSize:26,fontWeight:"900"},brand:{color:GREEN,fontSize:23,fontWeight:"900",letterSpacing:1.6},brandSub:{color:"#879487",fontSize:8,fontWeight:"900",letterSpacing:2,marginTop:2},
 intro:{marginTop:48,marginBottom:25},kicker:{color:"#71905e",fontSize:11,fontWeight:"800",textAlign:"right"},title:{color:GREEN,fontSize:29,fontWeight:"900",textAlign:"right",marginTop:9},copy:{color:"#778278",fontSize:12,lineHeight:23,textAlign:"right",marginTop:8},
 form:{backgroundColor:"#fffefa",borderRadius:24,borderWidth:1,borderColor:"#e1e9dc",padding:20},label:{color:"#34483a",fontSize:12,fontWeight:"800",textAlign:"right",marginTop:12,marginBottom:8},
 input:{height:52,borderRadius:13,borderWidth:1,borderColor:"#e0e8dc",backgroundColor:"#f9fbf6",paddingHorizontal:14,color:GREEN,fontSize:14},
 messageBox:{backgroundColor:"#fff3e5",borderRadius:12,padding:12,marginTop:14},message:{color:"#805326",fontSize:11,lineHeight:19,textAlign:"right"},
 primary:{height:53,backgroundColor:LIME,borderRadius:14,alignItems:"center",justifyContent:"center",marginTop:21},primaryText:{color:GREEN,fontSize:13,fontWeight:"900"},
 pressed:{opacity:.85,transform:[{scale:.99}]},disabled:{opacity:.6},switch:{paddingVertical:17,alignItems:"center"},switchText:{color:"#58734d",fontSize:11,fontWeight:"800"},
 foot:{color:"#899489",fontSize:10,lineHeight:18,textAlign:"center",marginTop:22}
});