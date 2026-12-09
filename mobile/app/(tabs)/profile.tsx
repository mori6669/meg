import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { supabase } from "@/lib/supabase";
import { api } from "@/lib/api";

const purple="#64289b";
export default function ProfileScreen(){
 const [session,setSession]=useState<Awaited<ReturnType<typeof supabase.auth.getSession>>["data"]["session"]>(null);
 const [profile,setProfile]=useState<{display_name:string|null;email:string|null;email_verified:boolean}|null>(null);
 const [loading,setLoading]=useState(true);
 const load=useCallback(async()=>{const {data}=await supabase.auth.getSession();setSession(data.session);if(data.session){try{const p=await api.profile();setProfile(p.profile)}catch{setProfile(null)}}else setProfile(null);setLoading(false)},[]);
 useFocusEffect(useCallback(()=>{void load()},[load]));
 const signOut=async()=>{const {error}=await supabase.auth.signOut();if(error)Alert.alert("خطا",error.message);else{setSession(null);setProfile(null)}};
 if(loading)return <View style={s.center}><ActivityIndicator color={purple}/></View>;
 return <View style={s.screen}><Text style={s.title}>حساب کاربری</Text>
 {session?<><View style={s.panel}><View style={s.avatar}><Text style={s.avatarText}>م</Text></View><Text style={s.name}>{profile?.display_name||"کاربر MEG"}</Text><Text style={s.email}>{session.user.email}</Text><Text style={s.status}>{session.user.email_confirmed_at?"ایمیل تأیید شده":"وضعیت تأیید ایمیل در انتظار بررسی"}</Text></View><Pressable style={s.button} onPress={()=>router.push("/(tabs)/sell")}><Text style={s.buttonText}>ثبت آگهی جدید</Text></Pressable><Pressable style={s.outline} onPress={signOut}><Text style={s.outlineText}>خروج از حساب</Text></Pressable></>:<View style={s.panel}><Text style={s.name}>به MEG Market خوش آمدی</Text><Text style={s.help}>برای ثبت آگهی و مدیریت حساب وارد شو.</Text><Pressable style={s.button} onPress={()=>router.push("/login")}><Text style={s.buttonText}>ورود به حساب</Text></Pressable></View>}
 </View>
}
const s=StyleSheet.create({screen:{flex:1,padding:18,backgroundColor:"#f8f6fb"},center:{flex:1,alignItems:"center",justifyContent:"center"},title:{fontSize:23,fontWeight:"900",color:"#54218d",textAlign:"right",marginTop:14,marginBottom:22},panel:{backgroundColor:"#fff",borderRadius:20,borderWidth:1,borderColor:"#eee6f4",padding:24,alignItems:"center"},avatar:{width:68,height:68,borderRadius:24,backgroundColor:"#f0e6fa",alignItems:"center",justifyContent:"center"},avatarText:{fontSize:28,color:purple,fontWeight:"900"},name:{fontSize:18,fontWeight:"900",color:"#3e2b50",marginTop:14},email:{fontSize:13,color:"#81748e",marginTop:6},status:{fontSize:11,color:"#8b7b98",marginTop:10},help:{fontSize:13,color:"#81748e",marginTop:8,textAlign:"center"},button:{backgroundColor:purple,padding:14,borderRadius:13,alignItems:"center",marginTop:20,width:"100%"},buttonText:{color:"#fff",fontWeight:"900"},outline:{borderWidth:1,borderColor:"#d8c8e7",padding:14,borderRadius:13,alignItems:"center",marginTop:12},outlineText:{color:purple,fontWeight:"800"}});
