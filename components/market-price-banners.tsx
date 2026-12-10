"use client"

import { useEffect, useState } from "react"
import { Activity, Clock3, RefreshCw, TrendingDown, TrendingUp, Globe2 } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

type MarketPrice = {
  priceUsd: number
  change24h: number | null
  lastUpdatedAt: number | null
  exchangeRates?: Record<string, number>
  ratesUpdatedAt?: number | null
  source: string
}

const GCV_REFERENCE_USD = 314159

const countries = [
  { code: "DE", name: "آلمان", currency: "EUR" }, { code: "IR", name: "ایران", currency: "IRR" },
  { code: "US", name: "آمریکا", currency: "USD" }, { code: "GB", name: "بریتانیا", currency: "GBP" },
  { code: "CN", name: "چین", currency: "CNY" }, { code: "AE", name: "امارات", currency: "AED" },
  { code: "TR", name: "ترکیه", currency: "TRY" }, { code: "IN", name: "هند", currency: "INR" },
  { code: "PK", name: "پاکستان", currency: "PKR" }, { code: "CA", name: "کانادا", currency: "CAD" },
  { code: "AU", name: "استرالیا", currency: "AUD" }, { code: "CH", name: "سوئیس", currency: "CHF" },
  { code: "JP", name: "ژاپن", currency: "JPY" }, { code: "KR", name: "کره جنوبی", currency: "KRW" },
  { code: "BR", name: "برزیل", currency: "BRL" }, { code: "SA", name: "عربستان", currency: "SAR" },
  { code: "QA", name: "قطر", currency: "QAR" }, { code: "KW", name: "کویت", currency: "KWD" },
  { code: "IQ", name: "عراق", currency: "IQD" }, { code: "FR", name: "فرانسه", currency: "EUR" },
  { code: "IT", name: "ایتالیا", currency: "EUR" }, { code: "ES", name: "اسپانیا", currency: "EUR" },
  { code: "NL", name: "هلند", currency: "EUR" }, { code: "AT", name: "اتریش", currency: "EUR" },
  { code: "BE", name: "بلژیک", currency: "EUR" }, { code: "PL", name: "لهستان", currency: "PLN" },
  { code: "SE", name: "سوئد", currency: "SEK" }, { code: "NO", name: "نروژ", currency: "NOK" },
  { code: "DK", name: "دانمارک", currency: "DKK" }, { code: "NZ", name: "نیوزیلند", currency: "NZD" },
  { code: "ZA", name: "آفریقای جنوبی", currency: "ZAR" }, { code: "EG", name: "مصر", currency: "EGP" },
  { code: "NG", name: "نیجریه", currency: "NGN" }, { code: "MY", name: "مالزی", currency: "MYR" },
  { code: "SG", name: "سنگاپور", currency: "SGD" },
] as const

const countryByTimeZone: Record<string, string> = {
  "Europe/Berlin": "DE",
  "Europe/Tehran": "IR", "America/New_York": "US", "America/Los_Angeles": "US",
  "Europe/London": "GB", "Asia/Shanghai": "CN", "Asia/Dubai": "AE", "Europe/Istanbul": "TR", "Asia/Kolkata": "IN", "Asia/Karachi": "PK", "America/Toronto": "CA", "Australia/Sydney": "AU", "Europe/Zurich": "CH", "Asia/Tokyo": "JP", "Asia/Seoul": "KR",
}

