import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, isOwnedProductImageUrl, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const { url } = getSupabaseConfig()
    const mine = request.nextUrl.searchParams.get("mine") === "true"
    let token: string | undefined
    let query = "select=id,title,description,price,currency_code,category,condition,location,image_urls,status,created_at,seller_id&status=eq.active&order=created_at.desc&limit=100"
    const category = request.nextUrl.searchParams.get("category")
    if (category && !mine) query += "&category=eq." + encodeURIComponent(category)
    if (mine) {
      const user = await getAuthenticatedUser(request)
      if (!user) return NextResponse.json({ error: "برای مشاهده آگهی‌های خود وارد حساب شوید." }, { status: 401 })
      token = getAccessToken(request) ?? undefined
      query = "select=id,title,description,price,currency_code,category,condition,location,image_urls,status,created_at,seller_id&seller_id=eq." + user.id + "&order=created_at.desc&limit=100"
    }
    const response = await fetch(`${url}/rest/v1/products?${query}`, {
      headers: supabaseHeaders(token),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "خطا در دریافت کالاها" }, { status: response.status })
    return NextResponse.json({ products: data }, { headers: mine ? { "Cache-Control": "private, no-store" } : { "Cache-Control": "public, max-age=15, stale-while-revalidate=30" } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای ثبت کالا ابتدا وارد حساب کاربری شوید." }, { status: 401 })
    const body = await request.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const description = typeof body.description === "string" ? body.description.trim() : ""
    const category = typeof body.category === "string" ? body.category : ""
    const condition = typeof body.condition === "string" ? body.condition : ""
    const price = Number(body.price)
    const location = typeof body.location === "string" ? body.location.trim() : ""
    const imageUrls = Array.isArray(body.image_urls) ? body.image_urls : []

    if (title.length < 3 || title.length > 120 || description.length < 10 || description.length > 5000) {
      return NextResponse.json({ error: "عنوان باید حداقل ۳ و توضیحات حداقل ۱۰ نویسه باشد." }, { status: 400 })
    }
    if (!Number.isFinite(price) || price <= 0 || price > 1000000000) {
      return NextResponse.json({ error: "قیمت واردشده معتبر نیست." }, { status: 400 })
    }
    if (!category || !condition) return NextResponse.json({ error: "دسته‌بندی و وضعیت کالا الزامی است." }, { status: 400 })
    if (imageUrls.length > 5 || imageUrls.some((item: unknown) => !isOwnedProductImageUrl(item, user.id))) return NextResponse.json({ error: "تصاویر باید از مسیر آپلود امن همین حساب انتخاب شوند." }, { status: 400 })

    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/products`, {
      method: "POST",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({
        seller_id: user.id, title, description, price, currency_code: "IRR", category, condition,
        location: location || null, image_urls: imageUrls, status: "active",
      }),
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: data.message ?? "ثبت کالا انجام نشد." }, { status: response.status })
    return NextResponse.json({ product: data[0] }, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
