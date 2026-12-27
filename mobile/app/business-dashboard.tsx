import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import QRCode from "react-native-qrcode-svg";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../lib/supabase";

type Shop = { id:string; name:string; slug:string; business_type:string };
type QueueRow = { id:string; ticket_number:number; customer_name:string; status:string; created_at:string };
const GREEN="#102a22", LIME="#d7ff70";

export default function BusinessDashboard() {
  const [shop,setShop]=useState<Shop|null>(null);
  const [rows,setRows]=useState<QueueRow[]>([]);
  const [loading,setLoading]=useState(true);
  const [refreshing,setRefreshing]=useState(false);
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [shopName,setShopName]=useState("");
  const [businessType,setBusinessType]=useState("barbershop");
  const [userId,setUserId]=useState("");

  const load=useCallback(async()=>{
    setError("");
    const {data:{user},error:authError}=await supabase.auth.getUser();
    if(authError||!user){router.replace("/business");return;}
    setUserId(user.id);
    const {data:shopData,error:shopError}=await supabase.from("shops").select("id,name,slug,business_type").eq("owner_id",user.id).limit(1).maybeSingle();
    if(shopError){setError(shopError.message);return;}
    if(!shopData){setShop(null);setRows([]);return;}
    setShop(shopData as Shop);
    const {data:queueData,error:queueError}=await supabase.from("queue_entries").select("id,ticket_number,customer_name,status,created_at").eq("shop_id",shopData.id).order("ticket_number",{ascending:true});
    if(queueError){setError(queueError.message);return;}
    setRows((queueData||[]) as QueueRow[]);
  },[]);

  useEffect(()=>{load().finally(()=>setLoading(false));},[load]);
  useEffect(()=>{
    if(!shop)return;
    const channel=supabase.channel("nobti-mobile-queue-"+shop.id)
      .on("postgres_changes",{event:"*",schema:"public",table:"queue_entries",filter:"shop_id=eq."+shop.id},()=>{load();})
      .subscribe();
    return()=>{supabase.removeChannel(channel);};
  },[shop,load]);

  const refresh=async()=>{setRefreshing(true);await load();setRefreshing(false);};

  async function createShop(){
    const name=shopName.trim();
    if(!name){setError("دخل اسم المحل باش نكملو.");return;}
    setBusy(true);setError("");
    try{
      const slug=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Math.random().toString(36).slice(2,6);
      const {data,error:createError}=await supabase.from("shops").insert({owner_id:userId,name,slug,business_type:businessType}).select("id,name,slug,business_type").single();
      if(createError)throw createError;
      setShop(data as Shop);setRows([]);
    }catch(e){setError(e instanceof Error?e.message:"ما قدرناش ننشئو المحل.");}
    finally{setBusy(false);}
  }

  async function nextCustomer(){
    if(!shop||busy)return;
    setBusy(true);setError("");
    try{
      const current=rows.find(x=>x.status==="serving");
      if(current){const {error:e}=await supabase.from("queue_entries").update({status:"done"}).eq("id",current.id).eq("shop_id",shop.id);if(e)throw e;}
      const next=rows.find(x=>x.status==="waiting");
      if(next){
        const {error:e}=await supabase.from("queue_entries").update({status:"serving"}).eq("id",next.id).eq("shop_id",shop.id);
        if(e)throw e;
        const {error:notificationError}=await supabase.functions.invoke("notify-next-customer",{body:{queue_entry_id:next.id}});
        await load();
        if(notificationError)setError("تبدل الدور، ولكن تعذر إرسال الإشعار للزبون. تحقق من اتصال الإنترنت.");
        return;
      }
      await load();
    }catch(e){setError(e instanceof Error?e.message:"ما قدرناش نبدلو الدور.");}
    finally{setBusy(false);}
  }
  async function shareShop(){
    if(!shop)return;
    const appLink=`nobti://customer?shop=${encodeURIComponent(shop.slug)}`;
    const webLink=`https://nobti.anaslaghouasli.workers.dev/client.html?shop=${encodeURIComponent(shop.slug)}`;
    await Share.share({message:`خد نوبتك عند ${shop.name} عبر NOBTI.\nفتح التطبيق: ${appLink}\nأو فتح الرابط: ${webLink}\nرمز المحل: ${shop.slug}`});
  }
  async function logout(){await supabase.auth.signOut();router.replace("/");}

  if(loading)return <SafeAreaView style={styles.safe}><View style={styles.center}><ActivityIndicator color={GREEN}/><Text style={styles.loadingText}>كنوجدو فضاء المحل...</Text></View></SafeAreaView>;

  if(!shop)return(
    <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
        <View style={styles.header}><Text style={styles.brand}>NOBTI</Text><Pressable onPress={logout} style={styles.logout}><Text style={styles.logoutText}>خروج</Text></Pressable></View>
        <View style={styles.hero}><Text style={styles.heroKicker}>مرحبا بك فـ NOBTI</Text><Text style={styles.heroTitle}>وجد فضاء المحل ديالك</Text><Text style={styles.heroCopy}>دخل المعلومات الأساسية باش نوجدو ليك رابط خاص بالزبناء.</Text></View>
        <View style={styles.setupCard}>
          <Text style={styles.label}>اسم المحل</Text>
          <TextInput value={shopName} onChangeText={setShopName} placeholder="مثلاً: صالون حسن" placeholderTextColor="#9aa69a" style={styles.input}/>
          <Text style={styles.label}>نوع النشاط</Text>
          <View style={styles.types}>
            {[["barbershop","حلاقة"],["salon","تجميل"],["clinic","عيادة"],["pharmacy","صيدلية"],["other","نشاط آخر"]].map(([value,label])=><Pressable key={value} onPress={()=>setBusinessType(value)} style={[styles.typeChip,businessType===value&&styles.typeSelected]}><Text style={[styles.typeText,businessType===value&&styles.typeTextSelected]}>{label}</Text></Pressable>)}
          </View>
          {error?<Text style={styles.error}>{error}</Text>:null}
          <Pressable disabled={busy} onPress={createShop} style={styles.nextButton}>{busy?<ActivityIndicator color={GREEN}/>:<Text style={styles.nextText}>إنشاء فضاء المحل</Text>}</Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView></SafeAreaView>
  );

  const waiting=rows.filter(x=>x.status==="waiting"),serving=rows.find(x=>x.status==="serving"),done=rows.filter(x=>x.status==="done");
  return(
    <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={GREEN}/>}>
        <View style={styles.header}><View><Text style={styles.brand}>NOBTI</Text><Text style={styles.sub}>BUSINESS WORKSPACE</Text></View><Pressable onPress={logout} style={styles.logout}><Text style={styles.logoutText}>خروج</Text></Pressable></View>
        <View style={styles.hero}><Text style={styles.heroKicker}>مرحبا بك</Text><Text style={styles.heroTitle}>{shop.name}</Text><Text style={styles.heroCopy}>ها هي حالة النوبة ديالك دابا.</Text></View>
        <View style={styles.qrCard}><Text style={styles.qrTitle}>QR ديال المحل</Text><Text style={styles.qrCopy}>خلي الزبون يسكانّي هاد الرمز من تطبيق NOBTI باش ياخد النوبة.</Text><View style={styles.qrFrame}><QRCode value={`nobti://customer?shop=${encodeURIComponent(shop.slug)}`} size={184} color={GREEN} backgroundColor="#fffefa" quietZone={10}/></View><Text style={styles.slugText}>رمز المحل: {shop.slug}</Text><Pressable onPress={shareShop} style={styles.shareButton}><Text style={styles.shareButtonText}>شارك رابط النوبة ↗</Text></Pressable></View>
        <View style={styles.stats}><View style={styles.stat}><Text style={styles.statNumber}>{waiting.length}</Text><Text style={styles.statLabel}>فالانتظار</Text></View><View style={styles.stat}><Text style={styles.statNumber}>{serving?"#"+serving.ticket_number:"—"}</Text><Text style={styles.statLabel}>الدور الحالي</Text></View><View style={styles.stat}><Text style={styles.statNumber}>{done.length}</Text><Text style={styles.statLabel}>تكلفات الخدمة</Text></View></View>
        <Pressable disabled={busy} onPress={nextCustomer} style={({pressed})=>[styles.nextButton,pressed&&styles.pressed,busy&&styles.disabled]}>{busy?<ActivityIndicator color={GREEN}/>:<Text style={styles.nextText}>الزبون التالي ←</Text>}</Pressable>
        {error?<Text style={styles.error}>{error}</Text>:null}
        <View style={styles.listHeader}><Text style={styles.listTitle}>لائحة النوبة</Text><Text style={styles.listCount}>{rows.length} زبون</Text></View>
        {rows.length===0?<View style={styles.empty}><Text style={styles.emptyTitle}>مازال ما تسجل حتى زبون</Text><Text style={styles.emptyCopy}>ملي شي زبون ياخد النوبة ديالو غادي تبان هنا.</Text></View>:rows.map(row=><View key={row.id} style={styles.person}><View style={styles.ticket}><Text style={styles.ticketText}>#{row.ticket_number}</Text></View><View style={styles.personInfo}><Text style={styles.personName}>{row.customer_name}</Text><Text style={styles.personStatus}>{({waiting:"كيتسنى",serving:"عليه الدور",done:"سالى",cancelled:"ملغي"} as Record<string,string>)[row.status]||row.status}</Text></View><View style={[styles.statusDot,row.status==="serving"?styles.dotActive:row.status==="done"?styles.dotDone:styles.dotWaiting]}/></View>)}
        <Text style={styles.pullHint}>جر الشاشة لتحت باش تحدث المعلومات</Text>
      </ScrollView>
    </KeyboardAvoidingView></SafeAreaView>
  );
}
const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#f2f4ed"},container:{padding:20,paddingBottom:40,maxWidth:600,width:"100%",alignSelf:"center"},center:{flex:1,alignItems:"center",justifyContent:"center",gap:12},loadingText:{color:"#748176",fontSize:12},
 header:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:22},brand:{color:GREEN,fontSize:23,fontWeight:"900",letterSpacing:1.8},sub:{color:"#879487",fontSize:8,fontWeight:"900",letterSpacing:1.8,marginTop:2},logout:{backgroundColor:"#e7eee3",borderRadius:11,paddingHorizontal:14,paddingVertical:9},logoutText:{color:GREEN,fontSize:11,fontWeight:"800"},
 hero:{backgroundColor:GREEN,borderRadius:24,padding:23,marginBottom:15},heroKicker:{color:LIME,fontSize:10,fontWeight:"800",textAlign:"right"},heroTitle:{color:"#fffefa",fontSize:25,fontWeight:"900",textAlign:"right",marginTop:8},heroCopy:{color:"#c7d7ca",fontSize:11,textAlign:"right",marginTop:6},
 setupCard:{backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e1e9dc",borderRadius:21,padding:20},label:{color:"#34483a",fontSize:12,fontWeight:"800",textAlign:"right",marginTop:12,marginBottom:8},input:{height:52,borderRadius:13,borderWidth:1,borderColor:"#e0e8dc",backgroundColor:"#f9fbf6",paddingHorizontal:14,color:GREEN,textAlign:"right"},
 types:{flexDirection:"row",flexWrap:"wrap",gap:8,justifyContent:"flex-end"},typeChip:{paddingHorizontal:13,paddingVertical:10,borderRadius:20,backgroundColor:"#eef3e9",borderWidth:1,borderColor:"#e0e8dc"},typeSelected:{backgroundColor:GREEN,borderColor:GREEN},typeText:{color:GREEN,fontSize:11,fontWeight:"700"},typeTextSelected:{color:LIME},
 qrCard:{backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e1e9dc",borderRadius:21,padding:18,alignItems:"center",marginBottom:15},qrTitle:{color:GREEN,fontSize:16,fontWeight:"900",textAlign:"right",alignSelf:"stretch"},qrCopy:{color:"#78847b",fontSize:10,lineHeight:18,textAlign:"center",marginTop:6,marginBottom:14},qrFrame:{backgroundColor:"#f0f5e9",borderRadius:20,padding:13,borderWidth:1,borderColor:"#dce8d5"},slugText:{color:"#78847b",fontSize:10,fontWeight:"800",marginTop:12},shareButton:{backgroundColor:GREEN,borderRadius:12,paddingHorizontal:22,paddingVertical:12,marginTop:12},shareButtonText:{color:LIME,fontSize:11,fontWeight:"900"},
 stats:{flexDirection:"row",gap:9,marginBottom:15},stat:{flex:1,minHeight:94,backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e1e9dc",borderRadius:17,alignItems:"center",justifyContent:"center",padding:8},statNumber:{color:GREEN,fontSize:23,fontWeight:"900"},statLabel:{color:"#78847b",fontSize:10,marginTop:5},
 nextButton:{height:54,borderRadius:15,backgroundColor:LIME,alignItems:"center",justifyContent:"center",marginBottom:18},nextText:{color:GREEN,fontSize:13,fontWeight:"900"},pressed:{opacity:.85,transform:[{scale:.99}]},disabled:{opacity:.6},
 error:{color:"#a44a37",backgroundColor:"#fff0e9",padding:11,borderRadius:12,fontSize:11,textAlign:"right",marginVertical:12},
 listHeader:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},listTitle:{color:GREEN,fontSize:17,fontWeight:"900"},listCount:{color:"#859184",fontSize:10},
 person:{flexDirection:"row",alignItems:"center",gap:12,backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e2e9df",borderRadius:15,padding:13,marginBottom:9},ticket:{width:45,height:45,borderRadius:13,backgroundColor:"#eaf4dd",alignItems:"center",justifyContent:"center"},ticketText:{color:GREEN,fontSize:13,fontWeight:"900"},personInfo:{flex:1},personName:{color:GREEN,fontSize:13,fontWeight:"800",textAlign:"right"},personStatus:{color:"#839084",fontSize:10,textAlign:"right",marginTop:4},
 statusDot:{width:9,height:9,borderRadius:5},dotActive:{backgroundColor:"#d7a22e"},dotDone:{backgroundColor:"#72ad70"},dotWaiting:{backgroundColor:"#aab7a7"},empty:{backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e2e9df",borderRadius:17,padding:25,alignItems:"center"},emptyTitle:{color:GREEN,fontSize:14,fontWeight:"800"},emptyCopy:{color:"#829083",fontSize:10,textAlign:"center",marginTop:7},pullHint:{color:"#98a397",fontSize:9,textAlign:"center",marginTop:20}
});