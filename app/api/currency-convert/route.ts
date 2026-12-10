import { NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const supported = new Set(["EUR","IRR","USD","GBP","CNY","AED","TRY","INR","PKR","CAD","AUD","CHF","JPY","KRW","BRL","SAR","QAR","KWD","IQD","PLN","SEK","NOK","DKK","NZD","ZAR","EGP","NGN","MYR","SGD"])

export async function GET(request: NextRequest) {
  const amount = Number(request.nextUrl.searchParams.get("amount"))
  const currency = (request.nextUrl.searchParams.get("currency") || "").toUpperCase()
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e15 || !supported.has(currency)) {
    return NextResponse.json({ error: "مبلغ یا ارز مقصد معتبر نیست." }, { status: 400 })
  }
  if (currency === "IRR") return NextResponse.json({ amount, currency, updatedAt: null })
  try {
    const response = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 86400 }, headers: { Accept: "application/json" }
    })
    if (!response.ok) throw new Error("FX provider unavailable")
    const data = await response.json()
    const irrPerUsd = Number(data?.rates?.IRR)
    const targetPerUsd = currency === "USD" ? 1 : Number(data?.rates?.[currency])
    if (data?.result !== "success" || !Number.isFinite(irrPerUsd) || irrPerUsd <= 0 ||
        !Number.isFinite(targetPerUsd) || targetPerUsd <= 0) throw new Error("FX rate unavailable")
    const converted = amount / irrPerUsd * targetPerUsd
    return NextResponse.json({
      amount: converted, currency,
      updatedAt: typeof data.time_last_updated_unix === "number" ? data.time_last_updated_unix : null,
      source: "ExchangeRate-API"
    }, { headers: { "Cache-Control": "private, max-age=3600" } })
  } catch {
    return NextResponse.json({ error: "نرخ تبدیل فعلاً در دسترس نیست." }, { status: 503 })
  }
}
