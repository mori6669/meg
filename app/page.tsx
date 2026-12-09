"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import {
  Search, Plus, Wallet, UserRound, Home, Grid3X3, MessageCircle,
  Smartphone, Laptop, Shirt, House, Dumbbell, BookOpen, Baby,
  Wrench, Sparkles, ArrowLeft, ArrowUpLeft, Heart, MapPin, ShoppingBag,
  Star, ShieldCheck, Zap
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"
import { productRequest, type Product } from "@/lib/product-client"

const categories = [
  { slug: "electronics", label: "الکترونیک", icon: Smartphone },
  { slug: "computers", label: "کامپیوتر و لپ‌تاپ", icon: Laptop },
  { slug: "fashion", label: "مد و پوشاک", icon: Shirt },
  { slug: "home", label: "خانه و آشپزخانه", icon: House },
  { slug: "sports", label: "ورزش و سفر", icon: Dumbbell },
  { slug: "books", label: "کتاب و نوشت‌افزار", icon: BookOpen },
  { slug: "toys", label: "اسباب‌بازی", icon: Baby },
  { slug: "tools-equipment", label: "ابزار و تجهیزات", icon: Wrench },
  { slug: "beauty-health", label: "زیبایی و سلامت", icon: Sparkles },
]

const money = (value: number) =>
  new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 3 }).format(value)

