import { randomUUID } from "crypto"
import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "ابتدا وارد حساب شوید." }, { status: 401 })

    const contentLength = Number(request.headers.get("content-length") ?? 0)
    if (contentLength > 6 * 1024 * 1024) {
      return NextResponse.json({ error: "حجم درخواست بیش از حد مجاز است." }, { status: 413 })
    }

    const token = getAccessToken(request)!
    const form = await request.formData()
    const file = form.get("file")
    if (!(file instanceof File)) return NextResponse.json({ error: "فایلی انتخاب نشده است." }, { status: 400 })
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return NextResponse.json({ error: "فقط تصویر JPG، PNG یا WebP مجاز است." }, { status: 400 })
    }
    if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: "حداکثر حجم هر تصویر ۵ مگابایت است." }, { status: 400 })

    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg"
    const bytes = new Uint8Array(await file.arrayBuffer())
    const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
    const isPng = bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
    const isWebp = bytes.length >= 12 && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
    if ((file.type === "image/jpeg" && !isJpeg) || (file.type === "image/png" && !isPng) || (file.type === "image/webp" && !isWebp)) {
      return NextResponse.json({ error: "محتوای فایل با نوع تصویر اعلام‌شده مطابقت ندارد." }, { status: 400 })
    }

    const path = `${user.id}/${randomUUID()}.${extension}`
    const { url, anonKey } = getSupabaseConfig()
    const response = await fetch(`${url}/storage/v1/object/product-images/${path}`, {
      method: "POST",
      headers: { apikey: anonKey, Authorization: `Bearer ${token}`, "Content-Type": file.type, "x-upsert": "false" },
      body: bytes,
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
