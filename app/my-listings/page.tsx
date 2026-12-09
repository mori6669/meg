"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Package, Pencil, Trash2 } from "lucide-react"
import { productRequest, type Product } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const words = {
 fa:{title:"آگهی‌های من",empty:"هنوز کالایی ثبت نکرده‌اید.",sell:"ثبت کالای جدید",loading:"در حال دریافت...",confirm:"این آگهی حذف شود؟",error:"دریافت اطلاعات ناموفق بود.",saved:"ذخیره تغییرات",cancel:"انصراف",remove:"حذف",edit:"ویرایش"},
 en:{title:"My listings",empty:"You haven't listed any items yet.",sell:"List an item",loading:"Loading...",confirm:"Delete this listing?",error:"Could not load listings.",saved:"Save changes",cancel:"Cancel",remove:"Delete",edit:"Edit"},
 ar:{title:"إعلاناتي",empty:"لم تقم بإضافة منتجات بعد.",sell:"أضف منتجاً",loading:"جارٍ التحميل...",confirm:"هل تريد حذف هذا الإعلان؟",error:"تعذر تحميل الإعلانات.",saved:"حفظ التغييرات",cancel:"إلغاء",remove:"حذف",edit:"تعديل"},
 de:{title:"Meine Anzeigen",empty:"Sie haben noch keine Artikel eingestellt.",sell:"Artikel einstellen",loading:"Wird geladen...",confirm:"Diese Anzeige löschen?",error:"Anzeigen konnten nicht geladen werden.",saved:"Änderungen speichern",cancel:"Abbrechen",remove:"Löschen",edit:"Bearbeiten"},
 zh:{title:"我的商品",empty:"您尚未发布商品。",sell:"发布商品",loading:"加载中...",confirm:"确定删除此商品吗？",error:"无法加载商品。",saved:"保存更改",cancel:"取消",remove:"删除",edit:"编辑"}
} as const

export default function MyListingsPage() {
 const {locale,dir}=useLanguage(); const t=words[locale]
 const [items,setItems]=useState<Product[]>([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("")
 const [editing,setEditing]=useState<string|null>(null); const [draft,setDraft]=useState({title:"",description:"",price:""})
 async function load(){setLoading(true);try{const r=await productRequest("/api/products?mine=true");const d=await r.json();if(!r.ok)throw new Error(d.error||t.error);setItems(d.products||[])}catch(e){setError(e instanceof Error?e.message:t.error)}finally{setLoading(false)}}
 useEffect(()=>{void load()},[])
 async function remove(id:string){if(!window.confirm(t.confirm))return;const r=await productRequest("/api/products/"+id,{method:"DELETE"});const d=await r.json();if(!r.ok){setError(d.error||t.error);return}setItems(current=>current.filter(p=>p.id!==id))}
 async function save(id:string){const r=await productRequest("/api/products/"+id,{method:"PATCH",body:JSON.stringify({...draft,price:Number(draft.price)})});const d=await r.json();if(!r.ok){setError(d.error||t.error);return}setItems(current=>current.map(p=>p.id===id?d.product:p));setEditing(null)}
 return <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6"><div className="mx-auto max-w-4xl">
  <header className="mb-6 flex items-center justify-between"><Link href="/profile" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4"/>{locale==="fa"?"حساب کاربری":"Profile"}</Link><LanguageSwitcher/></header>
  <div className="mb-6 flex items-center justify-between gap-3"><h1 className="text-2xl font-bold text-slate-900">{t.title}</h1><Link href="/sell" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">{t.sell}</Link></div>
  {loading?<div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin"/></div>:error?<p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>:items.length===0?<div className="rounded-2xl border border-dashed bg-white p-12 text-center"><Package className="mx-auto mb-3 h-10 w-10 text-slate-400"/><p className="text-slate-600">{t.empty}</p></div>:<div className="space-y-3">{items.map(p=><article key={p.id} className="rounded-2xl border bg-white p-4 shadow-sm">
   {editing===p.id?<div className="space-y-3"><input className="h-11 w-full rounded-lg border px-3" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/><textarea className="w-full rounded-lg border p-3" rows={3} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/><input type="number" className="h-11 w-full rounded-lg border px-3" value={draft.price} onChange={e=>setDraft({...draft,price:e.target.value})}/><div className="flex gap-2"><button onClick={()=>void save(p.id)} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white">{t.saved}</button><button onClick={()=>setEditing(null)} className="rounded-lg border px-4 py-2 text-sm">{t.cancel}</button></div></div>:<div className="flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><h2 className="font-semibold text-slate-900">{p.title}</h2><p className="mt-1 text-sm text-slate-500">{p.price} π · {p.category} · {p.status}</p><p className="mt-2 line-clamp-2 text-sm text-slate-600">{p.description}</p></div><div className="flex shrink-0 gap-2"><button onClick={()=>{setDraft({title:p.title,description:p.description,price:String(p.price)});setEditing(p.id)}} className="rounded-lg border p-2" aria-label={t.edit}><Pencil className="h-4 w-4"/></button><button onClick={()=>void remove(p.id)} className="rounded-lg border border-red-200 p-2 text-red-600" aria-label={t.remove}><Trash2 className="h-4 w-4"/></button></div></div>}
  </article>)}</div>}
 </div></main>
}
