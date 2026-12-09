"use client"

import { Languages } from "lucide-react"
import { useLanguage, type Locale } from "@/components/language-provider"

export function LanguageSwitcher() {
  const { locale, t, setLocale } = useLanguage()

  return (
    <label className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-2 text-sm">
      <Languages className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{t("language")}</span>
      <select
        aria-label={t("language")}
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        className="max-w-[112px] bg-transparent outline-none"
      >
        <option value="fa">{t("persian")}</option>
        <option value="en">{t("english")}</option>
        <option value="ar">{t("arabic")}</option>
        <option value="de">{t("german")}</option>
        <option value="zh">{t("chinese")}</option>
        <option value="zh">{t("chinese")}</option>
      </select>
    </label>
  )
}
