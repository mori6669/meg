import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const body = await request.json()
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "ایمیل معتبر نیست." }, { status: 400 })
    }
    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/resend`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ type: "signup", email }),
      cache: "no-store",
    })
    if (!upstream.ok) {
      return NextResponse.json({ error: upstream.status === 429 ? "برای ارسال دوباره کد کمی صبر کنید." : "ارسال دوباره کد انجام نشد." }, { status: upstream.status === 429 ? 429 : 400, headers: { "Cache-Control": "no-store" } })
    }
    return NextResponse.json({ sent: true }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "ارسال کد انجام نشد. دوباره تلاش کنید." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
