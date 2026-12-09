import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";
import { api } from "@/lib/api";

const purple="#64289b";
export default function SellScreen(){
 const [title,setTitle]=useState("");const [description,setDescription]=useState("");const [price,setPrice]=useState("");const [category,setCategory]=useState("electronics");const [condition,setCondition]=useState("good");const [location,setLocation]=useState("");const [busy,setBusy]=useState(false);
 const submit=async()=>{const {data}=await supabase.auth.getSession();if(!data.session){router.push("/login");return}
  if(title.trim().length<3||description.trim().length<10||!Number.isFinite(Number(price))||Number(price)<=0){Alert.alert("اطلاعات ناقص","عنوان، توضیحات و قیمت معتبر وارد کن.");return}
  setBusy(true);try{await api.createProduct({title:title.trim(),description:description.trim(),price:Number(price),category,condition,location:location.trim()||null});Alert.alert("ثبت شد","آگهی با موفقیت ثبت شد.");setTitle("");setDescription("");setPrice("");setLocation("");router.replace("/(tabs)");}catch(e){Alert.alert("ثبت آگهی ناموفق بود",e instanceof Error?e.message:"خطای نامشخص");}finally{setBusy(false)}
 };
 const field=(label:string,value:string,set:(v:string)=>void,placeholder:string,multiline=false,keyboardType:"default"|"numeric"="default")=><View style={s.group}><Text style={s.label}>{label}</Text><TextInput value={value} onChangeText={set} placeholder={placeholder} placeholderTextColor="#9b91a4" multiline={multiline} keyboardType={keyboardType} textAlign="right" style={[s.input,multiline&&s.multiline]}/></View>;
 return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS==="ios"?"padding":undefined}><ScrollView contentContainerStyle={s.content}><Text style={s.title}>ثبت آگهی جدید</Text><Text style={s.sub}>کالایت را به خریداران معرفی کن.</Text>
 {field("عنوان کالا",title,setTitle,"مثلاً گوشی موبایل")}
 {field("توضیحات",description,setDescription,"جزئیات کالا را بنویس...",true)}
 {field("قیمت به Pi",price,setPrice,"قیمت",false,"numeric")}
 {field("موقعیت (اختیاری)",location,setLocation,"شهر یا منطقه")}
 <View style={s.group}><Text style={s.label}>دسته‌بندی</Text><View style={s.chips}>{[["electronics","الکترونیک"],["fashion","مد و پوشاک"],["home","خانه"],["sports","ورزش"],["other","سایر"]].map(([v,l])=><Pressable key={v} onPress={()=>setCategory(v)} style={[s.chip,category===v&&s.chipActive]}><Text style={[s.chipText,category===v&&{color:"#fff"}]}>{l}</Text></Pressable>)}</View></View>
 <View style={s.group}><Text style={s.label}>وضعیت کالا</Text><View style={s.chips}>{[["new","نو"],["good","خوب"],["fair","قابل قبول"],["poor","نیازمند تعمیر"]].map(([v,l])=><Pressable key={v} onPress={()=>setCondition(v)} style={[s.chip,condition===v&&s.chipActive]}><Text style={[s.chipText,condition===v&&{color:"#fff"}]}>{l}</Text></Pressable>)}</View></View>
 <Pressable disabled={busy} onPress={submit} style={[s.button,busy&&{opacity:.6}]}><Text style={s.buttonText}>{busy?"در حال ثبت...":"ثبت آگهی"}</Text></Pressable>
 </ScrollView></KeyboardAvoidingView>
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:"#f8f6fb"},content:{padding:18,paddingBottom:40},title:{fontSize:23,fontWeight:"900",color:"#54218d",textAlign:"right",marginTop:14},sub:{color:"#887c93",textAlign:"right",marginTop:6,marginBottom:22},group:{marginBottom:16},label:{fontSize:13,fontWeight:"800",color:"#4a365d",textAlign:"right",marginBottom:7},input:{backgroundColor:"#fff",borderWidth:1,borderColor:"#e9e0f1",borderRadius:13,padding:13,color:"#33243e",minHeight:48},multiline:{height:110,textAlignVertical:"top"},chips:{flexDirection:"row",flexWrap:"wrap",gap:8},chip:{backgroundColor:"#fff",borderColor:"#e5d9ef",borderWidth:1,borderRadius:20,paddingVertical:9,paddingHorizontal:13},chipActive:{backgroundColor:purple,borderColor:purple},chipText:{fontSize:12,color:"#5a4968",fontWeight:"700"},button:{backgroundColor:purple,borderRadius:15,padding:16,alignItems:"center",marginTop:8},buttonText:{color:"#fff",fontWeight:"900",fontSize:15}});
