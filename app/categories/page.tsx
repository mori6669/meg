"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { ArrowLeft, Loader2, Search } from "lucide-react"
import { productRequest, type Product } from "@/lib/product-client"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

const categoryDefinitions = [
  { id: "electronics", icon: "📱", labels: { fa: "الکترونیک", en: "Electronics", ar: "إلكترونيات", de: "Elektronik", zh: "电子产品" } },
  { id: "fashion", icon: "👕", labels: { fa: "مد و پوشاک", en: "Fashion", ar: "الأزياء", de: "Mode", zh: "服装" } },
  { id: "home", icon: "🏠", labels: { fa: "خانه و آشپزخانه", en: "Home & Kitchen", ar: "المنزل والمطبخ", de: "Haus & Küche", zh: "家居与厨房" } },
  { id: "sports", icon: "⚽", labels: { fa: "ورزش", en: "Sports", ar: "الرياضة", de: "Sport", zh: "运动" } },
  { id: "books", icon: "📚", labels: { fa: "کتاب", en: "Books", ar: "الكتب", de: "Bücher", zh: "图书" } },
  { id: "toys", icon: "🧸", labels: { fa: "اسباب‌بازی", en: "Toys", ar: "الألعاب", de: "Spielzeug", zh: "玩具" } },
] as const

const copy = {
  fa: { title: "دسته‌بندی کالاها", search: "جست‌وجوی دسته‌بندی...", count: "کالا", loading: "در حال دریافت دسته‌بندی‌ها...", error: "دریافت کالاها ناموفق بود.", all: "همه کالاها", back: "خانه" },
  en: { title: "Browse categories", search: "Search categories...", count: "items", loading: "Loading categories...", error: "Could not load products.", all: "All products", back: "Home" },
  ar: { title: "تصفح الفئات", search: "ابحث عن فئة...", count: "منتجات", loading: "جارٍ تحميل الفئات...", error: "تعذر تحميل المنتجات.", all: "جميع المنتجات", back: "الرئيسية" },
  de: { title: "Kategorien", search: "Kategorien suchen...", count: "Artikel", loading: "Kategorien werden geladen...", error: "Produkte konnten nicht geladen werden.", all: "Alle Produkte", back: "Startseite" },
  zh: { title:"浏览分类", search:"搜索分类...", count:"件商品", loading:"正在加载分类...", error:"无法加载商品。", all:"全部商品", back:"首页" },
} as const

export default function CategoriesPage() {
  const { locale, dir } = useLanguage()
  const t = copy[locale]
  const [products, setProducts] = useState<Product[]>([])
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    productRequest("/api/products")
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.error || t.error)
        setProducts(data.products || [])
      })
      .catch(reason => setError(reason instanceof Error ? reason.message : t.error))
      .finally(() => setLoading(false))
  }, [t.error])

  const categories = useMemo(() => categoryDefinitions.filter(category =>
    category.labels[locale].toLowerCase().includes(query.trim().toLowerCase()) ||
    category.id.includes(query.trim().toLowerCase()),
  ), [locale, query])

  const counts = useMemo(() => products.reduce<Record<string, number>>((result, product) => {
    result[product.category] = (result[product.category] || 0) + 1
    return result
  }, {}), [products])

  return (
    <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <header className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600"><ArrowLeft className="h-4 w-4" />{t.back}</Link>
          <LanguageSwitcher />
        </header>
        <h1 className="mb-5 text-2xl font-bold">{t.title}</h1>
        <div className="relative mb-5">
          <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={query} onChange={event => setQuery(event.target.value)} placeholder={t.search} className="h-12 w-full rounded-xl border bg-white ps-10 pe-4 outline-none focus:border-indigo-500" />
        </div>
        {loading ? <div className="flex items-center justify-center gap-2 py-12 text-slate-500"><Loader2 className="h-5 w-5 animate-spin" />{t.loading}</div>
          : error ? <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
          : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map(category => (
              <Link key={category.id} href={"/products?category=" + encodeURIComponent(category.id)} className="rounded-2xl border bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
                <span className="text-3xl" aria-hidden="true">{category.icon}</span>
                <h2 className="mt-3 font-semibold">{category.labels[locale]}</h2>
                <p className="mt-1 text-xs text-slate-500">{counts[category.id] || 0} {t.count}</p>
              </Link>
            ))}
            <Link href="/products" className="rounded-2xl border border-dashed bg-white p-5 transition hover:shadow-md">
              <span className="text-3xl" aria-hidden="true">🛍️</span>
              <h2 className="mt-3 font-semibold">{t.all}</h2>
              <p className="mt-1 text-xs text-slate-500">{products.length} {t.count}</p>
            </Link>
          </div>}
      </div>
    </main>
  )
}
