import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, isOwnedProductImageUrl, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

type Context = { params: Promise<{ id: string }> }
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

export async function GET(_request: NextRequest, context: Context) {
  try {
    const { id } = await context.params
    if (!uuidPattern.test(id)) return NextResponse.json({ error: "شناسه کالا معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const response = await fetch(`${url}/rest/v1/products?select=*&id=eq.${encodeURIComponent(id)}&limit=1`, {
      headers: supabaseHeaders(),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: "دریافت کالا ناموفق بود." }, { status: response.status })
    if (!data[0] || data[0].status !== "active") return NextResponse.json({ error: "کالا پیدا نشد." }, { status: 404 })
    return NextResponse.json({ product: data[0] }, { headers: { "Cache-Control": "public, max-age=30, stale-while-revalidate=60" } })
  } catch {
    return NextResponse.json({ error: "دریافت کالا ناموفق بود." }, { status: 503 })
  }
}

export async function PATCH(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return NextResponse.json({ error: "شناسه کالا معتبر نیست." }, { status: 400 })
    const contentLength = Number(request.headers.get("content-length") ?? 0)
    if (contentLength > 32 * 1024) return NextResponse.json({ error: "حجم درخواست بیش از حد مجاز است." }, { status: 413 })
    const body: unknown = await request.json()
    if (!body || typeof body !== "object" || Array.isArray(body)) return NextResponse.json({ error: "اطلاعات ویرایش معتبر نیست." }, { status: 400 })

    const allowed = ["title", "description", "price", "category", "condition", "location", "image_urls", "status"]
    const update = Object.fromEntries(Object.entries(body).filter(([key]) => allowed.includes(key)))
    if (!Object.keys(update).length) return NextResponse.json({ error: "هیچ تغییری برای ذخیره ارسال نشده است." }, { status: 400 })

    if ("title" in update && (typeof update.title !== "string" || update.title.trim().length < 3 || update.title.trim().length > 120)) return NextResponse.json({ error: "عنوان کالا معتبر نیست." }, { status: 400 })
    if ("description" in update && (typeof update.description !== "string" || update.description.trim().length < 10 || update.description.trim().length > 5000)) return NextResponse.json({ error: "توضیحات کالا معتبر نیست." }, { status: 400 })
    if ("category" in update && (typeof update.category !== "string" || update.category.trim().length < 1 || update.category.trim().length > 80)) return NextResponse.json({ error: "دسته‌بندی کالا معتبر نیست." }, { status: 400 })
    if ("condition" in update && (typeof update.condition !== "string" || update.condition.trim().length < 1 || update.condition.trim().length > 40)) return NextResponse.json({ error: "وضعیت کالا معتبر نیست." }, { status: 400 })
    if ("location" in update && update.location !== null && (typeof update.location !== "string" || update.location.trim().length > 120)) return NextResponse.json({ error: "موقعیت کالا معتبر نیست." }, { status: 400 })
    if ("status" in update && update.status !== "active" && update.status !== "hidden") return NextResponse.json({ error: "وضعیت انتخاب‌شده مجاز نیست." }, { status: 400 })
    if ("image_urls" in update && (!Array.isArray(update.image_urls) || update.image_urls.length > 5 || update.image_urls.some((item: unknown) => !isOwnedProductImageUrl(item, user.id)))) return NextResponse.json({ error: "تصاویر باید از مسیر آپلود امن همین حساب انتخاب شوند." }, { status: 400 })
    if ("price" in update && (!Number.isFinite(Number(update.price)) || Number(update.price) <= 0 || Number(update.price) > 1000000000)) return NextResponse.json({ error: "قیمت معتبر نیست." }, { status: 400 })

    if (typeof update.title === "string") update.title = update.title.trim()
    if (typeof update.description === "string") update.description = update.description.trim()
    if (typeof update.category === "string") update.category = update.category.trim()
    if (typeof update.condition === "string") update.condition = update.condition.trim()
    if (typeof update.location === "string") update.location = update.location.trim()

    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&seller_id=eq.${user.id}&status=in.(active,hidden)`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify(update),
      cache: "no-store",
    })
    const data = await response.json()
    if (!response.ok) return NextResponse.json({ error: "ویرایش کالا ناموفق بود." }, { status: response.status })
    if (!data[0]) return NextResponse.json({ error: "کالا پیدا نشد، فروخته شده یا اجازه ویرایش ندارید." }, { status: 404 })
    return NextResponse.json({ product: data[0] }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "ویرایش کالا ناموفق بود." }, { status: 503 })
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })
    const { id } = await context.params
    if (!uuidPattern.test(id)) return NextResponse.json({ error: "شناسه کالا معتبر نیست." }, { status: 400 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    // Keep an auditable product record and avoid breaking historical order references.
    const response = await fetch(`${url}/rest/v1/products?id=eq.${encodeURIComponent(id)}&seller_id=eq.${user.id}&status=in.(active,hidden)`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ status: "hidden" }),
      cache: "no-store",
    })
    const hidden = await response.json()
    if (!response.ok) return NextResponse.json({ error: "پنهان‌کردن آگهی ناموفق بود." }, { status: response.status })
    if (!hidden[0]) return NextResponse.json({ error: "آگهی پیدا نشد، فروخته شده یا اجازه تغییر ندارید." }, { status: 404 })
    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "پنهان‌کردن آگهی ناموفق بود." }, { status: 503 })
  }
}
