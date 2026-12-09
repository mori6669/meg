"use client"

import { ArrowLeft, Settings, Star, Package, Heart, MessageCircle, Shield, ChevronRight } from "lucide-react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

export default function ProfilePage() {
  const { t } = useLanguage()
  const router = useRouter()
  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" })
    router.replace("/login")
    router.refresh()
  }
  const userStats = {
    rating: 4.9,
    totalSales: 47,
    totalPurchases: 23,
    memberSince: "Jan 2024",
  }

  const menuItems = [
    { icon: Package, label: "myListings", count: 12, href: "/my-listings" },
    { icon: Heart, label: "favorites", count: 8, href: "/favorites" },
    { icon: MessageCircle, label: "messages", count: 3, href: "/messages" },
    { icon: Star, label: "reviews", count: 47, href: "/reviews" },
    { icon: Shield, label: "safety", href: "/safety" },
    { icon: Settings, label: "settings", href: "/settings" },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background border-b px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2"><h1 className="text-lg font-semibold">{t("profile")}</h1><LanguageSwitcher /></div>
          <Link href="/settings">
            <Button variant="ghost" size="icon">
              <Settings className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Profile Header */}
      <div className="p-6 text-center">
        <Avatar className="w-24 h-24 mx-auto mb-4">
          <AvatarImage src="/placeholder.svg?height=96&width=96" />
          <AvatarFallback className="text-2xl">JD</AvatarFallback>
        </Avatar>
        <h2 className="text-xl font-semibold mb-1">John Doe</h2>
        <p className="text-muted-foreground mb-3">@johndoe_trader</p>

        <div className="flex items-center justify-center space-x-1 mb-4">
          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
          <span className="font-medium">{userStats.rating}</span>
          <span className="text-muted-foreground">({userStats.totalSales} reviews)</span>
        </div>

        <div className="flex justify-center space-x-6 text-center">
          <div>
            <div className="text-xl font-bold text-green-600">{userStats.totalSales}</div>
            <div className="text-xs text-muted-foreground">Sales</div>
          </div>
          <div>
            <div className="text-xl font-bold text-blue-600">{userStats.totalPurchases}</div>
            <div className="text-xs text-muted-foreground">Purchases</div>
          </div>
          <div>
            <div className="text-xl font-bold text-purple-600">1,250π</div>
            <div className="text-xs text-muted-foreground">Earned</div>
          </div>
        </div>
      </div>

      {/* Verification Status */}
      <div className="px-4 mb-6">
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-green-600" />
              <div>
                <h3 className="font-medium text-green-900">{t("verifiedSeller")}</h3>
                <p className="text-sm text-green-700">{t("memberSince")} {userStats.memberSince}</p>
              </div>
              <Badge className="ml-auto bg-green-100 text-green-800">{t("verified")}</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Menu Items */}
      <div className="px-4 space-y-2 mb-20">
        {menuItems.map((item, index) => (
          <div key={index}>
            <Link href={item.href}>
              <Card className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <item.icon className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium">{t(item.label)}</span>
                      {item.count && (
                        <Badge variant="secondary" className="text-xs">
                          {item.count}
                        </Badge>
                      )}
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </div>
                </CardContent>
              </Card>
            </Link>
            {index < menuItems.length - 1 && <div className="h-1"></div>}
          </div>
        ))}
      </div>

      {/* Logout Button */}
      <div className="px-4 mb-20">
        <Button onClick={() => void signOut()} variant="outline" className="w-full text-red-600 border-red-200 hover:bg-red-50 bg-transparent">
          خروج از حساب
        </Button>
      </div>

      {/* Bottom Navigation Spacer */}
      <div className="h-20"></div>
    </div>
  )
}
