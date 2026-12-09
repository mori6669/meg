import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای مشاهده پیام‌ها وارد حساب شوید." }, { status: 401 })
    const { url } = getSupabaseConfig()
    const response = await fetch(`${url}/rest/v1/conversations?select=id,product_id,buyer_id,seller_id,created_at,updated_at,product:products(id,title,image_urls,price)&or=(buyer_id.eq.${user.id},seller_id.eq.${user.id})&order=updated_at.desc&limit=100`, {
      headers: supabaseHeaders(getAccessToken(request)!), cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "دریافت گفتگوها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ conversations: data }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای شروع گفتگو وارد حساب شوید." }, { status: 401 })
    const body = await request.json()
    const productId = typeof body.product_id === "string" ? body.product_id : ""
    if (!productId) return NextResponse.json({ error: "شناسه کالا معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const productResponse = await fetch(`${url}/rest/v1/products?select=id,seller_id,status&id=eq.${encodeURIComponent(productId)}&limit=1`, { headers: supabaseHeaders(token), cache: "no-store" })
    const products = await productResponse.json()
    if (!productResponse.ok || !products[0] || products[0].status !== "active") return NextResponse.json({ error: "این کالا در دسترس نیست." }, { status: 404 })
    if (products[0].seller_id === user.id) return NextResponse.json({ error: "نمی‌توانید با خودتان گفتگو ایجاد کنید." }, { status: 400 })
    const sellerId = products[0].seller_id
    const insert = await fetch(`${url}/rest/v1/conversations?on_conflict=product_id,buyer_id`, {
      method: "POST",
      headers: { ...supabaseHeaders(token), Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify({ product_id: productId, buyer_id: user.id, seller_id: sellerId }),
    })
    if (!insert.ok) {
      const problem = await insert.json()
      if (insert.status !== 409) return NextResponse.json({ error: problem.message ?? "ایجاد گفتگو ناموفق بود." }, { status: insert.status })
    }
    const lookup = await fetch(`${url}/rest/v1/conversations?select=id,product_id,buyer_id,seller_id&id=not.is.null&product_id=eq.${encodeURIComponent(productId)}&buyer_id=eq.${user.id}&limit=1`, { headers: supabaseHeaders(token), cache: "no-store" })
    const rows = await lookup.json()
    if (!lookup.ok || !rows[0]) return NextResponse.json({ error: "گفتگو ایجاد نشد." }, { status: 500 })
    return NextResponse.json({ conversation: rows[0] }, { status: 200 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
