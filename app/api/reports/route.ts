import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const reasons = new Set(["fraud", "prohibited_item", "misleading", "spam", "harassment", "other"])

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای گزارش ابتدا وارد حساب شوید." }, { status: 401 })
    const body = await request.json()
    const productId = typeof body.product_id === "string" ? body.product_id : null
    const reportedUserId = typeof body.reported_user_id === "string" ? body.reported_user_id : null
    const reason = typeof body.reason === "string" ? body.reason : ""
    const details = typeof body.details === "string" ? body.details.trim() : ""
    if ((productId && !uuid.test(productId)) || (reportedUserId && !uuid.test(reportedUserId)) ||
        Boolean(productId) === Boolean(reportedUserId) || !reasons.has(reason) || details.length > 2000) {
      return NextResponse.json({ error: "اطلاعات گزارش معتبر نیست." }, { status: 400 })
    }
    if (reportedUserId === user.id) return NextResponse.json({ error: "گزارش حساب خودتان مجاز نیست." }, { status: 400 })

    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const headers = supabaseHeaders(token)
    if (productId) {
      const check = await fetch(`${url}/rest/v1/products?select=id,seller_id,status&id=eq.${productId}&limit=1`, { headers, cache: "no-store" })
      const rows = await check.json()
      if (!check.ok || !rows[0] || rows[0].status !== "active" || rows[0].seller_id === user.id) {
        return NextResponse.json({ error: "آگهی برای گزارش در دسترس نیست." }, { status: 404 })
      }
    }
    const response = await fetch(`${url}/rest/v1/product_reports`, {
      method: "POST",
      headers: { ...headers, Prefer: "return=representation" },
      body: JSON.stringify({ reporter_id: user.id, product_id: productId, reported_user_id: reportedUserId, reason, details: details || null }),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: "ثبت گزارش انجام نشد." }, { status: response.status })
    return NextResponse.json({ report: data[0] }, { status: 201, headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "ثبت گزارش با خطا روبه‌رو شد." }, { status: 503 })
  }
}
