import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const password = typeof body.password === "string" ? body.password : ""
    const name = typeof body.name === "string" ? body.name.trim() : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128 || name.length < 2 || name.length > 80) {
      return NextResponse.json({ error: "اطلاعات ثبت‌نام معتبر نیست." }, { status: 400 })
    }

    const { url, anonKey } = getSupabaseConfig()
    // The browser Origin is safe to use here because hasValidMutationOrigin verified it
    // against the incoming host. Supabase must also allow this exact callback URL.
    const origin = request.headers.get("origin")!
    const redirectTo = new URL("/auth/confirm", origin).toString()
    const upstream = await fetch(`${url}/auth/v1/signup?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, data: { full_name: name } }),
      cache: "no-store",
    })
    const data = await upstream.json()
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : 400
      return NextResponse.json({ error: status === 429 ? "تعداد درخواست‌ها زیاد است. کمی بعد دوباره تلاش کنید." : "ثبت‌نام انجام نشد. ایمیل ممکن است قبلاً ثبت شده باشد یا رمز عبور شرایط لازم را نداشته باشد." }, { status, headers: { "Cache-Control": "no-store" } })
    }

    const response = NextResponse.json({ requiresEmailConfirmation: !data.access_token }, { status: 201, headers: { "Cache-Control": "no-store" } })
    if (data.access_token) {
      const secure = process.env.NODE_ENV === "production"
      response.cookies.set("meg-access-token", data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.min(data.expires_in ?? 3600, 3600) })
      if (data.refresh_token) response.cookies.set("meg-refresh-token", data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/api/auth", maxAge: 60 * 60 * 24 * 30 })
    }
    return response
  } catch {
    return NextResponse.json({ error: "ثبت‌نام انجام نشد. تنظیمات سرور را بررسی کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
