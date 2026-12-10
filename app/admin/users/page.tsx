"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { productRequest } from "@/lib/product-client"

type User = {
  id: string
  display_name: string | null
  avatar_url: string | null
  country_code: string
  created_at: string
  listing_count: number
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [truncated, setTruncated] = useState(false)

  useEffect(() => {
    let alive = true
    productRequest("/api/admin/users")
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || "دریافت کاربران ناموفق بود.")
        if (alive) {
          setUsers(data.users || [])
          setTruncated(Boolean(data.truncated))
        }
      })
      .catch(reason => {
        if (alive) setError(reason instanceof Error ? reason.message : "خطای دریافت کاربران")
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [])

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase()
    if (!term) return users
    return users.filter(user =>
      (user.display_name || "").toLocaleLowerCase().includes(term) ||
      user.id.toLocaleLowerCase().includes(term) ||
      user.country_code.toLocaleLowerCase().includes(term)
    )
  }, [users, query])

  return <main dir="rtl" className="min-h-screen bg-slate-50 p-4 sm:p-8">
    <div className="mx-auto max-w-5xl">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin" className="text-sm text-indigo-700">← داشبورد</Link>
          <h1 className="mt-2 text-2xl font-bold">مدیریت کاربران</h1>
          <p className="mt-1 text-sm text-slate-500">نمایش اطلاعات عمومی پروفایل و تعداد آگهی‌های هر فروشنده</p>
        </div>
        <Link href="/" className="text-sm text-indigo-700">بازگشت به سایت</Link>
      </header>

      <section className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">کاربران دریافت‌شده</p><p className="mt-2 text-2xl font-bold">{users.length}</p></div>
        <div className="rounded-xl border bg-white p-4"><p className="text-sm text-slate-500">کاربران دارای آگهی</p><p className="mt-2 text-2xl font-bold">{users.filter(user => user.listing_count > 0).length}</p></div>
        <div className="col-span-2 rounded-xl border bg-white p-4 sm:col-span-1"><p className="text-sm text-slate-500">کل آگهی‌های این فهرست</p><p className="mt-2 text-2xl font-bold">{users.reduce((sum, user) => sum + user.listing_count, 0)}</p></div>
      </section>

      <input value={query} onChange={event => setQuery(event.target.value)} placeholder="جست‌وجو با نام، شناسه یا کشور…" className="mb-4 w-full rounded-xl border bg-white px-4 py-3 outline-none focus:border-indigo-500" />

      {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {truncated && <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">برای جلوگیری از بارگذاری سنگین، فقط ۲۰۰ کاربر اول نمایش داده می‌شوند.</p>}
      {loading ? <p className="py-12 text-center">در حال بارگذاری کاربران…</p> :
        filtered.length === 0 ? <p className="rounded-xl border bg-white p-8 text-center text-slate-500">کاربری پیدا نشد.</p> :
        <div className="space-y-3">{filtered.map(user => <article key={user.id} className="rounded-xl border bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-semibold">{user.display_name || "بدون نام نمایشی"}</h2>
              <p className="mt-1 break-all text-xs text-slate-500">{user.id}</p>
              <p className="mt-2 text-xs text-slate-500">کشور: {user.country_code || "نامشخص"} · عضویت: {new Date(user.created_at).toLocaleDateString("fa-IR")}</p>
            </div>
            <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm"><strong>{user.listing_count.toLocaleString("fa-IR")}</strong> آگهی</div>
          </div>
        </article>)}</div>
      }
      <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-7 text-amber-950">
        این نسخه فقط مشاهده و جست‌وجوی کاربران را فعال می‌کند. تعلیق، فعال‌سازی مجدد و حذف حساب تا اتصال امن کلید مدیریتی سمت سرور غیرفعال است؛ هیچ حسابی در این مرحله تغییر نمی‌کند.
      </p>
    </div>
  </main>
}
