import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Link } from "expo-router";

const categories = [
  ["electronics","📱","الکترونیک"],["fashion","👕","مد و پوشاک"],["home","🏠","خانه و آشپزخانه"],
  ["sports","⚽","ورزش و تناسب اندام"],["books","📚","کتاب"],["toys","🧸","اسباب‌بازی"],["automotive","🚗","خودرو و لوازم جانبی"],["other","✨","سایر کالاها"],
];
export default function CategoriesScreen() {
  return <View style={s.screen}><Text style={s.title}>دسته‌بندی کالاها</Text><Text style={s.subtitle}>دسته موردنظرت را انتخاب کن.</Text>
    <FlatList data={categories} numColumns={2} columnWrapperStyle={{ gap: 12 }} contentContainerStyle={{ gap: 12, paddingBottom: 24 }} keyExtractor={x=>x[0]}
      renderItem={({item})=><Link href={{pathname:"/",params:{category:item[0]}}} asChild><Pressable style={s.card}><Text style={s.icon}>{item[1]}</Text><Text style={s.label}>{item[2]}</Text></Pressable></Link>} />
  </View>;
}
const s=StyleSheet.create({screen:{flex:1,padding:18,backgroundColor:"#f8f6fb"},title:{fontSize:23,fontWeight:"900",color:"#54218d",textAlign:"right",marginTop:16},subtitle:{fontSize:13,color:"#82768d",textAlign:"right",marginTop:7,marginBottom:22},card:{flex:1,minHeight:125,backgroundColor:"#fff",borderRadius:18,borderWidth:1,borderColor:"#eee6f4",alignItems:"center",justifyContent:"center",gap:10},icon:{fontSize:34},label:{fontSize:14,fontWeight:"800",color:"#4c3560"}});