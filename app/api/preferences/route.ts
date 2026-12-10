import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

const countryCurrencies: Record<string, string> = {
  DE:"EUR", IR:"IRR", US:"USD", GB:"GBP", CN:"CNY", AE:"AED", TR:"TRY",
  IN:"INR", PK:"PKR", CA:"CAD", AU:"AUD", CH:"CHF", JP:"JPY", KR:"KRW",
  BR:"BRL", SA:"SAR", QA:"QAR", KW:"KWD", IQ:"IQD", FR:"EUR", IT:"EUR",
  ES:"EUR", NL:"EUR", AT:"EUR", BE:"EUR", PL:"PLN", SE:"SEK", NO:"NOK",
  DK:"DKK", NZ:"NZD", ZA:"ZAR", EG:"EGP", NG:"NGN", MY:"MYR", SG:"SGD"
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای ذخیره تنظیمات وارد حساب شوید." }, { status: 401 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/profiles?select=country_code,display_currency&id=eq.${user.id}&limit=1`, {
      headers: supabaseHeaders(token), cache: "no-store"
    })
    const rows = await response.json()
    if (!response.ok) return NextResponse.json({ error: "دریافت تنظیمات کشور ناموفق بود." }, { status: response.status })
    return NextResponse.json({ preferences: rows[0] ?? { country_code: "DE", display_currency: "EUR" } }, {
      headers: { "Cache-Control": "private, no-store" }
    })
  } catch {
    return NextResponse.json({ error: "دریافت تنظیمات ناموفق بود." }, { status: 503 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای ذخیره تنظیمات وارد حساب شوید." }, { status: 401 })
    const body = await request.json()
    const country = typeof body.country_code === "string" ? body.country_code.toUpperCase() : ""
    if (!countryCurrencies[country]) return NextResponse.json({ error: "کشور انتخاب‌شده معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/profiles?id=eq.${user.id}`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ country_code: country, display_currency: countryCurrencies[country] }),
      cache: "no-store"
    })
    const rows = await response.json()
    if (!response.ok || !rows[0]) return NextResponse.json({ error: "ذخیره تنظیمات انجام نشد." }, { status: response.status || 500 })
    return NextResponse.json({ preferences: { country_code: rows[0].country_code, display_currency: rows[0].display_currency } }, {
      headers: { "Cache-Control": "private, no-store" }
    })
  } catch {
    return NextResponse.json({ error: "ذخیره تنظیمات ناموفق بود." }, { status: 503 })
  }
}
