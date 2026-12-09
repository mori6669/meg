"use client"

import { useEffect, useMemo, useState } from "react"
import { Search, Plus, Wallet, User, Home, Grid3X3, MessageCircle } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"
import { productRequest, type Product } from "@/lib/product-client"

export default function HomePage() {
  const { t } = useLanguage()
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState("")
  useEffect(() => {
    productRequest("/api/products").then(async response => {
      if (!response.ok) return
      const data = await response.json()
      setProducts(data.products || [])
    }).catch(() => undefined)
  }, [])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase()
    return products.filter(product => !query || (product.title + " " + product.description + " " + product.category).toLowerCase().includes(query)).slice(0, 8)
  }, [products, search])

  const categories = [
    { name: "electronics", label: t("electronics"), icon: "📱" },
    { name: "fashion", label: t("fashion"), icon: "👕" },
    { name: "home", label: t("homeGoods"), icon: "🏠" },
    { name: "sports", label: t("sports"), icon: "⚽" },
    { name: "books", label: t("books"), icon: "📚" },
    { name: "toys", label: t("toys"), icon: "🧸" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-yellow-400 to-orange-500"><span className="text-sm font-bold text-white">π</span></div><h1 className="text-xl font-bold">MEG Market</h1></div>
          <div className="flex items-center gap-2"><LanguageSwitcher /><Link href="/messages"><Button variant="outline" size="sm" aria-label="Messages"><MessageCircle className="h-4 w-4"/></Button></Link><Link href="/wallet"><Button variant="outline" size="sm" className="flex items-center gap-1 bg-transparent"><Wallet className="h-4 w-4"/><span className="text-sm">Pi</span></Button></Link></div>
        </div>
      </header>

      <div className="px-4 py-4"><div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={search} onChange={event=>setSearch(event.target.value)} placeholder={t("search")} className="rounded-full py-3 pl-10 pr-4"/></div></div>

      <section className="mb-6 px-4">
        <h2 className="mb-3 text-lg font-semibold">{t("categories")}</h2>
        <div className="grid grid-cols-3 gap-3">
          {categories.map(category=><Link key={category.name} href={"/products?category="+category.name}><Card className="transition-shadow hover:shadow-md"><CardContent className="p-4 text-center"><div className="mb-2 text-2xl">{category.icon}</div><h3 className="text-sm font-medium">{category.label}</h3></CardContent></Card></Link>)}
        </div>
      </section>

      <section className="mb-20 px-4">
        <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{t("featured")}</h2><Link href="/products"><Button variant="ghost" size="sm">{t("viewAll")}</Button></Link></div>
        {visibleProducts.length===0?<div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{search ? (t("search") + " · 0") : (t("sellItem") + " ·") } <Link className="font-semibold text-primary" href="/sell">{t("sell")}</Link></div>:<div className="grid grid-cols-2 gap-3">{visibleProducts.map(product=><Link key={product.id} href={"/product/"+product.id}><Card className="overflow-hidden transition-shadow hover:shadow-md"><CardContent className="p-0"><div className="relative aspect-square bg-muted">{product.image_urls?.[0]?<img src={product.image_urls[0]} alt={product.title} className="h-full w-full object-cover"/>:<div className="flex h-full items-center justify-center text-4xl">📦</div>}<Badge className="absolute right-2 top-2 bg-yellow-500 text-black">{product.price} π</Badge></div><div className="p-3"><h3 className="mb-1 line-clamp-2 text-sm font-medium">{product.title}</h3><p className="text-xs text-muted-foreground">{product.category}</p></div></CardContent></Card></Link>)}</div>}
      </section>

      <nav className="fixed bottom-0 left-0 right-0 border-t bg-background px-4 py-2"><div className="flex items-center justify-around">
        <Link href="/" className="flex flex-col items-center space-y-1 text-primary"><Home className="h-5 w-5"/><span className="text-xs">{t("home")}</span></Link>
        <Link href="/categories" className="flex flex-col items-center space-y-1 text-muted-foreground"><Grid3X3 className="h-5 w-5"/><span className="text-xs">{t("categories")}</span></Link>
        <Link href="/sell" className="flex flex-col items-center space-y-1 text-muted-foreground"><div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary"><Plus className="h-4 w-4 text-primary-foreground"/></div><span className="text-xs">{t("sell")}</span></Link>
        <Link href="/wallet" className="flex flex-col items-center space-y-1 text-muted-foreground"><Wallet className="h-5 w-5"/><span className="text-xs">{t("wallet")}</span></Link>
        <Link href="/profile" className="flex flex-col items-center space-y-1 text-muted-foreground"><User className="h-5 w-5"/><span className="text-xs">{t("profile")}</span></Link>
      </div></nav>
    </div>
  )
}