const copy = {
  fa: {
    market: "قیمت لحظه‌ای بازار PI", marketSub: "قیمت معاملاتی بازار، تبدیل‌شده به ارز کشور",
    gcv: "ارزش مرجع پیشنهادی GCV", gcvSub: "مبنای مرجع جامعه، معادل دلاری",
    gcvLocal: "قیمت PI بر اساس GCV", gcvLocalSub: "ارزش مرجع هر ۱ PI به ارز انتخابی",
    proposed: "پیشنهادی و غیررسمی", notMarket: "GCV قیمت معاملاتی یا نرخ رسمی شبکه Pi نیست.",
    loading: "در حال دریافت قیمت...", unavailable: "قیمت فعلاً در دسترس نیست",
    updated: "آخرین به‌روزرسانی", source: "بازار: CoinGecko",
    change: "تغییر ۲۴ ساعته", reference: "برای هر ۱ PI",
    country: "کشور و واحد پول نمایش", auto: "تشخیص خودکار اولیه؛ قابل تغییر",
    fx: "نرخ تبدیل ارز: ExchangeRate-API", fxMissing: "نرخ تبدیل این ارز در دسترس نیست"
  },
  en: {
    market: "Live PI market price", marketSub: "Market price converted to the selected local currency",
    gcv: "Community-proposed GCV reference", gcvSub: "Community reference value in USD",
    gcvLocal: "PI value based on GCV", gcvLocalSub: "Reference value for 1 PI in your selected currency",
    proposed: "Proposed · unofficial", notMarket: "GCV is not a trading price or an official Pi Network rate.",
    loading: "Loading price...", unavailable: "Price temporarily unavailable",
    updated: "Last updated", source: "Market: CoinGecko",
    change: "24h change", reference: "Per 1 PI",
    country: "Country and display currency", auto: "Initially detected automatically; changeable",
    fx: "FX rates: ExchangeRate-API", fxMissing: "Exchange rate unavailable for this currency"
  },
  ar: {
    market: "سعر PI في السوق الآن", marketSub: "سعر السوق محوّل إلى عملة البلد المحدد",
    gcv: "قيمة GCV المرجعية المقترحة", gcvSub: "القيمة المرجعية للمجتمع بالدولار",
    gcvLocal: "قيمة PI وفق GCV", gcvLocalSub: "القيمة المرجعية لكل 1 PI بعملتك المختارة",
    proposed: "مقترحة · غير رسمية", notMarket: "GCV ليس سعر تداول أو سعراً رسمياً لشبكة Pi.",
    loading: "جارٍ تحميل السعر...", unavailable: "السعر غير متاح مؤقتاً",
    updated: "آخر تحديث", source: "السوق: CoinGecko",
    change: "التغيير خلال 24 ساعة", reference: "لكل 1 PI",
    country: "البلد وعملة العرض", auto: "تحديد أولي تلقائي مع إمكانية التغيير",
    fx: "أسعار الصرف: ExchangeRate-API", fxMissing: "سعر الصرف غير متاح لهذه العملة"
  },
  de: {
    market: "Aktueller PI-Marktpreis", marketSub: "Marktpreis in die gewählte Landeswährung umgerechnet",
    gcv: "Vorgeschlagener GCV-Referenzwert", gcvSub: "Community-Referenzwert in US-Dollar",
    gcvLocal: "PI-Wert nach GCV", gcvLocalSub: "Referenzwert für 1 PI in der gewählten Währung",
    proposed: "Vorgeschlagen · nicht offiziell", notMarket: "GCV ist weder Handelspreis noch offizieller Pi-Netzwerkkurs.",
    loading: "Preis wird geladen...", unavailable: "Preis vorübergehend nicht verfügbar",
    updated: "Zuletzt aktualisiert", source: "Markt: CoinGecko",
    change: "Änderung in 24 Std.", reference: "Je 1 PI",
    country: "Land und Anzeigewährung", auto: "Zunächst automatisch erkannt; änderbar",
    fx: "Wechselkurse: ExchangeRate-API", fxMissing: "Wechselkurs für diese Währung nicht verfügbar"
  },
  zh: {
    market: "PI 实时市场价格", marketSub: "换算为所选国家/地区货币的市场价格",
    gcv: "社区提议的 GCV 参考价值", gcvSub: "以美元表示的社区参考估值",
    gcvLocal: "基于 GCV 的 PI 价值", gcvLocalSub: "所选货币中每 1 PI 的参考价值",
    proposed: "社区提议 · 非官方", notMarket: "GCV 不是实际交易价格，也不是 Pi 网络官方汇率。",
    loading: "正在获取价格...", unavailable: "暂时无法获取价格",
    updated: "最后更新", source: "市场：CoinGecko",
    change: "24 小时变化", reference: "每 1 PI",
    country: "国家/地区和显示货币", auto: "初始自动识别，可手动更改",
    fx: "汇率来源：ExchangeRate-API", fxMissing: "暂时无法获取该货币汇率"
  }
} as const

