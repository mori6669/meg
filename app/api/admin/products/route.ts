import { NextRequest, NextResponse } from "next/server"
import { getAdminUser } from "@/lib/admin"
import { getAccessToken, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const statuses = new Set(["active", "hidden", "rejected"])
const filters = new Set(["draft", "active", "hidden", "rejected", "archived"])

export async function GET(request: NextRequest) {
  try {
    if (!await getAdminUser(request)) return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    const status = request.nextUrl.searchParams.get("status") || "all"
    if (status !== "all" && !filters.has(status)) return NextResponse.json({ error: "فیلتر وضعیت معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const filter = status === "all" ? "" : `&status=eq.${encodeURIComponent(status)}`
    const response = await fetch(`${url}/rest/v1/products?select=id,title,price,currency_code,category,status,created_at,seller_id,location&order=created_at.desc&limit=100${filter}`, {
      headers: supabaseHeaders(getAccessToken(request)!), cache: "no-store",
    })
    const products = await response.json()
    if (!response.ok) return NextResponse.json({ error: "دریافت آگهی‌ها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ products }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "دریافت آگهی‌ها ناموفق بود." }, { status: 503 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    if (!await getAdminUser(request)) return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    const body = await request.json()
    const id = typeof body.id === "string" ? body.id : ""
    const status = typeof body.status === "string" ? body.status : ""
    if (!uuid.test(id) || !statuses.has(status)) return NextResponse.json({ error: "شناسه یا وضعیت آگهی معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const response = await fetch(`${url}/rest/v1/products?id=eq.${id}&status=not.in.(sold,reserved)`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(getAccessToken(request)!), Prefer: "return=representation" },
      body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
      cache: "no-store",
    })
    const rows = await response.json()
    if (!response.ok) return NextResponse.json({ error: "تغییر وضعیت آگهی ناموفق بود." }, { status: response.status })
    if (!rows[0]) return NextResponse.json({ error: "آگهی پیدا نشد یا سفارش آن در جریان است." }, { status: 404 })
    return NextResponse.json({ product: rows[0] }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "تغییر وضعیت آگهی ناموفق بود." }, { status: 503 })
  }
}
