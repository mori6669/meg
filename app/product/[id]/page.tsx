"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Loader2 } from "lucide-react"
import { productRequest, type Product } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const words={fa:{notFound:"کالا پیدا نشد.",error:"دریافت اطلاعات کالا ناموفق بود.",description:"توضیحات",category:"دسته‌بندی",condition:"وضعیت",location:"موقعیت",back:"بازگشت"},en:{notFound:"Product not found.",error:"Could not load product.",description:"Description",category:"Category",condition:"Condition",location:"Location",back:"Back"},ar:{notFound:"المنتج غير موجود.",error:"تعذر تحميل المنتج.",description:"الوصف",category:"الفئة",condition:"الحالة",location:"الموقع",back:"رجوع"},de:{notFound:"Produkt nicht gefunden.",error:"Produkt konnte nicht geladen werden.",description:"Beschreibung",category:"Kategorie",condition:"Zustand",location:"Standort",back:"Zurück"}} as const

export default function ProductPage(){
 const {locale,dir}=useLanguage(); const t=words[locale]; const params=useParams<{id:string}>()
 const [product,setProduct]=useState<Product|null>(null); const [loading,setLoading]=useState(true); const [error,setError]=useState("")
 useEffect(()=>{if(!params.id)return;productRequest("/api/products/"+params.id).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setProduct(d.product)}).catch(e=>setError(e instanceof Error?e.message:t.error)).finally(()=>setLoading(false))},[params.id])
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-4xl">
 <header className="mb-6 flex items-center justify-between"><Link href="/products" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{t.back}</Link><LanguageSwitcher/></header>
 {loading?<div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin"/></div>:error?<p className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>:product?<article className="overflow-hidden rounded-3xl border bg-white shadow-sm"><div className="grid gap-0 md:grid-cols-2"><div className="aspect-square bg-slate-100">{product.image_urls?.[0]?<img src={product.image_urls[0]} alt={product.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-6xl">📦</div>}</div><div className="p-6 sm:p-8"><p className="text-2xl font-bold text-indigo-700">{product.price} π</p><h1 className="mt-3 text-2xl font-bold text-slate-900">{product.title}</h1><div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-full bg-slate-100 px-3 py-1">{product.category}</span><span className="rounded-full bg-slate-100 px-3 py-1">{product.condition}</span></div><h2 className="mt-8 font-semibold">{t.description}</h2><p className="mt-2 whitespace-pre-wrap leading-7 text-slate-600">{product.description}</p>{product.location&&<p className="mt-6 text-sm text-slate-500">{t.location}: {product.location}</p>}</div></div></article>:<p>{t.notFound}</p>}
 </div></main>
}
