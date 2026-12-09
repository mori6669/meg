import { randomUUID } from "crypto"
import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })
    const token = getAccessToken(request)!
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "فایلی انتخاب نشده است." }, { status: 400 })
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json({ error: "فقط تصویر JPG، PNG یا WebP مجاز است." }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "حداکثر حجم هر تصویر ۵ مگابایت است." }, { status: 400 })

    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
    const path = `${user.id}/${randomUUID()}.${extension}`
    const { url, anonKey } = getSupabaseConfig()
    const response = await fetch(`${url}/storage/v1/object/product-images/${path}`, {
      method: "POST",
      headers: { apikey: anonKey, Authorization: `Bearer ${token}`, "Content-Type": file.type, "x-upsert": "false" },
      body: await file.arrayBuffer(),
    })
    if (!response.ok) {
      const error = await response.json().catch(() => ({}))
      return NextResponse.json({ error: error.message ?? "آپلود تصویر ناموفق بود." }, { status: response.status })
    }
    return NextResponse.json({ url: `${url}/storage/v1/object/public/product-images/${path}` })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
