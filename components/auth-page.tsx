"use client"

import { useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, Store, UserRound, ShieldCheck } from "lucide-react"
import { useLanguage } from "@/components/language-provider"
import { LanguageSwitcher } from "@/components/language-switcher"

type AuthMode = "login" | "register"

const copy = {
  fa: {
    login: "ورود به حساب", register: "ایجاد حساب کاربری", welcome: "به MEG Market خوش آمدید",
    intro: "برای خرید و فروش آسان‌تر وارد حساب خود شوید.", name: "نام کامل", email: "آدرس ایمیل",
    password: "رمز عبور", confirm: "تکرار رمز عبور", forgot: "رمز عبور را فراموش کرده‌اید؟",
    submitLogin: "ورود", submitRegister: "ثبت‌نام", noAccount: "حساب کاربری ندارید؟",
    hasAccount: "قبلاً ثبت‌نام کرده‌اید؟", create: "ایجاد حساب", goLogin: "ورود به حساب",
    secure: "اطلاعات شما با امنیت محافظت می‌شود", notice: "فرم‌ها آماده‌اند؛ برای فعال شدن ورود و ثبت‌نام واقعی باید سرویس احراز هویت متصل شود.",
    mismatch: "رمز عبور و تکرار آن یکسان نیست.", required: "لطفاً همه فیلدهای ضروری را تکمیل کنید."
  },
  en: {
    login: "Sign in", register: "Create an account", welcome: "Welcome to MEG Market",
    intro: "Sign in to enjoy a simpler way to buy and sell.", name: "Full name", email: "Email address",
    password: "Password", confirm: "Confirm password", forgot: "Forgot password?",
    submitLogin: "Sign in", submitRegister: "Create account", noAccount: "Don't have an account?",
    hasAccount: "Already registered?", create: "Sign up", goLogin: "Sign in",
    secure: "Your information is protected", notice: "The forms are ready. Connect an authentication provider to enable real sign-in and registration.",
    mismatch: "Passwords do not match.", required: "Please complete all required fields."
  },
  ar: {
    login: "تسجيل الدخول", register: "إنشاء حساب", welcome: "مرحباً بك في MEG Market",
    intro: "سجّل الدخول لتجربة أسهل في البيع والشراء.", name: "الاسم الكامل", email: "البريد الإلكتروني",
    password: "كلمة المرور", confirm: "تأكيد كلمة المرور", forgot: "هل نسيت كلمة المرور؟",
    submitLogin: "دخول", submitRegister: "إنشاء الحساب", noAccount: "ليس لديك حساب؟",
    hasAccount: "لديك حساب بالفعل؟", create: "إنشاء حساب", goLogin: "تسجيل الدخول",
    secure: "نحافظ على حماية معلوماتك", notice: "النماذج جاهزة. يلزم ربط خدمة مصادقة لتفعيل الدخول والتسجيل الفعلي.",
    mismatch: "كلمتا المرور غير متطابقتين.", required: "يرجى إكمال جميع الحقول المطلوبة."
  },
  de: {
    login: "Anmelden", register: "Konto erstellen", welcome: "Willkommen bei MEG Market",
    intro: "Melden Sie sich an und kaufen oder verkaufen Sie einfacher.", name: "Vollständiger Name", email: "E-Mail-Adresse",
    password: "Passwort", confirm: "Passwort bestätigen", forgot: "Passwort vergessen?",
    submitLogin: "Anmelden", submitRegister: "Konto erstellen", noAccount: "Noch kein Konto?",
    hasAccount: "Bereits registriert?", create: "Registrieren", goLogin: "Anmelden",
    secure: "Ihre Daten werden geschützt", notice: "Die Formulare sind bereit. Für echte Anmeldung und Registrierung muss ein Authentifizierungsdienst verbunden werden.",
    mismatch: "Die Passwörter stimmen nicht überein.", required: "Bitte füllen Sie alle Pflichtfelder aus."
  }
} as const

