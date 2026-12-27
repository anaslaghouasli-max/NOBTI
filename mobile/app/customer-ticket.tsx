import AsyncStorage from "@react-native-async-storage/async-storage";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";
import { registerQueuePushToken } from "../lib/push-notifications";

const GREEN="#102a22",LIME="#d7ff70";
type Ticket={ticket_number:number;status:string;people_ahead:number;estimated_wait_minutes:number};
function rowOf(value:any):any{return Array.isArray(value)?(value[0]||{}):(value||{});}
function normalizePhone(value:string):string{
 const digits=value.replace(/\D/g,"");
 if(!digits)return "";
 if(!/^[67]\d{8}$/.test(digits))throw new Error("دخل 9 أرقام بعد +212، بحال 612888251.");
 return "+212"+digits;
}
export default function CustomerTicket(){
 const params=useLocalSearchParams<{shop?:string}>();
 const slug=typeof params.shop==="string"?params.shop:"";
 const storageKey="nobti_ticket_"+slug;
 const [name,setName]=useState("");
 const [phone,setPhone]=useState("");
 const [whatsapp,setWhatsapp]=useState(false);
 const [token,setToken]=useState("");
 const [ticket,setTicket]=useState<Ticket|null>(null);
 const [busy,setBusy]=useState(false);
 const [loadingSaved,setLoadingSaved]=useState(true);
 const [message,setMessage]=useState("");

 const refresh=useCallback(async(currentToken:string)=>{
  if(!currentToken)return;
  const {data,error}=await supabase.rpc("get_ticket_position",{p_token:currentToken});
  if(error){setMessage("تعذر تحديث النوبة دابا. حاول من بعد.");return;}
  const row=rowOf(data);
  if(row.ticket_number!==undefined)setTicket({ticket_number:Number(row.ticket_number),status:String(row.status||"waiting"),people_ahead:Number(row.people_ahead||0),estimated_wait_minutes:Number(row.estimated_wait_minutes||0)});
 },[]);

 useEffect(()=>{
  let alive=true;
  AsyncStorage.getItem(storageKey).then(async saved=>{
   if(saved&&alive){setToken(saved);await refresh(saved);}
  }).catch(()=>{}).finally(()=>{if(alive)setLoadingSaved(false);});
  return()=>{alive=false;};
 },[storageKey,refresh]);

 useEffect(()=>{
  if(!token)return;
  registerQueuePushToken(token, false).catch(error=>console.warn("NOBTI push token refresh failed", error));
  refresh(token);
  const timer=setInterval(()=>refresh(token),10000);
  return()=>clearInterval(timer);
 },[token,refresh]);

 async function join(){
  if(!slug){setMessage("رابط المحل غير صالح.");return;}
  if(name.trim().length<2||name.trim().length>35){setMessage("الاسم خاصو يكون بين جوج و35 حرف.");return;}
  setBusy(true);setMessage("");
  try{
   const normalized=normalizePhone(phone);
   const {data,error}=await supabase.rpc("create_ticket",{p_slug:slug,p_customer_name:name.trim(),p_phone:normalized||null});
   if(error)throw error;
   const row=rowOf(data);
   const newToken=row.ticket_token||row.public_token||row.token;
   if(!newToken)throw new Error("تسجلات النوبة ولكن ما رجعش رمز التتبع.");
   await AsyncStorage.setItem(storageKey,String(newToken));
   setToken(String(newToken));
   if(normalized&&whatsapp){
    const {error:consentError}=await supabase.rpc("set_ticket_whatsapp_optin",{p_token:newToken,p_opt_in:true});
    if(consentError)setMessage("النوبة تسجلات، ولكن تعذر حفظ اختيار WhatsApp.");
   }
   await refresh(String(newToken));
   try { await registerQueuePushToken(String(newToken), true); } catch (pushError) { console.warn("NOBTI push registration failed", pushError); }
  }catch(e){setMessage(e instanceof Error?e.message:"وقع خطأ، عاود المحاولة.");}
  finally{setBusy(false);}
 }

 async function newTicket(){
  await AsyncStorage.removeItem(storageKey);setToken("");setTicket(null);setName("");setPhone("");setWhatsapp(false);setMessage("");
 }

 const statusText=ticket?.status==="serving"?"جا دورك، مرحبا بيك!":ticket?.status==="done"?"تكلفات الخدمة ديالك. شكراً!":ticket?.status==="cancelled"?"النوبة تلغات.":"كتسنى دورك";
 if(loadingSaved)return <SafeAreaView style={styles.safe}><View style={styles.center}><ActivityIndicator color={GREEN}/><Text style={styles.muted}>كنقلبو على النوبة ديالك...</Text></View></SafeAreaView>;

 return <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}>
  <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
   <View style={styles.header}><Pressable onPress={()=>router.back()}><Text style={styles.back}>رجوع ←</Text></Pressable><Text style={styles.brand}>NOBTI</Text><View style={{width:44}}/></View>
   <View style={styles.hero}><Text style={styles.kicker}>CUSTOMER SPACE</Text><Text style={styles.heroTitle}>نوبتك عندنا</Text><Text style={styles.heroCopy}>المحل: {slug.replace(/[-_]/g," ")}</Text></View>
   {!token?<View style={styles.card}>
    <Text style={styles.heading}>خد رقم الانتظار ديالك</Text><Text style={styles.description}>دخل الاسم ديالك، ورقم الهاتف اختياري، وغادي نسجلو النوبة ديالك.</Text>
    <Text style={styles.label}>الاسم</Text><TextInput value={name} onChangeText={setName} maxLength={35} placeholder="الاسم ديالك" placeholderTextColor="#9aa69a" style={styles.input}/>
    <Text style={styles.label}>رقم الهاتف (اختياري)</Text><View style={styles.phoneRow}><Text style={styles.prefix}>+212</Text><TextInput value={phone} onChangeText={v=>setPhone(v.replace(/\D/g,"").slice(0,9))} keyboardType="phone-pad" maxLength={9} placeholder="612345678" placeholderTextColor="#9aa69a" style={[styles.input,{flex:1,textAlign:"left"}]}/></View>
    <View style={styles.consentRow}><Switch value={whatsapp} onValueChange={setWhatsapp} trackColor={{false:"#dce5d8",true:"#9fc66d"}} thumbColor={whatsapp?GREEN:"#fff"}/><Text style={styles.consent}>نوافق يتواصل معايا المحل عبر WhatsApp بخصوص النوبة ديالي.</Text></View>
    {message?<Text style={styles.error}>{message}</Text>:null}
    <Pressable disabled={busy} onPress={join} style={({pressed})=>[styles.primary,pressed&&styles.pressed,busy&&styles.disabled]}>{busy?<ActivityIndicator color={GREEN}/>:<Text style={styles.primaryText}>خذ نوبتي</Text>}</Pressable>
   </View>:<View style={styles.card}>
    <Text style={styles.heading}>النوبة ديالك تسجلات</Text>
    <View style={styles.ticketBox}><Text style={styles.ticketLabel}>رقم الانتظار</Text><Text style={styles.ticketNumber}>#{ticket?.ticket_number??"—"}</Text></View>
    <Text style={styles.status}>{ticket?statusText:"كنجيبو الحالة..."}</Text>
    {ticket?.status==="waiting"?<>
      <View style={styles.metrics}><View style={styles.metric}><Text style={styles.metricNumber}>{ticket.people_ahead}</Text><Text style={styles.metricLabel}>باقي قبلك</Text></View><View style={styles.metric}><Text style={styles.metricNumber}>{ticket.estimated_wait_minutes} د</Text><Text style={styles.metricLabel}>انتظار تقريبي</Text></View></View>
    </>:null}
    <Text style={styles.live}>كنحدّثو الحالة تلقائياً كل 10 ثواني.</Text>
    {message?<Text style={styles.error}>{message}</Text>:null}
    <Pressable onPress={()=>refresh(token)} style={styles.secondary}><Text style={styles.secondaryText}>تحديث الحالة</Text></Pressable>
    <Pressable onPress={newTicket} style={styles.newTicket}><Text style={styles.newTicketText}>حيد هاد النوبة من هاد الجهاز</Text></Pressable>
   </View>}
   <Text style={styles.foot}>خليك مرتاح، تقدر تتبع دورك من تليفونك.</Text>
  </ScrollView>
 </KeyboardAvoidingView></SafeAreaView>;
}
const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#f2f4ed"},container:{padding:19,paddingBottom:35,maxWidth:560,width:"100%",alignSelf:"center"},center:{flex:1,alignItems:"center",justifyContent:"center",gap:12},muted:{color:"#7c897d",fontSize:11},
 header:{height:45,flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:15},back:{color:"#58704f",fontSize:12,fontWeight:"800"},brand:{color:GREEN,fontSize:17,fontWeight:"900",letterSpacing:1.5},
 hero:{backgroundColor:GREEN,borderRadius:22,padding:21,marginBottom:14},kicker:{color:LIME,fontSize:9,fontWeight:"900",letterSpacing:1.8,textAlign:"right"},heroTitle:{color:"#fffefa",fontSize:25,fontWeight:"900",textAlign:"right",marginTop:8},heroCopy:{color:"#d0dfd2",fontSize:11,textAlign:"right",marginTop:5},
 card:{backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e1e9dc",borderRadius:22,padding:19},heading:{color:GREEN,fontSize:18,fontWeight:"900",textAlign:"right"},description:{color:"#78847b",fontSize:11,lineHeight:20,textAlign:"right",marginTop:6,marginBottom:12},label:{color:"#34483a",fontSize:11,fontWeight:"800",textAlign:"right",marginTop:12,marginBottom:7},input:{height:49,borderWidth:1,borderColor:"#e0e8dc",backgroundColor:"#f9fbf6",borderRadius:12,paddingHorizontal:13,color:GREEN,textAlign:"right"},
 phoneRow:{flexDirection:"row",gap:7,alignItems:"center"},prefix:{height:49,textAlignVertical:"center",paddingHorizontal:12,backgroundColor:"#edf3e9",borderRadius:12,color:GREEN,fontWeight:"900",overflow:"hidden"},
 consentRow:{flexDirection:"row-reverse",alignItems:"center",gap:9,marginTop:14},consent:{flex:1,color:"#667568",fontSize:10,lineHeight:17,textAlign:"right"},
 primary:{height:52,backgroundColor:LIME,borderRadius:14,alignItems:"center",justifyContent:"center",marginTop:18},primaryText:{color:GREEN,fontSize:13,fontWeight:"900"},pressed:{opacity:.85,transform:[{scale:.99}]},disabled:{opacity:.6},
 error:{color:"#a44a37",backgroundColor:"#fff0e9",padding:10,borderRadius:10,fontSize:10,lineHeight:17,textAlign:"right",marginTop:12},
 ticketBox:{backgroundColor:GREEN,borderRadius:18,padding:22,alignItems:"center",marginTop:17},ticketLabel:{color:"#c8d9c9",fontSize:10},ticketNumber:{color:LIME,fontSize:48,fontWeight:"900",marginTop:4},status:{color:GREEN,fontSize:16,fontWeight:"900",textAlign:"center",marginTop:19},
 metrics:{flexDirection:"row",gap:10,marginTop:17},metric:{flex:1,backgroundColor:"#f0f5e9",borderRadius:14,padding:14,alignItems:"center"},metricNumber:{color:GREEN,fontSize:20,fontWeight:"900"},metricLabel:{color:"#778477",fontSize:10,marginTop:4},
 live:{color:"#899489",fontSize:9,textAlign:"center",marginTop:16},secondary:{height:45,backgroundColor:"#e9f0e4",borderRadius:12,alignItems:"center",justifyContent:"center",marginTop:15},secondaryText:{color:GREEN,fontSize:11,fontWeight:"900"},newTicket:{padding:13,alignItems:"center"},newTicketText:{color:"#8a9589",fontSize:10},
 foot:{color:"#899489",fontSize:10,textAlign:"center",marginTop:18}
});
