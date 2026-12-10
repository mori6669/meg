import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

function setSessionCookies(response: NextResponse, data: { access_token: string; refresh_token?: string; expires_in?: number }) {
  const secure = process.env.NODE_ENV === "production"
  response.cookies.set("meg-access-token", data.access_token, { httpOnly: true, secure, sameSite: "lax", path: "/", maxAge: Math.min(Math.max(data.expires_in ?? 3600, 60), 3600) })
  if (data.refresh_token) response.cookies.set("meg-refresh-token", data.refresh_token, { httpOnly: true, secure, sameSite: "lax", path: "/api/auth", maxAge: 60 * 60 * 24 * 30 })
}

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    const password = typeof body.password === "string" ? body.password : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: "ایمیل یا رمز عبور معتبر نیست." }, { status: 400 })
    }
    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }), cache: "no-store",
    })
    const data = await upstream.json()
    if (!upstream.ok || !data.access_token) {
      const notConfirmed = data.code === "email_not_confirmed" ||
        data.error_code === "email_not_confirmed" ||
        /email not confirmed/i.test(String(data.msg ?? data.message ?? ""))
      if (notConfirmed) {
        return NextResponse.json({ code: "EMAIL_NOT_CONFIRMED", error: "ایمیل این حساب هنوز تأیید نشده است." }, { status: 403, headers: { "Cache-Control": "no-store" } })
      }
      return NextResponse.json({ error: "ایمیل یا رمز عبور صحیح نیست." }, { status: upstream.status === 429 ? 429 : 401, headers: { "Cache-Control": "no-store" } })
    }
    const response = NextResponse.json({ user: { id: data.user?.id, email: data.user?.email } }, { headers: { "Cache-Control": "no-store" } })
    setSessionCookies(response, data)
    return response
  } catch {
    return NextResponse.json({ error: "ورود انجام نشد. تنظیمات سرور را بررسی کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
