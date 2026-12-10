"use client"
import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { productRequest } from "@/lib/product-client"

type Product = { id:string; title:string; price:number; currency_code:string; category:string; status:string; created_at:string; seller_id:string; location:string|null }
const labels:Record<string,string>={draft:"پیش‌نویس",active:"فعال",hidden:"پنهان",rejected:"ردشده",archived:"بایگانی",sold:"فروخته‌شده",reserved:"رزروشده"}

export default function AdminProductsPage(){
 const params=useSearchParams()
 const [status,setStatus]=useState(params.get("status")||"all")
 const [products,setProducts]=useState<Product[]>([])
 const [error,setError]=useState("")
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState("")
 const load=useCallback(async()=>{setLoading(true);setError("");try{const r=await productRequest("/api/admin/products?status="+encodeURIComponent(status));const d=await r.json();if(!r.ok)throw Error(d.error||"دریافت آگهی‌ها ناموفق بود.");setProducts(d.products||[])}catch(e){setError(e instanceof Error?e.message:"خطای دریافت آگهی‌ها")}finally{setLoading(false)}},[status])
 useEffect(()=>{void load()},[load])
 async function moderate(id:string,nextStatus:string){setBusy(id);setError("");try{const r=await productRequest("/api/admin/products",{method:"PATCH",body:JSON.stringify({id,status:nextStatus})});const d=await r.json();if(!r.ok)throw Error(d.error||"ذخیره تغییرات ناموفق بود.");setProducts(old=>old.map(p=>p.id===id?{...p,status:d.product.status}:p))}catch(e){setError(e instanceof Error?e.message:"خطای ذخیره")}finally{setBusy("")}}
 const filters=[["all","همه"],["active","فعال"],["hidden","پنهان"],["rejected","ردشده"],["draft","پیش‌نویس"],["archived","بایگانی"]]
 return <main dir="rtl" className="min-h-screen bg-slate-50 p-4 sm:p-8"><div className="mx-auto max-w-5xl">
  <header className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><Link href="/admin" className="text-sm text-indigo-700">← داشبورد</Link><h1 className="mt-2 text-2xl font-bold">مدیریت آگهی‌ها</h1></div><Link href="/" className="text-sm text-indigo-700">بازگشت به سایت</Link></header>
  <div className="mb-5 flex flex-wrap gap-2">{filters.map(([v,l])=><button key={v} onClick={()=>setStatus(v)} className={`rounded-lg border px-3 py-2 text-sm ${status===v?"border-indigo-700 bg-indigo-700 text-white":"bg-white"}`}>{l}</button>)}</div>
  {error&&<p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
  {loading?<p className="py-12 text-center">در حال بارگذاری…</p>:products.length===0?<p className="rounded-xl border bg-white p-8 text-center text-slate-500">آگهی‌ای پیدا نشد.</p>:<div className="space-y-3">{products.map(p=><article key={p.id} className="rounded-xl border bg-white p-4">
   <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h2 className="font-semibold">{p.title}</h2><p className="mt-1 text-xs text-slate-500">{p.category} · {p.location||"بدون موقعیت"} · {new Date(p.created_at).toLocaleDateString("fa-IR")}</p><p className="mt-2 text-sm font-medium">{Number(p.price).toLocaleString("fa-IR")} {p.currency_code}</p><p className="mt-1 break-all text-xs text-slate-400">شناسه فروشنده: {p.seller_id}</p><p className="mt-1 text-xs text-slate-500">وضعیت: {labels[p.status]||p.status}</p></div>
   <div className="flex flex-wrap gap-2"><Link href={"/product/"+p.id} target="_blank" className="rounded-lg border px-3 py-2 text-sm">مشاهده</Link>
    {p.status!=="active"&&p.status!=="sold"&&p.status!=="reserved"&&<button disabled={busy===p.id} onClick={()=>void moderate(p.id,"active")} className="rounded-lg bg-emerald-700 px-3 py-2 text-sm text-white disabled:opacity-50">فعال‌سازی</button>}
    {p.status!=="hidden"&&p.status!=="sold"&&p.status!=="reserved"&&<button disabled={busy===p.id} onClick={()=>void moderate(p.id,"hidden")} className="rounded-lg border border-amber-300 px-3 py-2 text-sm text-amber-800 disabled:opacity-50">پنهان‌کردن</button>}
    {p.status!=="rejected"&&p.status!=="sold"&&p.status!=="reserved"&&<button disabled={busy===p.id} onClick={()=>void moderate(p.id,"rejected")} className="rounded-lg border border-red-300 px-3 py-2 text-sm text-red-700 disabled:opacity-50">رد آگهی</button>}
   </div></div></article>)}</div>}
 </div></main>
}
