import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const accessToken = typeof body.access_token === "string" ? body.access_token : ""
    const refreshToken = typeof body.refresh_token === "string" ? body.refresh_token : ""
    if (accessToken.length < 20 || accessToken.length > 8192 || refreshToken.length > 8192) {
      return NextResponse.json({ error: "پیوند بازیابی معتبر نیست یا منقضی شده است." }, { status: 400, headers: { "Cache-Control": "no-store" } })
    }

    const { url, anonKey } = getSupabaseConfig()
    const check = await fetch(`${url}/auth/v1/user`, {
      headers: { apikey: anonKey, Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    })
    if (!check.ok) return NextResponse.json({ error: "پیوند بازیابی معتبر نیست یا منقضی شده است." }, { status: 401, headers: { "Cache-Control": "no-store" } })

    const secure = process.env.NODE_ENV === "production"
    const response = NextResponse.json({ ready: true }, { headers: { "Cache-Control": "no-store" } })
    response.cookies.set("meg-access-token", accessToken, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: 60 * 60 })
    if (refreshToken) response.cookies.set("meg-refresh-token", refreshToken, { httpOnly: true, secure, sameSite: "lax", path: "/api/auth", maxAge: 60 * 60 * 24 * 30 })
    return response
  } catch {
    return NextResponse.json({ error: "آماده‌سازی بازیابی انجام نشد. دوباره از لینک ایمیل وارد شوید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
