import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  const [piResult, fxResult] = await Promise.allSettled([
    fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=pi-network&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true",
      { next: { revalidate: 60 }, headers: { Accept: "application/json" } },
    ),
    fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    }),
  ])

  let pi: { priceUsd: number; change24h: number | null; lastUpdatedAt: number | null } | null = null
  if (piResult.status === "fulfilled" && piResult.value.ok) {
    const data = await piResult.value.json()
    const item = data?.["pi-network"]
    if (typeof item?.usd === "number" && Number.isFinite(item.usd) && item.usd > 0) {
      pi = {
        priceUsd: item.usd,
        change24h: typeof item.usd_24h_change === "number" && Number.isFinite(item.usd_24h_change) ? item.usd_24h_change : null,
        lastUpdatedAt: typeof item.last_updated_at === "number" ? item.last_updated_at : null,
      }
    }
  }

  let exchangeRates: Record<string, number> = { USD: 1 }
  let ratesUpdatedAt: number | null = null
  if (fxResult.status === "fulfilled" && fxResult.value.ok) {
    const data = await fxResult.value.json()
    if (data?.result === "success" && data?.rates && typeof data.rates === "object") {
      exchangeRates = { USD: 1, ...data.rates }
      ratesUpdatedAt = typeof data.time_last_updated_unix === "number" ? data.time_last_updated_unix : null
    }
  }

  if (!pi) {
    return NextResponse.json({ error: "Market price provider is temporarily unavailable.", exchangeRates, ratesUpdatedAt }, {
      status: 503,
      headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=30" },
    })
  }

  return NextResponse.json({
    ...pi,
    exchangeRates,
    ratesUpdatedAt,
    source: "CoinGecko",
    exchangeSource: "ExchangeRate-API",
  }, {
    headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
  })
}
