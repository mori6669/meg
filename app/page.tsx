"use client"

import { Search, Plus, Wallet, User, Home, Grid3X3 } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

export default function HomePage() {
  const { t } = useLanguage()
  const featuredProducts = [
    {
      id: 1,
      title: "iPhone 14 Pro",
      price: "850",
      image: "/placeholder.svg?height=200&width=200",
      seller: "TechDealer",
      category: "Electronics",
    },
    {
      id: 2,
      title: "Nike Air Max",
      price: "120",
      image: "/placeholder.svg?height=200&width=200",
      seller: "SneakerHub",
      category: "Fashion",
    },
    {
      id: 3,
      title: "MacBook Air M2",
      price: "1200",
      image: "/placeholder.svg?height=200&width=200",
      seller: "AppleStore",
      category: "Electronics",
    },
    {
      id: 4,
      title: "Gaming Chair",
      price: "250",
      image: "/placeholder.svg?height=200&width=200",
      seller: "GameSetup",
      category: "Furniture",
    },
  ]

  const categories = [
    { name: "electronics", label: t("electronics"), icon: "📱", count: 1250 },
    { name: "fashion", label: t("fashion"), icon: "👕", count: 890 },
    { name: "home", label: t("homeGoods"), icon: "🏠", count: 650 },
    { name: "sports", label: t("sports"), icon: "⚽", count: 420 },
    { name: "books", label: t("books"), icon: "📚", count: 380 },
    { name: "toys", label: t("toys"), icon: "🧸", count: 290 },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">π</span>
            </div>
            <h1 className="text-xl font-bold">MEG Market</h1>
          </div>
          <div className="flex items-center gap-2"><LanguageSwitcher />
          <Link href="/wallet">
            <Button variant="outline" size="sm" className="flex items-center space-x-1 bg-transparent">
              <Wallet className="w-4 h-4" />
              <span className="text-sm">1,250 π</span>
            </Button>
          </Link></div>
        </div>
      </header>

      {/* Search Bar */}
      <div className="px-4 py-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input placeholder={t("search")} className="pl-10 pr-4 py-3 rounded-full" />
        </div>
      </div>

      {/* Categories */}
      <div className="px-4 mb-6">
        <h2 className="text-lg font-semibold mb-3">{t("categories")}</h2>
        <div className="grid grid-cols-3 gap-3">
          {categories.map((category, index) => (
            <Link key={index} href={`/category/${category.name.toLowerCase()}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-4 text-center">
                  <div className="text-2xl mb-2">{category.icon}</div>
                  <h3 className="font-medium text-sm">{category.label}</h3>
                  <p className="text-xs text-muted-foreground">{category.count} items</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Featured Products */}
      <div className="px-4 mb-20">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{t("featured")}</h2>
          <Link href="/products">
            <Button variant="ghost" size="sm">
              {t("viewAll")}
            </Button>
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {featuredProducts.map((product) => (
            <Link key={product.id} href={`/product/${product.id}`}>
              <Card className="hover:shadow-md transition-shadow">
                <CardContent className="p-0">
                  <div className="aspect-square relative">
                    <Image
                      src={product.image || "/placeholder.svg"}
                      alt={product.title}
                      fill
                      className="object-cover rounded-t-lg"
                    />
                    <Badge className="absolute top-2 right-2 bg-yellow-500 text-black">{product.price} π</Badge>
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm line-clamp-2 mb-1">{product.title}</h3>
                    <p className="text-xs text-muted-foreground">{t("by")} {product.seller}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t px-4 py-2">
        <div className="flex items-center justify-around">
          <Link href="/" className="flex flex-col items-center space-y-1 text-primary">
            <Home className="w-5 h-5" />
            <span className="text-xs">{t("home")}</span>
          </Link>
          <Link href="/categories" className="flex flex-col items-center space-y-1 text-muted-foreground">
            <Grid3X3 className="w-5 h-5" />
            <span className="text-xs">{t("categories")}</span>
          </Link>
          <Link href="/sell" className="flex flex-col items-center space-y-1 text-muted-foreground">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Plus className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-xs">{t("sell")}</span>
          </Link>
          <Link href="/wallet" className="flex flex-col items-center space-y-1 text-muted-foreground">
            <Wallet className="w-5 h-5" />
            <span className="text-xs">{t("wallet")}</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center space-y-1 text-muted-foreground">
            <User className="w-5 h-5" />
            <span className="text-xs">{t("profile")}</span>
          </Link>
        </div>
      </nav>
    </div>
  )
}
