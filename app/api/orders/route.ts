import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای مشاهده سفارش‌ها وارد حساب شوید." }, { status: 401 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/orders?select=id,product_id,buyer_id,seller_id,amount,currency_code,status,created_at&or=(buyer_id.eq.${user.id},seller_id.eq.${user.id})&order=created_at.desc&limit=100`, { headers: supabaseHeaders(token), cache: "no-store" })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "دریافت سفارش‌ها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ orders: data }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای خرید ابتدا وارد حساب شوید." }, { status: 401 })
    const body = await request.json()
    const productId = typeof body.product_id === "string" ? body.product_id : ""
    const idempotencyKey = typeof body.idempotency_key === "string" ? body.idempotency_key : ""
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuid.test(productId) || !uuid.test(idempotencyKey)) return NextResponse.json({ error: "اطلاعات سفارش معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/rpc/purchase_product`, {
      method: "POST",
      headers: supabaseHeaders(token),
      body: JSON.stringify({ p_product_id: productId, p_idempotency_key: idempotencyKey }),
    })
    const data = await response.json()
    if (!response.ok) {
      const message = typeof data.message === "string" ? data.message : "پرداخت انجام نشد."
      const status = message.includes("موجودی") ? 409 : response.status
      return NextResponse.json({ error: message }, { status })
    }
    return NextResponse.json({ order: data }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
