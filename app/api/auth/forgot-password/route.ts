import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: "ایمیل معتبر نیست." }, { status: 400, headers: { "Cache-Control": "no-store" } })
    }

    const { url, anonKey } = getSupabaseConfig()
    const redirectTo = new URL("/reset-password", request.nextUrl.origin).toString()
    const upstream = await fetch(`${url}/auth/v1/recover?redirect_to=${encodeURIComponent(redirectTo)}`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
      cache: "no-store",
    })
    if (!upstream.ok) {
      const status = upstream.status === 429 ? 429 : upstream.status >= 500 ? 503 : 400
      return NextResponse.json({ error: status === 429 ? "درخواست‌های زیادی ثبت شده است. کمی بعد دوباره تلاش کنید." : "درخواست بازیابی فعلاً انجام نشد." }, { status, headers: { "Cache-Control": "no-store" } })
    }
    // Same response for existing and unknown addresses to prevent account enumeration.
    return NextResponse.json({ accepted: true, message: "اگر این ایمیل در سامانه ثبت شده باشد، پیام بازیابی ارسال می‌شود." }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "درخواست بازیابی انجام نشد. دوباره تلاش کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
