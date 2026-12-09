import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: Context) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای مشاهده پیام‌ها وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/messages?select=id,conversation_id,sender_id,body,created_at,read_at&conversation_id=eq.${encodeURIComponent(id)}&order=created_at.asc&limit=300`, { headers: supabaseHeaders(token), cache: "no-store" })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "دریافت پیام‌ها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ messages: data, current_user_id: user.id })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function POST(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای ارسال پیام وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    const body = await request.json()
    const message = typeof body.body === "string" ? body.body.trim() : ""
    if (!message || message.length > 4000) return NextResponse.json({ error: "متن پیام باید بین ۱ تا ۴۰۰۰ نویسه باشد." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/messages`, {
      method: "POST",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ conversation_id: id, sender_id: user.id, body: message }),
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "ارسال پیام ناموفق بود." }, { status: response.status })
    return NextResponse.json({ message: data[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
