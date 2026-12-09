"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Search } from "lucide-react"
import { productRequest, type Product } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const labels={fa:{title:"همه کالاها",search:"جست‌وجو در کالاها...",empty:"کالایی پیدا نشد.",error:"دریافت کالاها ناموفق بود."},en:{title:"All products",search:"Search listings...",empty:"No products found.",error:"Could not load products."},ar:{title:"جميع المنتجات",search:"ابحث في المنتجات...",empty:"لم يتم العثور على منتجات.",error:"تعذر تحميل المنتجات."},de:{title:"Alle Produkte",search:"Anzeigen durchsuchen...",empty:"Keine Produkte gefunden.",error:"Produkte konnten nicht geladen werden."}, zh:{title:"全部商品",search:"搜索商品...",empty:"未找到商品。",error:"无法加载商品。"}} as const

export default function ProductsPage(){
 const {locale,dir}=useLanguage(); const t=labels[locale]
 const [items,setItems]=useState<Product[]>([]); const [q,setQ]=useState(""); const [loading,setLoading]=useState(true); const [error,setError]=useState("")
 useEffect(()=>{const category=new URLSearchParams(window.location.search).get("category");productRequest(category ? "/api/products?category="+encodeURIComponent(category) : "/api/products").then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setItems(d.products||[])}).catch(e=>setError(e instanceof Error?e.message:t.error)).finally(()=>setLoading(false))},[])
 const filtered=items.filter(p=>(p.title+" "+p.description+" "+p.category).toLowerCase().includes(q.toLowerCase()))
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-6xl">
 <header className="mb-6 flex items-center justify-between"><Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{locale==="fa"?"خانه":"Home"}</Link><LanguageSwitcher/></header>
 <h1 className="mb-5 text-2xl font-bold">{t.title}</h1>
 <div className="relative mb-6"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"/><input value={q} onChange={e=>setQ(e.target.value)} placeholder={t.search} className="h-12 w-full rounded-xl border bg-white ps-10 pe-4 outline-none focus:border-indigo-500"/></div>
 {loading?<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin"/></div>:error?<p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>:filtered.length===0?<p className="rounded-xl bg-white p-10 text-center text-slate-500">{t.empty}</p>:<div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{filtered.map(p=><Link key={p.id} href={"/product/"+p.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md"><div className="aspect-square bg-slate-100">{p.image_urls?.[0]?<img src={p.image_urls[0]} alt={p.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-4xl">📦</div>}</div><div className="p-3"><h2 className="line-clamp-2 text-sm font-semibold">{p.title}</h2><p className="mt-2 font-bold text-indigo-700">{p.price} π</p><p className="mt-1 text-xs text-slate-500">{p.category}</p></div></Link>)}</div>}
 </div></main>
}
