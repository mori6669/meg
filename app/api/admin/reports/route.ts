import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, hasValidMutationOrigin, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"
type AdminUser = { id: string; app_metadata?: { meg_role?: string } }
const allowedStatuses = new Set(["open", "under_review", "resolved", "rejected"])

async function requireAdmin(request: NextRequest) {
  const user = await getAuthenticatedUser(request) as AdminUser | null
  return user?.app_metadata?.meg_role === "admin" ? user : null
}

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin(request)
    if (!admin) return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/product_reports?select=id,reporter_id,product_id,reported_user_id,reason,details,status,moderator_note,created_at,updated_at&order=created_at.desc&limit=100`, {
      headers: supabaseHeaders(token), cache: "no-store"
    })
    const rows = await response.json()
    if (!response.ok) return NextResponse.json({ error: "دریافت گزارش‌ها ناموفق بود." }, { status: response.status })
    return NextResponse.json({ reports: rows }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "دریافت گزارش‌ها ناموفق بود." }, { status: 503 })
  }
}

export async function PATCH(request: NextRequest) {
  try {
    if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
    const admin = await requireAdmin(request)
    if (!admin) return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    const body = await request.json()
    const id = typeof body.id === "string" ? body.id : ""
    const status = typeof body.status === "string" ? body.status : ""
    const moderatorNote = typeof body.moderator_note === "string" ? body.moderator_note.trim() : null
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id) ||
        !allowedStatuses.has(status) || (moderatorNote !== null && moderatorNote.length > 2000)) {
      return NextResponse.json({ error: "اطلاعات رسیدگی معتبر نیست." }, { status: 400 })
    }
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const response = await fetch(`${url}/rest/v1/product_reports?id=eq.${id}`, {
      method: "PATCH",
      headers: { ...supabaseHeaders(token), Prefer: "return=representation" },
      body: JSON.stringify({ status, moderator_note: moderatorNote, updated_at: new Date().toISOString() }),
      cache: "no-store"
    })
    const rows = await response.json()
    if (!response.ok || !rows[0]) return NextResponse.json({ error: "به‌روزرسانی گزارش انجام نشد." }, { status: response.status || 404 })
    return NextResponse.json({ report: rows[0] }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "رسیدگی به گزارش ناموفق بود." }, { status: 503 })
  }
}
