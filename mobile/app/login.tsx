import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";

const purple="#64289b";
export default function LoginScreen(){
 const [email,setEmail]=useState("");const [password,setPassword]=useState("");const [busy,setBusy]=useState(false);
 const login=async()=>{if(!email.trim()||password.length<8){Alert.alert("اطلاعات ناقص","ایمیل و رمز عبور معتبر وارد کن.");return}setBusy(true);const {error}=await supabase.auth.signInWithPassword({email:email.trim().toLowerCase(),password});setBusy(false);if(error){Alert.alert("ورود ناموفق",error.message);return}router.back()};
 return <KeyboardAvoidingView style={s.screen} behavior={Platform.OS==="ios"?"padding":undefined}><View style={s.card}><View style={s.logo}><Text style={s.pi}>π</Text></View><Text style={s.title}>ورود به MEG Market</Text><Text style={s.subtitle}>برای ادامه وارد حساب کاربری شو.</Text>
 <Text style={s.label}>ایمیل</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="name@example.com" style={s.input}/>
 <Text style={s.label}>رمز عبور</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="رمز عبور" style={s.input}/>
 <Pressable disabled={busy} onPress={login} style={[s.button,busy&&{opacity:.6}]}><Text style={s.buttonText}>{busy?"در حال ورود...":"ورود"}</Text></Pressable>
 </View></KeyboardAvoidingView>
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:"#f8f6fb",justifyContent:"center",padding:20},card:{backgroundColor:"#fff",padding:22,borderRadius:22,borderColor:"#eee6f4",borderWidth:1},logo:{width:56,height:56,borderRadius:18,backgroundColor:purple,alignItems:"center",justifyContent:"center",alignSelf:"center"},pi:{fontSize:34,color:"#ffd15a",fontWeight:"900"},title:{fontSize:21,fontWeight:"900",color:"#54218d",textAlign:"center",marginTop:15},subtitle:{color:"#8a7d95",fontSize:12,textAlign:"center",marginTop:7,marginBottom:24},label:{fontSize:13,color:"#4b395d",fontWeight:"800",textAlign:"right",marginBottom:7,marginTop:12},input:{height:49,borderWidth:1,borderColor:"#e9e0f1",borderRadius:12,paddingHorizontal:13,color:"#33243e",textAlign:"right"},button:{backgroundColor:purple,borderRadius:13,padding:15,alignItems:"center",marginTop:22},buttonText:{color:"#fff",fontWeight:"900"}});
