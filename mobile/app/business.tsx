import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function BusinessEntry() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrap}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>رجوع ←</Text></Pressable>
        <Text style={styles.brand}>NOBTI</Text>
        <Text style={styles.kicker}>BUSINESS SPACE</Text>
        <Text style={styles.title}>فضاء المحل ديالك</Text>
        <Text style={styles.copy}>دخل لحسابك باش تسير النوبات ديال المحل، أو أنشئ حساب جديد.</Text>
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>تسجيل الدخول</Text>
          <Text style={styles.formCopy}>واجهة الدخول وربط Supabase Auth غادي نكملوها فالمرحلة الموالية.</Text>
        </View>
        <Text style={styles.note}>غادي نحافظو على حسابات المحلات الموجودة؛ ما كاين حتى داعي تعاود تسجل من جديد.</Text>
      </View>
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:"#f2f4ed"},wrap:{flex:1,padding:24,maxWidth:560,width:"100%",alignSelf:"center"},
  back:{color:"#58704f",fontSize:12,fontWeight:"800",textAlign:"left",marginBottom:30},
  brand:{color:"#102a22",fontSize:25,fontWeight:"900",letterSpacing:2},
  kicker:{color:"#84917e",fontSize:9,fontWeight:"900",letterSpacing:2,marginTop:25},
  title:{color:"#102a22",fontSize:27,fontWeight:"900",textAlign:"right",marginTop:10},
  copy:{color:"#778278",fontSize:12,lineHeight:23,textAlign:"right",marginTop:10,marginBottom:24},
  formCard:{backgroundColor:"#102a22",borderRadius:22,padding:22,marginTop:4},
  formTitle:{color:"#d7ff70",fontSize:17,fontWeight:"900",textAlign:"right"},
  formCopy:{color:"#d0ddd2",fontSize:11,lineHeight:21,textAlign:"right",marginTop:9},
  note:{color:"#879186",fontSize:10,lineHeight:19,textAlign:"right",marginTop:17}
});