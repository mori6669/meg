import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ id: string }> }

export async function GET(request: NextRequest, context: Context) {
  try {
    const { id } = await context.params
    const { url } = getSupabaseConfig()
    const response = await fetch(`${url}/rest/v1/products?select=*&id=eq.${encodeURIComponent(id)}&limit=1`, {
      headers: supabaseHeaders(),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: "دریافت کالا ناموفق بود." }, { status: response.status })
    if (!data[0] || data[0].status !== "active") return NextResponse.json({ error: "کالا پیدا نشد." }, { status: 404 })
    return NextResponse.json({ product: data[0] })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    const body = await request.json()
    const allowed = ["title", "description", "price", "category", "condition", "location", "image_urls", "status"]
    const update = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)))
    if ("price" in update && (!Number.isFinite(Number(update.price)) || Number(update.price) <= 0)) {
      return NextResponse.json({ error: "قیمت معتبر نیست." }, { status: 400 })
    }
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&seller_id=eq.${user.id}`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify(update),
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: "ویرایش کالا ناموفق بود." }, { status: response.status })
    if (!data[0]) return NextResponse.json({ error: "کالا پیدا نشد یا اجازه ویرایش ندارید." }, { status: 404 })
    return NextResponse.json({ product: data[0] })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&seller_id=eq.${user.id}`, {
      method: "DELETE",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
    })
    if (!response.ok) return NextResponse.json({ error: "حذف کالا ناموفق بود." }, { status: response.status })
    const deleted = await response.json()
    if (!deleted.length) return NextResponse.json({ error: "کالا پیدا نشد یا اجازه حذف ندارید." }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
