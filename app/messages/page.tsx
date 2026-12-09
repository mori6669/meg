"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, MessageCircle } from "lucide-react"
import { productRequest } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

type Conversation={id:string;buyer_id:string;seller_id:string;updated_at:string;product:{id:string;title:string;image_urls:string[];price:number}|null}
const labels={fa:{title:"پیام‌های من",empty:"هنوز گفتگویی ندارید.",error:"دریافت گفتگوها ناموفق بود.",back:"خانه"},en:{title:"My messages",empty:"You have no conversations yet.",error:"Could not load conversations.",back:"Home"},ar:{title:"رسائلي",empty:"لا توجد محادثات بعد.",error:"تعذر تحميل المحادثات.",back:"الرئيسية"},de:{title:"Meine Nachrichten",empty:"Sie haben noch keine Unterhaltungen.",error:"Unterhaltungen konnten nicht geladen werden.",back:"Startseite"}, zh:{title:"我的消息",empty:"暂无对话。",error:"无法加载消息。",back:"首页"}} as const
export default function MessagesPage(){
 const {locale,dir}=useLanguage();const t=labels[locale];const [items,setItems]=useState<Conversation[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("")
 useEffect(()=>{productRequest("/api/conversations").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setItems(d.conversations||[])}).catch(e=>setError(e instanceof Error?e.message:t.error)).finally(()=>setLoading(false))},[])
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-3xl"><header className="mb-6 flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{t.back}</Link><LanguageSwitcher/></header><h1 className="mb-5 text-2xl font-bold">{t.title}</h1>
 {loading?<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin"/></div>:error?<p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>:items.length===0?<div className="rounded-2xl border border-dashed bg-white p-12 text-center"><MessageCircle className="mx-auto mb-3 h-10 w-10 text-slate-400"/><p className="text-slate-600">{t.empty}</p></div>:<div className="space-y-3">{items.map(c=><Link key={c.id} href={"/messages/"+c.id} className="flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm hover:shadow-md"><div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">{c.product?.image_urls?.[0]?<img src={c.product.image_urls[0]} alt="" className="h-full w-full object-cover"/>:<MessageCircle className="h-6 w-6 text-slate-400"/>}</div><div className="min-w-0 flex-1"><h2 className="truncate font-semibold">{c.product?.title||"Product"}</h2><p className="mt-1 text-xs text-slate-500">{c.product?.price} π</p></div><span className="text-xs text-indigo-600">{locale==="fa"?"مشاهده":"Open"}</span></Link>)}</div>}
 </div></main>
}
