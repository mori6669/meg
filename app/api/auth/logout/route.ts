import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getSupabaseConfig, hasValidMutationOrigin } from "@/lib/supabase-rest"

export async function POST(request: NextRequest) {
  if (!hasValidMutationOrigin(request)) return NextResponse.json({ error: "درخواست نامعتبر است." }, { status: 403 })
  const token = getAccessToken(request)
  if (token) {
    try {
      const { url, anonKey } = getSupabaseConfig()
      await fetch(`${url}/auth/v1/logout`, {
        method: "POST",
        headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
    } catch {
      // Always clear local session cookies even if the upstream revocation is unavailable.
    }
  }
  const response = NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } })
  response.cookies.set("meg-access-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 0 })
  response.cookies.set("meg-refresh-token", "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth", maxAge: 0 })
  return response
}
