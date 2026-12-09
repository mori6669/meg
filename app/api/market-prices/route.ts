import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const response = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=pi-network&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true",
      { next: { revalidate: 60 }, headers: { Accept: "application/json" } },
    )

    if (!response.ok) {
      return NextResponse.json({ error: "Market price provider is temporarily unavailable." }, {
        status: 503,
        headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=30" },
      })
    }

    const data = await response.json()
    const price = data?.["pi-network"]?.usd
    const change24h = data?.["pi-network"]?.usd_24h_change
    const lastUpdatedAt = data?.["pi-network"]?.last_updated_at

    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      return NextResponse.json({ error: "Market price data is invalid." }, { status: 503 })
    }

    return NextResponse.json({
      priceUsd: price,
      change24h: typeof change24h === "number" && Number.isFinite(change24h) ? change24h : null,
      lastUpdatedAt: typeof lastUpdatedAt === "number" ? lastUpdatedAt : null,
      source: "CoinGecko",
    }, {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" },
    })
  } catch {
    return NextResponse.json({ error: "Market price provider is temporarily unavailable." }, { status: 503 })
  }
}
