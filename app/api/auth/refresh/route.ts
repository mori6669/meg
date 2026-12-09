import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
  const refreshToken = request.cookies.get("meg-refresh-token")?.value
  if (!refreshToken) return NextResponse.json({ error: "نشست منقضی شده است. دوباره وارد شوید." }, { status: 401 })
  try {
    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST", headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }), cache: "no-store",
    })
    const data = await upstream.json()
    if (!upstream.ok || !data.access_token) {
      const response = NextResponse.json({ error: "نشست منقضی شده است. دوباره وارد شوید." }, { status: 401 })
      response.cookies.set("meg-access-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })\n      response.cookies.set("meg-refresh-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth", maxAge: 0 })
      return response
    }
    const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } })
    const secure = process.env.NODE_ENV === "production"
    response.cookies.set("meg-access-token", data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.min(data.expires_in ?? 3600, 3600) })
    response.cookies.set("meg-refresh-token", data.refresh_token ?? refreshToken, { httpOnly: true, secure, sameSite: "lax", path: "/api/auth", maxAge: 60 * 60 * 24 * 30 })
    return response
  } catch {
    return NextResponse.json({ error: "تمدید نشست ناموفق بود." }, { status: 503 })
  }
}