export function MarketPriceBanners() {
  const { locale } = useLanguage()
  const t = copy[locale]
  const [market, setMarket] = useState<MarketPrice | null>(null)
  const [loading, setLoading] = useState(true)
  const [country, setCountry] = useState<(typeof countries)[number]["code"]>("DE")

  useEffect(() => {
    let active = true
    const saved = window.localStorage.getItem("meg-market-country")
    const apply = (code: string) => {
      if (countries.some(item => item.code === code)) {
        setCountry(code as (typeof countries)[number]["code"])
        window.localStorage.setItem("meg-market-country", code)
        window.dispatchEvent(new Event("meg-country-changed"))
        return true
      }
      return false
    }
    fetch("/api/preferences", { credentials: "same-origin", cache: "no-store" }).then(r => r.ok ? r.json() : null).then(data => {
      if (!active) return
      if (data?.preferences?.country_code && apply(data.preferences.country_code)) return
      if (saved && apply(saved)) return
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone
      const detected = countryByTimeZone[zone]
      if (detected) apply(detected)
    }).catch(() => {
      if (!active) return
      if (saved && apply(saved)) return
      const detected = countryByTimeZone[Intl.DateTimeFormat().resolvedOptions().timeZone]
      if (detected) apply(detected)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const response = await fetch("/api/market-prices", { cache: "no-store" })
        const data = await response.json()
        if (!response.ok) throw new Error("Price unavailable")
        if (active && typeof data.priceUsd === "number") setMarket(data)
      } catch {
        if (active) setMarket(null)
      } finally {
        if (active) setLoading(false)
      }
    }
    void load()
    const timer = window.setInterval(() => void load(), 60_000)
    return () => { active = false; window.clearInterval(timer) }
  }, [])

  const selectedCountry = countries.find(item => item.code === country) ?? countries[0]
  const currency = selectedCountry.currency
  const rate = market?.exchangeRates?.[currency]
  const localeTag = locale === "fa" ? "fa-IR" : locale === "zh" ? "zh-CN" : locale
  const money = (value: number) => new Intl.NumberFormat(localeTag, {
    style: "currency", currency, maximumFractionDigits: currency === "IRR" ? 0 : value < 1 ? 6 : 2,
  }).format(value)
  const marketLocal = typeof rate === "number" ? market!.priceUsd * rate : null
  const gcvLocal = typeof rate === "number" ? GCV_REFERENCE_USD * rate : null

  const updated = market?.lastUpdatedAt
    ? new Intl.DateTimeFormat(localeTag, { dateStyle: "short", timeStyle: "short" }).format(new Date(market.lastUpdatedAt * 1000))
    : null

  const onCountryChange = (value: string) => {
    if (!countries.some(item => item.code === value)) return
    setCountry(value as (typeof countries)[number]["code"])
    window.localStorage.setItem("meg-market-country", value)
    window.dispatchEvent(new Event("meg-country-changed"))
    void fetch("/api/preferences", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ country_code: value }), credentials: "same-origin" }).catch(() => undefined)
  }

  return (
    <section className="mt-5 space-y-3" aria-label="Pi and GCV price information">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-violet-100 bg-white px-3 py-2.5 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold text-[#54218d]"><Globe2 className="h-4 w-4" />{t.country}</div>
        <select value={country} onChange={event => onCountryChange(event.target.value)} aria-label={t.country}
          className="min-w-36 rounded-lg border border-violet-200 bg-[#fbf9fe] px-3 py-2 text-sm font-semibold text-[#54218d] outline-none focus:ring-2 focus:ring-violet-300">
          {countries.map(item => <option key={item.code} value={item.code}>{item.name} · {item.currency}</option>)}
        </select>
        <span className="text-[10px] text-muted-foreground">{t.auto}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <article className="meg-price-banner meg-price-market relative overflow-hidden rounded-2xl p-4 text-white shadow-lg sm:p-5">
          <div className="meg-price-shimmer" aria-hidden="true" />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold"><Activity className="h-4 w-4" />{t.market}</div>
              <p className="mt-1 text-xs text-white/75">{t.marketSub}</p>
            </div>
            <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-semibold">PI / {currency}</span>
          </div>
          <div className="relative z-10 mt-5 min-h-12">
            {loading ? <p className="animate-pulse text-sm text-white/80">{t.loading}</p> :
              marketLocal !== null ? <div className="flex flex-wrap items-end justify-between gap-2">
                <strong className="text-3xl font-black tracking-tight sm:text-4xl">{money(marketLocal)}</strong>
                {market?.change24h !== null && market?.change24h !== undefined && <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${market.change24h >= 0 ? "bg-emerald-300/20 text-emerald-100" : "bg-rose-300/20 text-rose-100"}`}>
                  {market.change24h >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  {market.change24h > 0 ? "+" : ""}{market.change24h.toFixed(2)}%
                </span>}
              </div> : <p className="text-sm text-white/85">{loading ? t.loading : market ? t.fxMissing : t.unavailable}</p>}
          </div>
          <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[10px] text-white/70">
            <span>{t.source} · {t.fx}</span>
            <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{updated ? `${t.updated}: ${updated}` : <RefreshCw className="h-3 w-3" />}</span>
          </div>
        </article>

        <article className="meg-price-banner meg-price-gcv relative overflow-hidden rounded-2xl p-4 text-[#42215f] shadow-lg sm:p-5">
          <div className="meg-price-shimmer" aria-hidden="true" />
          <div className="relative z-10 flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold"><Activity className="h-4 w-4" />{t.gcv}</div>
              <p className="mt-1 text-xs text-[#5d4771]/80">{t.gcvSub}</p>
            </div>
            <span className="rounded-full border border-[#8b5a16]/20 bg-white/45 px-2.5 py-1 text-[10px] font-bold text-[#805311]">{t.proposed}</span>
          </div>
          <div className="relative z-10 mt-5">
            <strong className="text-3xl font-black tracking-tight sm:text-4xl">{new Intl.NumberFormat(localeTag, { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(GCV_REFERENCE_USD)}</strong>
            <p className="mt-1 text-xs font-semibold text-[#674a77]">{t.reference}</p>
          </div>
          <p className="relative z-10 mt-4 border-t border-[#765020]/15 pt-3 text-[10px] leading-5 text-[#604a6d]">{t.notMarket}</p>
        </article>
      </div>

      <article className="meg-price-banner meg-price-gcv relative overflow-hidden rounded-2xl border border-[#e6d3a8] p-4 text-[#42215f] shadow-lg sm:p-5">
        <div className="meg-price-shimmer" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold"><Activity className="h-4 w-4" />{t.gcvLocal}</div>
            <p className="mt-1 text-xs text-[#5d4771]/80">{t.gcvLocalSub}</p>
          </div>
          <span className="rounded-full border border-[#8b5a16]/20 bg-white/45 px-2.5 py-1 text-[10px] font-bold text-[#805311]">GCV PI · {currency}</span>
        </div>
        <div className="relative z-10 mt-4">
          <strong className="text-3xl font-black tracking-tight sm:text-4xl">{gcvLocal !== null ? money(gcvLocal) : t.fxMissing}</strong>
          <p className="mt-1 text-xs font-semibold text-[#674a77]">{t.reference}</p>
        </div>
        <p className="relative z-10 mt-3 border-t border-[#765020]/15 pt-3 text-[10px] leading-5 text-[#604a6d]">{t.notMarket}</p>
      </article>
    </section>
  )
}
