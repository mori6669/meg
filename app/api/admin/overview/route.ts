import { NextRequest, NextResponse } from "next/server"
import { getAdminUser } from "@/lib/admin"
import { getAccessToken, getSupabaseConfig, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

async function count(url: string, token: string, query: string) {
  const response = await fetch(`${url}/rest/v1/${query}`, {
    method: "HEAD",
    headers: { ...supabaseHeaders(token), Prefer: "count=exact", Range: "0-0" },
    cache: "no-store",
  })
  if (!response.ok) throw new Error("count query failed")
  const range = response.headers.get("content-range") || ""
  const total = range.split("/")[1]
  return total && total !== "*" ? Number(total) : 0
}

export async function GET(request: NextRequest) {
  try {
    if (!await getAdminUser(request)) return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const [allProducts, activeProducts, hiddenProducts, openReports] = await Promise.all([
      count(url, token, "products?select=id"),
      count(url, token, "products?select=id&status=eq.active"),
      count(url, token, "products?select=id&status=eq.hidden"),
      count(url, token, "product_reports?select=id&status=eq.open"),
    ])
    return NextResponse.json({ stats: { allProducts, activeProducts, hiddenProducts, openReports } }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "دریافت آمار مدیریت ناموفق بود." }, { status: 503 })
  }
}
