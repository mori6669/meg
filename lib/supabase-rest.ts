import type { NextRequest } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export function getSupabaseConfig() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.")
  }
  return { url: supabaseUrl.replace(/\/$/, ""), anonKey: supabaseAnonKey }
}

/** Prefer the HttpOnly session cookie. Bearer support is used by authenticated native clients. */
export function getAccessToken(request: NextRequest) {
  const cookieToken = request.cookies.get("meg-access-token")?.value
  if (cookieToken) return cookieToken
  const authorization = request.headers.get("authorization") ?? ""
  return authorization.startsWith("Bearer ") ? authorization.slice(7) : null
}

export async function getAuthenticatedUser(request: NextRequest) {
  const token = getAccessToken(request)
  if (!token) return null
  const { url, anonKey } = getSupabaseConfig()
  const response = await fetch(`${url}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    cache: "no-store",
  })
  if (!response.ok) return null
  return await response.json() as { id: string; email?: string }
}

/** Supabase REST requests use only the publishable/legacy anon key and the user's JWT. */
export function supabaseHeaders(token?: string) {
  const { anonKey } = getSupabaseConfig()
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token ?? anonKey}`,
    "Content-Type": "application/json",
  }
}

/**
 * Browser mutations must be same-origin. Native apps have no browser Origin/Referer;
 * allow those requests only when they carry an explicit Bearer token. Browsers cannot
 * attach this authorization header through a cross-site HTML form.
 */
export function hasValidMutationOrigin(request: NextRequest) {
  const origin = request.headers.get("origin")
  const referer = request.headers.get("referer")
  const host = request.headers.get("host")
  const authorization = request.headers.get("authorization") ?? ""
  if (!origin && !referer && authorization.startsWith("Bearer ") && authorization.length > 20) return true
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim()
  const protocol = forwardedProto || request.nextUrl.protocol.replace(/:$/, "")
  if (!host) return false

  const expectedOrigin = `${protocol}://${host}`
  try {
    if (origin) return new URL(origin).origin === expectedOrigin
    if (referer) return new URL(referer).origin === expectedOrigin
    return false
  } catch {
    return false
  }
}

export function isOwnedProductImageUrl(value: unknown, userId: string) {
  if (typeof value !== "string" || value.length > 2048) return false
  try {
    const { url } = getSupabaseConfig()
    const candidate = new URL(value)
    const project = new URL(url)
    return candidate.origin === project.origin
      && candidate.pathname.startsWith(`/storage/v1/object/public/product-images/${userId}/`)
      && !candidate.search
      && !candidate.hash
  } catch {
    return false
  }
}