export function AuthPage({ mode }: { mode: AuthMode }) {
  const { locale, dir } = useLanguage()
  const t = copy[locale]
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState("")
  const isRegister = mode === "register"

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get("name") ?? "").trim()
    const email = String(form.get("email") ?? "").trim()
    const password = String(form.get("password") ?? "")
    const confirm = String(form.get("confirm") ?? "")

    if (!email || !password || (isRegister && !name)) {
      setMessage(t.required)
      return
    }
    if (isRegister && password !== confirm) {
      setMessage(t.mismatch)
      return
    }
    setMessage(t.notice)
  }

  return (
    <main dir={dir} className="min-h-screen bg-slate-50 px-4 py-6 text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 rounded-xl px-2 py-2 text-sm font-medium text-slate-600 transition hover:bg-white hover:text-slate-950">
          <ArrowLeft className="h-4 w-4" />
          <span>{locale === "fa" ? "بازگشت به بازار" : locale === "ar" ? "العودة إلى السوق" : locale === "de" ? "Zurück zum Markt" : "Back to marketplace"}</span>
        </Link>
        <LanguageSwitcher />
      </div>

      <div className="mx-auto grid min-h-[calc(100vh-100px)] w-full max-w-6xl items-center gap-10 py-8 lg:grid-cols-2">
        <section className="hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-10 text-white shadow-xl lg:flex lg:min-h-[560px] lg:flex-col lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10"><Store className="h-6 w-6" /></div>
            <span className="text-2xl font-bold tracking-tight">MEG Market</span>
          </div>
          <div>
            <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10"><ShieldCheck className="h-8 w-8" /></div>
            <h1 className="max-w-md text-4xl font-bold leading-tight">{t.welcome}</h1>
            <p className="mt-4 max-w-md text-base leading-8 text-slate-300">{t.intro}</p>
          </div>
          <p className="text-sm text-slate-400">{t.secure}</p>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white"><Store className="h-7 w-7" /></div>
            <p className="text-xl font-bold">MEG Market</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-7">
              <p className="mb-2 text-sm font-semibold text-indigo-600">MEG MARKET</p>
              <h2 className="text-2xl font-bold">{isRegister ? t.register : t.login}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{t.intro}</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {isRegister && (
                <div>
                  <label htmlFor="name" className="mb-2 block text-sm font-medium">{t.name}</label>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input id="name" name="name" type="text" autoComplete="name" required className="h-12 w-full rounded-xl border border-slate-200 bg-white ps-10 pe-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" placeholder={t.name} />
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium">{t.email}</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input id="email" name="email" type="email" autoComplete="email" required className="h-12 w-full rounded-xl border border-slate-200 bg-white ps-10 pe-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" placeholder="name@example.com" />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label htmlFor="password" className="text-sm font-medium">{t.password}</label>
                  {!isRegister && <button type="button" onClick={() => setMessage(t.notice)} className="text-xs font-medium text-indigo-600 hover:text-indigo-700">{t.forgot}</button>}
                </div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} minLength={8} required className="h-12 w-full rounded-xl border border-slate-200 bg-white ps-10 pe-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" placeholder="••••••••" />
                  <button type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute end-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label htmlFor="confirm" className="mb-2 block text-sm font-medium">{t.confirm}</label>
                  <div className="relative">
                    <LockKeyhole className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input id="confirm" name="confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required className="h-12 w-full rounded-xl border border-slate-200 bg-white ps-10 pe-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10" placeholder="••••••••" />
                  </div>
                </div>
              )}

              {message && <p role="status" className="rounded-xl bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">{message}</p>}

              <button type="submit" className="h-12 w-full rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20">
                {isRegister ? t.submitRegister : t.submitLogin}
              </button>
            </form>

            <div className="mt-7 border-t border-slate-100 pt-6 text-center text-sm text-slate-600">
              {isRegister ? t.hasAccount : t.noAccount}{" "}
              <Link href={isRegister ? "/login" : "/register"} className="font-semibold text-indigo-600 hover:text-indigo-700">
                {isRegister ? t.goLogin : t.create}
              </Link>
            </div>
          </div>
          <p className="mt-5 text-center text-xs leading-6 text-slate-400">{t.secure}</p>
        </section>
      </div>
    </main>
  )
}
