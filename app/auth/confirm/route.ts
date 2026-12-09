import { NextRequest, NextResponse } from "next/server"
import { getSupabaseConfig } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash")
  const type = request.nextUrl.searchParams.get("type")

  const loginUrl = new URL("/login", request.url)
  if (!tokenHash || tokenHash.length > 2048 || type !== "email") {
    loginUrl.searchParams.set("error", "email_confirmation_failed")
    return NextResponse.redirect(loginUrl)
  }

  try {
    const { url, anonKey } = getSupabaseConfig()
    const upstream = await fetch(`${url}/auth/v1/verify`, {
      method: "POST",
      headers: { apikey: anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ token_hash: tokenHash, type: "email" }),
      cache: "no-store",
    })
    const data = await upstream.json()
    if (!upstream.ok || typeof data.access_token !== "string") {
      loginUrl.searchParams.set("error", "email_confirmation_failed")
      return NextResponse.redirect(loginUrl)
    }

    const profileUrl = new URL("/profile", request.url)
    profileUrl.searchParams.set("email_confirmed", "1")
    const response = NextResponse.redirect(profileUrl)
    const secure = process.env.NODE_ENV === "production"
    response.cookies.set("meg-access-token", data.access_token, {
      httpOnly: true, secure, sameSite: "lax", path: "/",
      maxAge: Math.min(Math.max(Number(data.expires_in) || 3600, 60), 3600),
    })
    if (typeof data.refresh_token === "string") {
      response.cookies.set("meg-refresh-token", data.refresh_token, {
        httpOnly: true, secure, sameSite: "lax", path: "/api/auth",
        maxAge: 60 * 60 * 24 * 30,
      })
    }
    response.headers.set("Cache-Control", "no-store")
    return response
  } catch {
    loginUrl.searchParams.set("error", "email_confirmation_failed")
    return NextResponse.redirect(loginUrl)
  }
}
