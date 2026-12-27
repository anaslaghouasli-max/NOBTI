import { CameraView, useCameraPermissions } from "expo-camera";
import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GREEN="#102a22",LIME="#d7ff70";
function getShopSlug(raw:string):string|null{
  const value=raw.trim();
  if(!value)return null;
  try{
    const url=new URL(value);
    const slug=url.searchParams.get("shop");
    if(slug&&/^[a-z0-9-]{2,80}$/i.test(slug))return slug;
    const match=url.pathname.match(/\/shop\/([a-z0-9-]+)/i);
    if(match)return match[1];
  }catch{}
  return /^[a-z0-9-]{2,80}$/i.test(value)?value:null;
}
export default function CustomerEntry(){
 const [permission,requestPermission]=useCameraPermissions();
 const [scanning,setScanning]=useState(false);
 const [manual,setManual]=useState("");
 const [error,setError]=useState("");
 const [handled,setHandled]=useState(false);
 function openShop(value:string){
  const slug=getShopSlug(value);
  if(!slug){setError("هاد QR ما فيهش رابط محل NOBTI صالح. تقدر تدخل رمز المحل يدوياً.");return;}
  setError("");setScanning(false);router.push({pathname:"/customer-ticket",params:{shop:slug}});
 }
 if(scanning){
  return <SafeAreaView style={styles.safe}><View style={styles.scanHeader}><Pressable onPress={()=>{setScanning(false);setHandled(false);}}><Text style={styles.back}>رجوع ←</Text></Pressable><Text style={styles.scanTitle}>سكانّي QR Code</Text></View>
   {!permission?.granted?<View style={styles.permission}><Text style={styles.permissionTitle}>خاصنا إذن الكاميرا</Text><Text style={styles.copy}>NOBTI غادي تستعمل الكاميرا غير باش تقرا QR Code ديال المحل.</Text><Pressable style={styles.primary} onPress={requestPermission}><Text style={styles.primaryText}>السماح بالكاميرا</Text></Pressable></View>:
   <View style={styles.cameraWrap}><CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{barcodeTypes:["qr"]}} onBarcodeScanned={handled?undefined:({data})=>{setHandled(true);openShop(data);}}/><View pointerEvents="none" style={styles.scanOverlay}><View style={styles.scanFrame}/><Text style={styles.scanHint}>وجه الكاميرا نحو QR ديال المحل</Text></View>{error?<View style={styles.scanErrorBox}><Text style={styles.scanErrorText}>{error}</Text><Pressable onPress={()=>{setError("");setHandled(false);}} style={styles.retryButton}><Text style={styles.retryText}>عاود المحاولة</Text></Pressable></View>:null}</View>}
  </SafeAreaView>;
 }
 return <SafeAreaView style={styles.safe}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==="ios"?"padding":"height"}><ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
  <Pressable onPress={()=>router.back()} style={styles.backWrap}><Text style={styles.back}>رجوع ←</Text></Pressable>
  <View style={styles.brandMark}><Text style={styles.brandN}>N</Text></View><Text style={styles.brand}>NOBTI</Text><Text style={styles.kicker}>CUSTOMER SPACE</Text>
  <Text style={styles.title}>خد نوبتك بلا انتظار واقف</Text><Text style={styles.copy}>سكانّي QR Code ديال المحل باش تاخد رقمك وتتبع الدور ديالك من تليفونك.</Text>
  <Pressable style={styles.scanButton} onPress={()=>{setScanning(true);setHandled(false);setError("");}}><Text style={styles.scanIcon}>▦</Text><Text style={styles.scanButtonText}>سكانّي QR Code</Text><Text style={styles.scanSub}>أسرع طريقة للدخول للطابور</Text></Pressable>
  <View style={styles.manualCard}><Text style={styles.manualTitle}>عندك رابط أو رمز المحل؟</Text><TextInput value={manual} onChangeText={setManual} placeholder="دخل رابط المحل أو الرمز" placeholderTextColor="#9aa69a" autoCapitalize="none" style={styles.input}/>
   {error?<Text style={styles.error}>{error}</Text>:null}
   <Pressable style={styles.manualButton} onPress={()=>openShop(manual)}><Text style={styles.manualButtonText}>متابعة</Text></Pressable>
  </View>
  <Text style={styles.foot}>ما محتاجش تنشئ حساب باش تاخد نوبتك.</Text>
 </ScrollView></KeyboardAvoidingView></SafeAreaView>;
}
const styles=StyleSheet.create({
 safe:{flex:1,backgroundColor:"#f2f4ed"},container:{flexGrow:1,padding:23,paddingBottom:35,maxWidth:560,width:"100%",alignSelf:"center"},
 backWrap:{alignSelf:"flex-start",marginBottom:20},back:{color:"#58704f",fontSize:12,fontWeight:"800"},
 brandMark:{width:48,height:48,borderRadius:15,backgroundColor:GREEN,alignItems:"center",justifyContent:"center",marginTop:15},brandN:{color:LIME,fontSize:26,fontWeight:"900"},brand:{color:GREEN,fontSize:24,fontWeight:"900",letterSpacing:1.8,marginTop:8},
 kicker:{color:"#82927e",fontSize:9,fontWeight:"900",letterSpacing:2,marginTop:25},title:{color:GREEN,fontSize:27,fontWeight:"900",textAlign:"right",marginTop:9},copy:{color:"#78847b",fontSize:12,lineHeight:23,textAlign:"right",marginTop:9,marginBottom:25},
 scanButton:{backgroundColor:GREEN,borderRadius:22,padding:23,alignItems:"center",marginBottom:15},scanIcon:{color:LIME,fontSize:38,fontWeight:"900"},scanButtonText:{color:"#fffefa",fontSize:17,fontWeight:"900",marginTop:9},scanSub:{color:"#c5d5c8",fontSize:10,marginTop:5},
 manualCard:{backgroundColor:"#fffefa",borderWidth:1,borderColor:"#e0e8dc",borderRadius:20,padding:18},manualTitle:{color:GREEN,fontSize:13,fontWeight:"900",textAlign:"right",marginBottom:12},input:{height:49,borderWidth:1,borderColor:"#e0e8dc",backgroundColor:"#f9fbf6",borderRadius:12,paddingHorizontal:13,color:GREEN,textAlign:"left"},manualButton:{height:47,backgroundColor:LIME,borderRadius:12,alignItems:"center",justifyContent:"center",marginTop:11},manualButtonText:{color:GREEN,fontWeight:"900",fontSize:12},error:{color:"#a44a37",fontSize:10,textAlign:"right",marginTop:8},foot:{color:"#8b9689",fontSize:10,textAlign:"center",marginTop:22},
 scanHeader:{padding:20,flexDirection:"row",justifyContent:"space-between",alignItems:"center"},scanTitle:{color:GREEN,fontSize:17,fontWeight:"900"},cameraWrap:{flex:1,margin:15,borderRadius:24,overflow:"hidden",backgroundColor:"#111"},scanOverlay:{...StyleSheet.absoluteFill,alignItems:"center",justifyContent:"center"},scanFrame:{width:245,height:245,borderWidth:3,borderColor:LIME,borderRadius:26,backgroundColor:"transparent"},scanHint:{color:"white",fontSize:12,fontWeight:"800",marginTop:25,backgroundColor:"#102a22cc",padding:12,borderRadius:12},scanErrorBox:{position:"absolute",bottom:24,left:18,right:18,backgroundColor:"#fffefa",padding:14,borderRadius:14,alignItems:"center",gap:8},scanErrorText:{color:"#a44a37",fontSize:11,textAlign:"center"},retryButton:{backgroundColor:LIME,paddingHorizontal:18,paddingVertical:9,borderRadius:10},retryText:{color:GREEN,fontSize:11,fontWeight:"900"},permission:{flex:1,alignItems:"center",justifyContent:"center",padding:25},permissionTitle:{color:GREEN,fontSize:20,fontWeight:"900"},primary:{backgroundColor:LIME,paddingHorizontal:30,paddingVertical:15,borderRadius:13,marginTop:20},primaryText:{color:GREEN,fontWeight:"900"},}
);