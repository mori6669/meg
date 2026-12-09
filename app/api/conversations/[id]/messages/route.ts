import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"
type Context = { params: Promise<{ id: string }> }
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(request: NextRequest, context: Context) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای مشاهده پیام‌ها وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return NextResponse.json({ error: "شناسه گفتگو معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/messages?select=id,conversation_id,sender_id,body,created_at,read_at&conversation_id=eq.${encodeURIComponent(id)}&order=created_at.asc&limit=300`, { headers: supabaseHeaders(token), cache: "no-store" })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "دریافت پیام‌ها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ messages: data, current_user_id: user.id }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "دریافت پیام‌ها ناموفق بود." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}

export async function POST(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای ارسال پیام وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return NextResponse.json({ error: "شناسه گفتگو معتبر نیست." }, { status: 400 })
    const contentLength = Number(request.headers.get("content-length") ?? 0)
    if (contentLength > 20 * 1024) return NextResponse.json({ error: "حجم پیام بیش از حد مجاز است." }, { status: 413 })
    const body: unknown = await request.json()
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "متن پیام معتبر نیست." }, { status: 400 })
    const rawMessage = (body as { body?: unknown }).body
    const message = typeof rawMessage === "string" ? rawMessage.trim() : ""
    if (!message || message.length > 4000) return NextResponse.json({ error: "متن پیام باید بین ۱ تا ۴۰۰۰ نویسه باشد." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/messages`, {
      method: "POST",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ conversation_id: id, sender_id: user.id, body: message }),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "ارسال پیام ناموفق بود." }, { status: response.status })
    return NextResponse.json({ message: data[0] }, { status: 201, headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "ارسال پیام ناموفق بود." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
