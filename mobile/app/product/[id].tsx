import { useEffect, useState } from "react";
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api, type Product } from "@/lib/api";

const purple="#64289b";
export default function ProductScreen(){
 const {id}=useLocalSearchParams<{id:string}>();const [product,setProduct]=useState<Product|null>(null);const [error,setError]=useState("");const [loading,setLoading]=useState(true);
 useEffect(()=>{api.product(id).then(r=>setProduct(r.product)).catch(e=>setError(e instanceof Error?e.message:"دریافت آگهی ناموفق بود.")).finally(()=>setLoading(false))},[id]);
 if(loading)return <View style={s.center}><ActivityIndicator color={purple}/></View>;
 if(!product)return <View style={s.center}><Text style={s.error}>{error||"آگهی پیدا نشد."}</Text></View>;
 return <ScrollView style={s.screen} contentContainerStyle={{padding:16,paddingBottom:40}}>
 {product.image_urls?.[0]?<Image source={{uri:product.image_urls[0]}} style={s.image}/>:<View style={[s.image,s.placeholder]}><Text style={s.pi}>π</Text></View>}
 <Text style={s.title}>{product.title}</Text><Text style={s.price}>{new Intl.NumberFormat("fa-IR").format(product.price)} π</Text>
 <View style={s.meta}><Text style={s.metaText}>{product.category}</Text><Text style={s.metaText}>{product.condition}</Text><Text style={s.metaText}>{product.location||"بدون موقعیت"}</Text></View>
 <Text style={s.heading}>توضیحات کالا</Text><Text style={s.description}>{product.description}</Text>
 <Text style={s.date}>ثبت‌شده در {new Date(product.created_at).toLocaleDateString("fa-IR")}</Text>
 </ScrollView>
}
const s=StyleSheet.create({screen:{flex:1,backgroundColor:"#f8f6fb"},center:{flex:1,alignItems:"center",justifyContent:"center",padding:24},error:{color:"#9d342e",textAlign:"center"},image:{width:"100%",height:270,borderRadius:20,backgroundColor:"#eee7f5"},placeholder:{alignItems:"center",justifyContent:"center"},pi:{fontSize:100,color:"#b79bcf",fontWeight:"900"},title:{fontSize:22,fontWeight:"900",color:"#39264c",textAlign:"right",marginTop:20},price:{fontSize:20,fontWeight:"900",color:purple,textAlign:"right",marginTop:10},meta:{flexDirection:"row",justifyContent:"flex-end",flexWrap:"wrap",gap:8,marginTop:14},metaText:{backgroundColor:"#eee6f5",color:"#62447b",paddingHorizontal:11,paddingVertical:7,borderRadius:20,fontSize:11},heading:{fontSize:16,fontWeight:"900",color:"#432b5b",textAlign:"right",marginTop:25},description:{fontSize:14,color:"#62566d",textAlign:"right",lineHeight:27,marginTop:9},date:{fontSize:11,color:"#93889c",textAlign:"right",marginTop:20}});
