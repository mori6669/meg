import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const token = getAccessToken(request)
    if (!token) return NextResponse.json({ error: "نشست بازیابی معتبر نیست. لینک ایمیل را دوباره باز کنید." }, { status: 401, headers: { "Cache-Control": "no-store" } })

    const body = await request.json()
    const password = typeof body.password === "string" ? body.password : ""
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: "رمز عبور باید حداقل ۸ و حداکثر ۱۲۸ نویسه باشد." }, { status: 400, headers: { "Cache-Control": "no-store" } })
    }

    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/user`, {
      method: "PUT",
      headers: { apikey: anonKey, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
      cache: "no-store",
    })
    if (!upstream.ok) {
      return NextResponse.json({ error: "تغییر رمز انجام نشد. ممکن است لینک بازیابی منقضی شده باشد." }, { status: upstream.status === 429 ? 429 : 400, headers: { "Cache-Control": "no-store" } })
    }
    const response = NextResponse.json({ updated: true }, { headers: { "Cache-Control": "no-store" } })
    response.cookies.set("meg-access-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })
    response.cookies.set("meg-refresh-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth", maxAge: 0 })
    return response
  } catch {
    return NextResponse.json({ error: "تغییر رمز عبور انجام نشد. دوباره تلاش کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
