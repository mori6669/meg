"use client"

import { useEffect, useState } from "react"
import { Activity, Clock3, RefreshCw, TrendingDown, TrendingUp } from "lucide-react"
import { useLanguage } from "@/components/language-provider"

type MarketPrice = {
  priceUsd: number
  change24h: number | null
  lastUpdatedAt: number | null
  source: string
}

const copy = {
  fa: {
    market: "قیمت لحظه‌ای بازار Pi", marketSub: "قیمت معاملاتی بازار به دلار آمریکا",
    gcv: "ارزش پیشنهادی جامعه GCV", gcvSub: "ارزش مرجع پیشنهادی جامعه Pi",
    proposed: "پیشنهادی و غیررسمی", notMarket: "قیمت معاملاتی یا نرخ رسمی شبکه نیست.",
    loading: "در حال دریافت قیمت...", unavailable: "قیمت فعلاً در دسترس نیست",
    updated: "آخرین به‌روزرسانی", source: "منبع قیمت: CoinGecko",
    change: "تغییر ۲۴ ساعته", reference: "هر ۱ PI"
  },
  en: {
    market: "Live Pi market price", marketSub: "Market trading price in US dollars",
    gcv: "Community-proposed GCV", gcvSub: "Pi community reference valuation",
    proposed: "Proposed · unofficial", notMarket: "Not a trading price or an official network rate.",
    loading: "Loading price...", unavailable: "Price temporarily unavailable",
    updated: "Last updated", source: "Price source: CoinGecko",
    change: "24h change", reference: "1 PI"
  },
  ar: {
    market: "سعر Pi في السوق الآن", marketSub: "سعر التداول بالدولار الأمريكي",
    gcv: "قيمة GCV المقترحة من المجتمع", gcvSub: "قيمة مرجعية مقترحة من مجتمع Pi",
    proposed: "مقترحة · غير رسمية", notMarket: "ليست سعر تداول أو سعراً رسمياً للشبكة.",
    loading: "جارٍ تحميل السعر...", unavailable: "السعر غير متاح مؤقتاً",
    updated: "آخر تحديث", source: "مصدر السعر: CoinGecko",
    change: "التغيير خلال ٢٤ ساعة", reference: "كل 1 PI"
  },
  de: {
    market: "Aktueller Pi-Marktpreis", marketSub: "Handelspreis in US-Dollar",
    gcv: "Von der Community vorgeschlagener GCV", gcvSub: "Vorgeschlagener Pi-Referenzwert",
    proposed: "Vorgeschlagen · nicht offiziell", notMarket: "Kein Handelspreis und kein offizieller Netzwerkkurs.",
    loading: "Preis wird geladen...", unavailable: "Preis vorübergehend nicht verfügbar",
    updated: "Zuletzt aktualisiert", source: "Kursquelle: CoinGecko",
    change: "Änderung in 24 Std.", reference: "1 PI"
  },
  zh: {
    market: "Pi 实时市场价格", marketSub: "以美元计价的市场交易价格",
    gcv: "社区提议的 GCV 参考价值", gcvSub: "Pi 社区提出的参考估值",
    proposed: "社区提议 · 非官方", notMarket: "这不是实际交易价格，也不是网络官方汇率。",
    loading: "正在获取价格...", unavailable: "暂时无法获取价格",
    updated: "最后更新", source: "价格来源：CoinGecko",
    change: "24 小时变化", reference: "每 1 PI"
  }
} as const

export function MarketPriceBanners() {
  const { locale } = useLanguage()
  const t = copy[locale]
  const [market, setMarket] = useState<MarketPrice | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        const response = await fetch("/api/market-prices", { cache: "no-store" })
        if (!response.ok) throw new Error("Price unavailable")
        const data = await response.json()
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

  const money = (value: number) => new Intl.NumberFormat(
    locale === "fa" ? "fa-IR" : locale === "zh" ? "zh-CN" : locale,
    { style: "currency", currency: "USD", maximumFractionDigits: value < 1 ? 6 : 2 },
  ).format(value)

  const updated = market?.lastUpdatedAt
    ? new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : locale === "zh" ? "zh-CN" : locale, {
        dateStyle: "short", timeStyle: "short",
      }).format(new Date(market.lastUpdatedAt * 1000))
    : null

  return (
    <section className="mt-5 grid gap-3 sm:grid-cols-2" aria-label="Pi price information">
      <article className="meg-price-banner meg-price-market relative overflow-hidden rounded-2xl p-4 text-white shadow-lg sm:p-5">
        <div className="meg-price-shimmer" aria-hidden="true" />
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold"><Activity className="h-4 w-4" />{t.market}</div>
            <p className="mt-1 text-xs text-white/75">{t.marketSub}</p>
          </div>
          <span className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-semibold">PI / USD</span>
        </div>
        <div className="relative z-10 mt-5 min-h-12">
          {loading ? <p className="animate-pulse text-sm text-white/80">{t.loading}</p> :
            market ? <div className="flex flex-wrap items-end justify-between gap-2">
              <strong className="text-3xl font-black tracking-tight sm:text-4xl">{money(market.priceUsd)}</strong>
              {market.change24h !== null && <span className={`mb-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${market.change24h >= 0 ? "bg-emerald-300/20 text-emerald-100" : "bg-rose-300/20 text-rose-100"}`}>
                {market.change24h >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                {market.change24h > 0 ? "+" : ""}{market.change24h.toFixed(2)}%
              </span>}
            </div> : <p className="text-sm text-white/85">{t.unavailable}</p>}
        </div>
        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3 text-[10px] text-white/70">
          <span>{t.source}</span>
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
          <strong className="text-3xl font-black tracking-tight sm:text-4xl">{money(314159)}</strong>
          <p className="mt-1 text-xs font-semibold text-[#674a77]">{t.reference}</p>
        </div>
        <p className="relative z-10 mt-4 border-t border-[#765020]/15 pt-3 text-[10px] leading-5 text-[#604a6d]">{t.notMarket}</p>
      </article>
    </section>
  )
}
