import { NextRequest, NextResponse } from "next/server"

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  response.headers.set("X-Content-Type-Options", "nosniff")
  response.headers.set("X-Frame-Options", "DENY")
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin")
  response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
  response.headers.set("X-DNS-Prefetch-Control", "on")
  if (process.env.NODE_ENV === "production") {
    response.headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
  }

  // Protect the admin interface itself, not just its API endpoints.
  if (request.nextUrl.pathname === "/admin" || request.nextUrl.pathname.startsWith("/admin/")) {
    const token = request.cookies.get("meg-access-token")?.value
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!token || !supabaseUrl || !anonKey) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    try {
      const authResponse = await fetch(`${supabaseUrl.replace(/\\/$/, "")}/auth/v1/user`, {
        headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
        cache: "no-store",
      })
      if (!authResponse.ok) return NextResponse.redirect(new URL("/login", request.url))
      const user = await authResponse.json()
      if (user?.app_metadata?.meg_role !== "admin" || !user?.email_confirmed_at) {
        return NextResponse.redirect(new URL("/", request.url))
      }
    } catch {
      return NextResponse.json({ error: "بررسی دسترسی مدیریت موقتاً در دسترس نیست." }, { status: 503 })
    }
  }

  return response
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
