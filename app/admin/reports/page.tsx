"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { productRequest } from "@/lib/product-client"

type Report = { id:string; reporter_id:string; product_id:string|null; reported_user_id:string|null; reason:string; details:string|null; status:string; moderator_note:string|null; created_at:string }
const reasons:Record<string,string>={fraud:"کلاهبرداری",prohibited_item:"کالای غیرمجاز",misleading:"اطلاعات گمراه‌کننده",spam:"هرزنامه",harassment:"آزار و رفتار نامناسب",other:"سایر"}
const statuses:Record<string,string>={open:"جدید",under_review:"در حال بررسی",resolved:"رسیدگی‌شده",rejected:"ردشده"}

export default function AdminReportsPage(){
 const [reports,setReports]=useState<Report[]>([])
 const [error,setError]=useState("")
 const [loading,setLoading]=useState(true)
 const [busy,setBusy]=useState("")
 async function load(){
  setLoading(true);setError("")
  try{const r=await productRequest("/api/admin/reports");const d=await r.json();if(!r.ok)throw Error(d.error||"دریافت گزارش‌ها ناموفق بود.");setReports(d.reports||[])}
  catch(e){setError(e instanceof Error?e.message:"خطا در دریافت گزارش‌ها")}
  finally{setLoading(false)}
 }
 useEffect(()=>{void load()},[])
 async function update(id:string,status:string){
  setBusy(id);setError("")
  try{const r=await productRequest("/api/admin/reports",{method:"PATCH",body:JSON.stringify({id,status})});const d=await r.json();if(!r.ok)throw Error(d.error||"ذخیره تغییرات ناموفق بود.");setReports(old=>old.map(item=>item.id===id?d.report:item))}
  catch(e){setError(e instanceof Error?e.message:"خطا در ذخیره")}
  finally{setBusy("")}
 }
 return <main dir="rtl" className="min-h-screen bg-slate-50 p-4 sm:p-8"><div className="mx-auto max-w-4xl">
  <header className="mb-6 flex items-center justify-between"><h1 className="text-2xl font-bold">مدیریت گزارش‌های بازار</h1><Link href="/" className="text-sm text-indigo-700">بازگشت به سایت</Link></header>
  <p className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">این صفحه فقط برای حساب‌هایی باز می‌شود که نقش مدیر در app_metadata آن‌ها توسط مدیر سامانه تنظیم شده باشد.</p>
  {error&&<p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
  {loading?<p className="py-12 text-center">در حال دریافت گزارش‌ها...</p>:reports.length===0?<p className="rounded-xl border bg-white p-8 text-center text-slate-500">گزارش بازی وجود ندارد.</p>:<div className="space-y-3">{reports.map(report=><article key={report.id} className="rounded-xl border bg-white p-4">
   <div className="flex flex-wrap items-center justify-between gap-2"><strong>{reasons[report.reason]||report.reason}</strong><span className="text-xs text-slate-500">{new Date(report.created_at).toLocaleString("fa-IR")}</span></div>
   <p className="mt-2 text-sm text-slate-600">{report.details||"بدون توضیحات تکمیلی"}</p>
   <p className="mt-2 text-xs text-slate-500">شناسه آگهی/کاربر: {report.product_id||report.reported_user_id}</p>
   <div className="mt-4 flex flex-wrap items-center gap-2"><span className="text-sm">وضعیت: {statuses[report.status]||report.status}</span>
    <select aria-label="تغییر وضعیت گزارش" value={report.status} disabled={busy===report.id} onChange={e=>void update(report.id,e.target.value)} className="rounded-lg border bg-white px-3 py-2 text-sm">
     {Object.entries(statuses).map(([value,label])=><option key={value} value={value}>{label}</option>)}
    </select>
   </div>
  </article>)}</div>}
 </div></main>
}
