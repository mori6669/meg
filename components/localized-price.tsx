"use client"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language-provider"

const countryCurrency: Record<string, string> = {
  DE:"EUR", IR:"IRR", US:"USD", GB:"GBP", CN:"CNY", AE:"AED", TR:"TRY",
  IN:"INR", PK:"PKR", CA:"CAD", AU:"AUD", CH:"CHF", JP:"JPY", KR:"KRW",
  BR:"BRL", SA:"SAR", QA:"QAR", KW:"KWD", IQ:"IQD", FR:"EUR", IT:"EUR",
  ES:"EUR", NL:"EUR", AT:"EUR", BE:"EUR", PL:"PLN", SE:"SEK", NO:"NOK",
  DK:"DKK", NZ:"NZD", ZA:"ZAR", EG:"EGP", NG:"NGN", MY:"MYR", SG:"SGD"
}

type Props = { amount: number; currencyCode?: string | null; className?: string }

export function LocalizedPrice({ amount, currencyCode = "IRR", className = "" }: Props) {
  const { locale } = useLanguage()
  const [converted, setConverted] = useState<{ amount: number; currency: string } | null>(null)
  useEffect(() => {
    let active = true
    const code = (currencyCode || "IRR").toUpperCase()
    if (code !== "IRR" || !Number.isFinite(amount) || amount <= 0) {
      setConverted(null)
      return
    }
    const saved = window.localStorage.getItem("meg-market-country") || "DE"
    const currency = countryCurrency[saved] || "EUR"
    if (currency === "IRR") {
      setConverted(null)
      return
    }
    fetch(`/api/currency-convert?amount=${encodeURIComponent(String(amount))}&currency=${currency}`, { cache: "no-store" })
      .then(async response => {
        const data = await response.json()
        if (!response.ok) throw new Error("FX unavailable")
        if (active && typeof data.amount === "number" && Number.isFinite(data.amount)) setConverted({ amount: data.amount, currency })
      })
      .catch(() => { if (active) setConverted(null) })
    return () => { active = false }
  }, [amount, currencyCode])
  const tag = locale === "fa" ? "fa-IR" : locale === "zh" ? "zh-CN" : locale
  const base = new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(amount)
  const baseLabel = currencyCode === "IRR" ? (locale === "fa" ? "ریال" : "IRR") : currencyCode
  const local = converted ? new Intl.NumberFormat(tag, { style: "currency", currency: converted.currency, maximumFractionDigits: 2 }).format(converted.amount) : null
  return <span className={className}><span>{base} {baseLabel}</span>{local && <span className="ms-2 block text-[11px] font-medium text-slate-500">≈ {local}</span>}</span>
}
