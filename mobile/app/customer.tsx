import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function CustomerEntry() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.wrap}>
        <Pressable onPress={() => router.back()}><Text style={styles.back}>رجوع ←</Text></Pressable>
        <Text style={styles.brand}>NOBTI</Text>
        <Text style={styles.kicker}>CUSTOMER SPACE</Text>
        <Text style={styles.title}>مرحبا بك، شنو بغيتي تدير؟</Text>
        <Text style={styles.copy}>تقدر تسكانّي QR Code ديال المحل باش تدخل مباشرة للطابور ديالو، أو تقلب على محل.</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>سكانّي QR Code</Text>
          <Text style={styles.cardCopy}>غادي نضيفو الكاميرا وقراءة QR فهاد المرحلة.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>قلب على محل</Text>
          <Text style={styles.cardCopy}>دليل المحلات غادي يتربط بقاعدة البيانات من بعد.</Text>
        </View>
        <Text style={styles.note}>هاد الشاشة هي بداية الواجهة؛ التسجيل وتتبع النوبة غادي يتربطو بالنظام الحالي فالمراحل الجاية.</Text>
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
  card:{backgroundColor:"#fffefa",borderColor:"#dfe8dc",borderWidth:1,borderRadius:20,padding:20,marginBottom:12},
  cardTitle:{color:"#102a22",fontSize:16,fontWeight:"900",textAlign:"right"},
  cardCopy:{color:"#7a867b",fontSize:11,lineHeight:20,textAlign:"right",marginTop:7},
  note:{color:"#879186",fontSize:10,lineHeight:19,textAlign:"right",marginTop:12}
});