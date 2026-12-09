"use client"

import { useEffect, useState } from "react"
import { ArrowLeft, Package, MessageCircle, Wallet, Grid3X3, LogOut, Loader2, Mail, ShieldCheck, ShieldAlert } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"
import { productRequest } from "@/lib/product-client"

type Profile = {
  id: string
  email: string | null
  display_name: string | null
  avatar_url: string | null
  created_at: string | null
  email_verified: boolean
}

const labels = {
  fa: { loading: "در حال دریافت اطلاعات حساب...", error: "دریافت پروفایل ناموفق بود.", login: "برای مشاهده پروفایل وارد حساب شوید.", listings: "آگهی‌های من", messages: "پیام‌ها", wallet: "کیف پول", categories: "دسته‌بندی‌ها", signOut: "خروج از حساب", member: "عضویت از", verified: "ایمیل تأیید شده", unverified: "ایمیل هنوز تأیید نشده", noName: "کاربر MEG", back: "خانه", retry: "تلاش دوباره" },
  en: { loading: "Loading account...", error: "Could not load profile.", login: "Sign in to view your profile.", listings: "My listings", messages: "Messages", wallet: "Wallet", categories: "Categories", signOut: "Sign out", member: "Member since", verified: "Email verified", unverified: "Email not verified", noName: "MEG member", back: "Home", retry: "Try again" },
  ar: { loading: "جارٍ تحميل الحساب...", error: "تعذر تحميل الملف الشخصي.", login: "سجّل الدخول لعرض ملفك الشخصي.", listings: "إعلاناتي", messages: "الرسائل", wallet: "المحفظة", categories: "الفئات", signOut: "تسجيل الخروج", member: "عضو منذ", verified: "البريد الإلكتروني موثّق", unverified: "البريد الإلكتروني غير موثّق", noName: "عضو MEG", back: "الرئيسية", retry: "إعادة المحاولة" },
  de: { loading: "Konto wird geladen...", error: "Profil konnte nicht geladen werden.", login: "Bitte anmelden, um das Profil zu sehen.", listings: "Meine Anzeigen", messages: "Nachrichten", wallet: "Wallet", categories: "Kategorien", signOut: "Abmelden", member: "Mitglied seit", verified: "E-Mail bestätigt", unverified: "E-Mail nicht bestätigt", noName: "MEG-Mitglied", back: "Startseite", retry: "Erneut versuchen" },
 zh:{loading:"正在加载账户...",error:"无法加载个人资料。",login:"请登录以查看个人资料。",listings:"我的商品",messages:"消息",wallet:"钱包",categories:"商品分类",signOut:"退出登录",member:"加入时间",verified:"邮箱已验证",unverified:"邮箱尚未验证",noName:"MEG 用户",back:"首页",retry:"重试"}
} as const

export default function ProfilePage() {
  const { locale, dir } = useLanguage()
  const t = labels[locale]
  const router = useRouter()
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function loadProfile() {
    setLoading(true)
    setError("")
    try {
      const response = await productRequest("/api/profile")
      const data = await response.json()
      if (response.status === 401) {
        router.replace("/login")
        return
      }
      if (!response.ok) throw new Error(data.error || t.error)
      setProfile(data.profile)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t.error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void loadProfile() }, [])

  async function signOut() {
    await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" })
    router.replace("/login")
    router.refresh()
  }

  const menuItems = [
    { icon: Package, label: t.listings, href: "/my-listings" },
    { icon: MessageCircle, label: t.messages, href: "/messages" },
    { icon: Wallet, label: t.wallet, href: "/wallet" },
    { icon: Grid3X3, label: t.categories, href: "/categories" },
  ]

  const displayName = profile?.display_name || profile?.email?.split("@")[0] || t.noName
  const joined = profile?.created_at
    ? new Date(profile.created_at).toLocaleDateString(locale === "fa" ? "fa-IR" : locale, { year: "numeric", month: "long" })
    : null

  return (
    <main dir={dir} className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b bg-background px-4 py-3">
        <Link href="/" className="inline-flex items-center gap-2 text-sm"><ArrowLeft className="h-4 w-4" />{t.back}</Link>
        <LanguageSwitcher />
      </header>
      <div className="mx-auto max-w-2xl px-4 py-8">
        {loading ? <div className="flex items-center justify-center gap-2 py-16 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" />{t.loading}</div>
          : error ? <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">{error}<Button onClick={() => void loadProfile()} variant="outline" className="mt-4 block">{t.retry}</Button></div>
          : profile ? <>
            <section className="mb-7 text-center">
              <Avatar className="mx-auto mb-4 h-24 w-24">
                {profile.avatar_url && <AvatarImage src={profile.avatar_url} alt={displayName} />}
                <AvatarFallback className="text-2xl">{displayName.slice(0, 2).toUpperCase()}</AvatarFallback>
              </Avatar>
              <h1 className="text-xl font-bold">{displayName}</h1>
              {profile.email && <p className="mt-1 text-sm text-muted-foreground">{profile.email}</p>}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5">
                  {profile.email_verified ? <ShieldCheck className="h-4 w-4 text-green-600" /> : <ShieldAlert className="h-4 w-4 text-amber-600" />}
                  {profile.email_verified ? t.verified : t.unverified}
                </span>
                {joined && <span className="rounded-full border px-3 py-1.5">{t.member}: {joined}</span>}
              </div>
            </section>
            <section className="space-y-2">
              {menuItems.map(item => <Link key={item.href} href={item.href}>
                <Card className="transition hover:shadow-sm"><CardContent className="flex items-center gap-3 p-4"><item.icon className="h-5 w-5 text-muted-foreground" /><span className="font-medium">{item.label}</span><span className="ms-auto text-muted-foreground">‹</span></CardContent></Card>
              </Link>)}
            </section>
            <Button onClick={() => void signOut()} variant="outline" className="mt-6 w-full text-red-600">{t.signOut}<LogOut className="ms-2 h-4 w-4" /></Button>
          </> : <p className="py-12 text-center text-sm text-muted-foreground">{t.login}</p>}
      </div>
    </main>
  )
}