export default function HomePage() {
  const { t } = useLanguage()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productRequest("/api/products")
      .then(async response => {
        if (!response.ok) return
        const data = await response.json()
        setProducts(data.products || [])
      })
      .catch(() => undefined)
      .finally(() => setLoading(false))
  }, [])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter(product =>
      !query || (product.title + " " + product.description + " " + product.category).toLowerCase().includes(query)
    ).slice(0, 8)
  }, [products, search])

  return (
    <main className="meg-shell min-h-screen pb-24">
      <div className="meg-topbar">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5">
          <span className="text-xs font-medium text-white/90">به MEG MARKET خوش آمدید</span>
          <div className="flex items-center gap-2 sm:gap-4">
            <Link href="/login" className="flex items-center gap-1.5 text-xs text-white/95 hover:text-[#ffd45c]"><UserRound className="h-4 w-4"/> ورود / ثبت‌نام</Link>
            <span className="h-4 w-px bg-white/25"/>
            <Link href="/wallet" className="flex items-center gap-1.5 text-xs text-white/95 hover:text-[#ffd45c]"><Wallet className="h-4 w-4"/> کیف پول</Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-violet-100/80 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 lg:flex-nowrap">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="meg-pi-mark">π</span>
            <span className="leading-tight"><strong className="block text-xl font-black tracking-tight text-[#54218d] sm:text-2xl">MEG MARKET</strong><small className="text-[10px] font-semibold text-[#8765a9] sm:text-xs">Market of Pi Network</small></span>
          </Link>
          <div className="order-3 relative w-full lg:order-2 lg:max-w-xl lg:flex-1">
            <Search className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7b55a5]"/>
            <Input value={search} onChange={event => setSearch(event.target.value)} placeholder="جست‌وجو در محصولات، دسته‌بندی‌ها و توضیحات..." className="h-12 rounded-full border-[#e5d9f1] bg-[#fbf9fe] pr-11 text-sm focus-visible:ring-[#7135b1]"/>
          </div>
          <div className="order-2 flex items-center gap-2 lg:order-3">
            <LanguageSwitcher/>
            <Link href="/messages"><Button variant="outline" size="icon" className="rounded-full border-violet-100 text-[#60299a]" aria-label="پیام‌ها"><MessageCircle className="h-4 w-4"/></Button></Link>
            <Link href="/sell"><Button className="rounded-full bg-[#61269b] px-4 text-white shadow-md shadow-violet-200 hover:bg-[#4d1c80]"><Plus className="ml-1 h-4 w-4"/> ثبت آگهی</Button></Link>
          </div>
        </div>
        <nav className="mx-auto hidden max-w-7xl items-center gap-8 px-4 pb-3 text-sm font-semibold text-[#4c3267] md:flex">
          <Link href="/categories" className="hover:text-[#7b35b7]">دسته‌بندی‌ها</Link>
          <Link href="/products" className="hover:text-[#7b35b7]">همه آگهی‌ها</Link>
          <Link href="/my-listings" className="hover:text-[#7b35b7]">آگهی‌های من</Link>
          <Link href="/wallet" className="hover:text-[#7b35b7]">کیف پول Pi</Link>
          <Link href="/profile" className="hover:text-[#7b35b7]">حساب کاربری</Link>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-3 pt-4 sm:px-4 sm:pt-6">
        <section className="meg-hero relative isolate overflow-hidden rounded-[1.6rem] px-6 py-10 text-white shadow-xl shadow-violet-200/60 sm:px-10 sm:py-14 lg:px-16">
          <div className="meg-orb meg-orb-one"/>
          <div className="meg-orb meg-orb-two"/>
          <div className="relative z-10 grid items-center gap-8 md:grid-cols-[1.15fr_.85fr]">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#ffe28a]"><Zap className="h-4 w-4"/> بازار خرید و فروش جامعه Pi</div>
              <h1 className="text-3xl font-black leading-[1.45] sm:text-4xl lg:text-5xl">خرید و فروش آسان <span className="text-[#ffd04f]">در بازار من</span></h1>
              <p className="mt-4 max-w-xl text-sm leading-8 text-white/85 sm:text-base">با MEG MARKET کالاهای موردنیازت را پیدا کن، یا آگهی خودت را ثبت کن و به دیگران معرفی کن.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/products"><Button className="h-12 rounded-full bg-gradient-to-l from-[#ffcf4d] to-[#f7b92c] px-7 font-bold text-[#3d205d] hover:brightness-105">مشاهده آگهی‌ها <ArrowLeft className="mr-2 h-4 w-4"/></Button></Link>
                <Link href="/sell"><Button variant="outline" className="h-12 rounded-full border-white/40 bg-white/10 px-7 text-white hover:bg-white/20">ثبت آگهی رایگان <Plus className="mr-2 h-4 w-4"/></Button></Link>
              </div>
            </div>
            <div className="relative mx-auto flex h-48 w-48 items-center justify-center sm:h-60 sm:w-60">
              <div className="absolute inset-0 rounded-full border border-[#ffd45c]/30 shadow-[0_0_70px_rgba(255,198,54,.22)]"/>
              <div className="absolute inset-5 rounded-full border border-dashed border-white/30"/>
              <div className="meg-hero-coin">π</div>
              <span className="absolute -right-2 top-7 h-3 w-3 rounded-full bg-[#ffd45c] shadow-[0_0_20px_#ffd45c]"/>
              <span className="absolute bottom-8 -left-1 h-2 w-2 rounded-full bg-fuchsia-300 shadow-[0_0_18px_#f0abfc]"/>
            </div>
          </div>
          <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#ffd45c]/80 to-transparent"/>
        </section>

        <section className="mt-8">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-extrabold text-[#43205f] sm:text-xl">دسته‌بندی کالاها</h2><Link href="/categories" className="flex items-center gap-1 text-sm font-bold text-[#7135a9]">همه دسته‌ها <ArrowUpLeft className="h-4 w-4"/></Link></div>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-9">
            {categories.map(({slug,label,icon:Icon}, index) => <Link key={slug} href={"/products?category="+slug} className={`meg-category group flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition-all hover:-translate-y-1 hover:shadow-lg ${index===0 ? "meg-category-featured" : ""}`}><Icon className={`h-7 w-7 ${index===0 ? "text-white" : "text-[#7135a9]"}`}/><span className="text-xs font-bold leading-5 sm:text-sm">{label}</span></Link>)}
          </div>
        </section>

        <section className="mt-9">
          <div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2"><Star className="h-5 w-5 fill-[#e7b43a] text-[#c58d16]"/><h2 className="text-lg font-extrabold text-[#43205f] sm:text-xl">{search ? "نتایج جست‌وجو" : "آگهی‌های جدید"}</h2></div><Link href="/products" className="flex items-center gap-1 text-sm font-bold text-[#7135a9]">مشاهده همه <ArrowUpLeft className="h-4 w-4"/></Link></div>
          {loading ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{Array.from({length:4}).map((_,i)=><div key={i} className="h-64 animate-pulse rounded-2xl bg-violet-100/70"/>)}</div> :
            visibleProducts.length===0 ? <div className="rounded-3xl border border-dashed border-[#d9c6eb] bg-white px-5 py-12 text-center shadow-sm"><div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3eafa] text-[#7135a9]"><ShoppingBag className="h-7 w-7"/></div><h3 className="font-bold text-[#43205f]">{search ? "آگهی‌ای با این عبارت پیدا نشد" : "هنوز آگهی فعالی ثبت نشده است"}</h3><p className="mt-2 text-sm text-muted-foreground">{search ? "عبارت دیگری را امتحان کن." : "اولین نفر باش که کالایش را در MEG MARKET معرفی می‌کند."}</p><Link href="/sell"><Button className="mt-5 rounded-full bg-[#61269b] hover:bg-[#4d1c80]"><Plus className="ml-1 h-4 w-4"/> ثبت اولین آگهی</Button></Link></div> :
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">{visibleProducts.map(product=><Link key={product.id} href={"/product/"+product.id} className="group"><Card className="meg-product-card h-full overflow-hidden rounded-2xl border-[#eee5f6] transition-all hover:-translate-y-1 hover:shadow-xl"><CardContent className="p-0"><div className="relative aspect-[1.15/1] bg-[#f4eff9]">{product.image_urls?.[0] ? <img src={product.image_urls[0]} alt={product.title} className="h-full w-full object-cover transition-transform group-hover:scale-105"/> : <div className="flex h-full items-center justify-center text-5xl">📦</div>}<span className="absolute right-2 top-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-extrabold text-[#652b9b] shadow-sm">{product.currency_code || "Pi"}</span><span className="absolute left-2 top-2 rounded-full bg-white/90 p-2 text-[#7a52a1]"><Heart className="h-4 w-4"/></span></div><div className="p-3"><h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-[#352044]">{product.title}</h3><p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground"><MapPin className="h-3 w-3"/>{product.location || "بدون موقعیت"}</p><p className="mt-3 font-black text-[#6a2ca1]">{money(Number(product.price))} <span className="text-xs">π</span></p><div className="mt-3 rounded-xl bg-[#6a2ca1] py-2 text-center text-xs font-bold text-white transition-colors group-hover:bg-[#4d1c80]">مشاهده آگهی</div></div></CardContent></Card></Link>)}</div>}
        </section>

        <section className="mt-9 grid gap-3 rounded-3xl border border-[#eadcf5] bg-gradient-to-l from-[#f7f0fc] to-white p-5 sm:grid-cols-3 sm:items-center sm:p-7">
          <div className="flex items-center gap-3 sm:col-span-2"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#61269b] text-2xl font-black text-[#ffd45c]">π</div><div><h3 className="font-extrabold text-[#43205f]">بازار جامعه Pi، با هویت مستقل MEG</h3><p className="mt-1 text-xs leading-6 text-muted-foreground">محیطی برای معرفی کالاها و ارتباط مستقیم خریدار و فروشنده.</p></div></div>
          <div className="flex flex-wrap gap-2 sm:justify-end"><span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-semibold text-[#61308d]"><ShieldCheck className="h-4 w-4"/> حساب کاربری امن</span><span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-2 text-xs font-semibold text-[#61308d]"><Heart className="h-4 w-4"/> بازار کاربران</span></div>
        </section>
      </div>

      <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-violet-100 bg-white/95 px-3 py-2 shadow-[0_-8px_24px_rgba(66,32,95,.08)] backdrop-blur md:hidden"><div className="mx-auto flex max-w-lg items-center justify-around">
        <Link href="/" className="flex flex-col items-center gap-1 text-[#64299b]"><Home className="h-5 w-5"/><span className="text-[10px] font-bold">{t("home")}</span></Link>
        <Link href="/categories" className="flex flex-col items-center gap-1 text-[#806b92]"><Grid3X3 className="h-5 w-5"/><span className="text-[10px]">{t("categories")}</span></Link>
        <Link href="/sell" className="flex flex-col items-center gap-1 text-[#806b92]"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#64299b] text-white"><Plus className="h-5 w-5"/></span><span className="text-[10px]">{t("sell")}</span></Link>
        <Link href="/wallet" className="flex flex-col items-center gap-1 text-[#806b92]"><Wallet className="h-5 w-5"/><span className="text-[10px]">{t("wallet")}</span></Link>
        <Link href="/profile" className="flex flex-col items-center gap-1 text-[#806b92]"><UserRound className="h-5 w-5"/><span className="text-[10px]">{t("profile")}</span></Link>
      </div></nav>
    </main>
  )
}
