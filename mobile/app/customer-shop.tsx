import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";

const CUSTOMER_URL="https://nobti.anaslaghouasli.workers.dev/client.html";
export default function CustomerShop(){
 const params=useLocalSearchParams<{shop?:string}>();
 const slug=useMemo(()=>typeof params.shop==="string"?params.shop:"",[params.shop]);
 const uri=useMemo(()=>CUSTOMER_URL+"?shop="+encodeURIComponent(slug),[slug]);
 return <SafeAreaView style={styles.safe}>
  <View style={styles.header}><Pressable onPress={()=>router.back()}><Text style={styles.back}>رجوع ←</Text></Pressable><Text style={styles.brand}>NOBTI</Text><View style={{width:44}}/></View>
  {slug?<WebView source={{uri}} style={styles.web} startInLoadingState javaScriptEnabled domStorageEnabled sharedCookiesEnabled originWhitelist={["https://*"]}/>:<View style={styles.error}><Text style={styles.errorText}>رابط المحل غير صالح.</Text></View>}
 </SafeAreaView>;
}
const styles=StyleSheet.create({safe:{flex:1,backgroundColor:"#f2f4ed"},header:{height:52,paddingHorizontal:16,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},back:{color:"#58704f",fontSize:12,fontWeight:"800"},brand:{color:"#102a22",fontSize:16,fontWeight:"900",letterSpacing:1.5},web:{flex:1,backgroundColor:"#f2f4ed"},error:{flex:1,alignItems:"center",justifyContent:"center"},errorText:{color:"#102a22",fontWeight:"800"}});
