import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const token = typeof body.token === "string" ? body.token.trim() : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !/^\d{6}$/.test(token)) {
      return NextResponse.json({ error: "ایمیل یا کد تأیید معتبر نیست." }, { status: 400 })
    }

    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/verify`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, token, type: "signup" }),
      cache: "no-store",
    })
    const data = await upstream.json()
    if (!upstream.ok || typeof data.access_token !== "string") {
      return NextResponse.json({ error: "کد تأیید اشتباه یا منقضی شده است." }, { status: upstream.status === 429 ? 429 : 400, headers: { "Cache-Control": "no-store" } })
    }

    const response = NextResponse.json({ verified: true }, { headers: { "Cache-Control": "no-store" } })
    const secure = process.env.NODE_ENV === "production"
    response.cookies.set("meg-access-token", data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.min(Math.max(Number(data.expires_in) || 3600, 60), 3600) })
    if (typeof data.refresh_token === "string") {
      response.cookies.set("meg-refresh-token", data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/api/auth", maxAge: 60 * 60 * 24 * 30 })
    }
    return response
  } catch {
    return NextResponse.json({ error: "تأیید ایمیل انجام نشد. دوباره تلاش کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
