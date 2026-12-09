import type { NextRequest } from "next/server"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export function getSupabaseConfig() {
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.")
  }
  return { url: supabaseUrl.replace(/\/$/, ""), anonKey: supabaseAnonKey }
}

export function getAccessToken(request: NextRequest) {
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

export function supabaseHeaders(token?: string) {
  const { anonKey } = getSupabaseConfig()
  return {
    apikey: anonKey,
    Authorization: `Bearer ${token ?? anonKey}`,
    "Content-Type": "application/json",
  }
}
