"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { productRequest } from "@/lib/product-client"

type Stats = { allProducts: number; activeProducts: number; hiddenProducts: number; openReports: number }

export default function AdminDashboard() {
 const [stats,setStats]=useState<Stats|null>(null)
 const [error,setError]=useState("")
 useEffect(()=>{productRequest("/api/admin/overview").then(async r=>{const d=await r.json();if(!r.ok)throw Error(d.error||"دریافت آمار ناموفق بود.");setStats(d.stats)}).catch(e=>setError(e instanceof Error?e.message:"خطای دریافت اطلاعات"))},[])
 const cards=[{label:"کل آگهی‌ها",value:stats?.allProducts,href:"/admin/products"},{label:"آگهی‌های فعال",value:stats?.activeProducts,href:"/admin/products?status=active"},{label:"آگهی‌های پنهان",value:stats?.hiddenProducts,href:"/admin/products?status=hidden"},{label:"گزارش‌های باز",value:stats?.openReports,href:"/admin/reports"}]
 return <main dir="rtl" className="min-h-screen bg-slate-50 p-4 sm:p-8"><div className="mx-auto max-w-5xl">
  <header className="mb-8 flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm text-indigo-700">MEG Market</p><h1 className="mt-1 text-2xl font-bold">داشبورد مدیریت</h1></div><Link href="/" className="text-sm text-indigo-700">بازگشت به سایت</Link></header>
  {error&&<p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-700">{error}</p>}
  <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(card=><Link key={card.label} href={card.href} className="rounded-2xl border bg-white p-5 shadow-sm transition hover:border-indigo-300"><p className="text-sm text-slate-500">{card.label}</p><p className="mt-3 text-3xl font-bold tabular-nums">{stats?card.value:"…"}</p></Link>)}</section>
  <section className="mt-8 grid gap-3 sm:grid-cols-3"><Link href="/admin/products" className="rounded-xl bg-indigo-700 p-5 font-semibold text-white">مدیریت آگهی‌ها ←</Link><Link href="/admin/users" className="rounded-xl border bg-white p-5 font-semibold">مدیریت کاربران ←</Link><Link href="/admin/reports" className="rounded-xl border bg-white p-5 font-semibold">رسیدگی به گزارش‌ها ←</Link></section>
  <p className="mt-6 text-xs text-slate-500">دسترسی این بخش از طریق نقش مدیریتی امن در app_metadata کنترل می‌شود.</p>
 </div></main>
}
