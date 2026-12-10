import { NextRequest, NextResponse } from "next/server"
import { getAdminUser } from "@/lib/admin"
import { getAccessToken, getSupabaseConfig, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    if (!await getAdminUser(request)) {
      return NextResponse.json({ error: "دسترسی مدیر لازم است." }, { status: 403 })
    }

    const { url } = getSupabaseConfig()
    const headers = supabaseHeaders(getAccessToken(request)!)
    const [profilesResponse, productsResponse] = await Promise.all([
      fetch(`${url}/rest/v1/profiles?select=id,display_name,avatar_url,country_code,created_at&order=created_at.desc&limit=200`, { headers, cache: "no-store" }),
      fetch(`${url}/rest/v1/products?select=id,seller_id&limit=5000`, { headers, cache: "no-store" }),
    ])

    if (!profilesResponse.ok || !productsResponse.ok) {
      return NextResponse.json({ error: "دریافت فهرست کاربران ناموفق بود." }, { status: 502 })
    }

    const [profiles, products] = await Promise.all([profilesResponse.json(), productsResponse.json()])
    const listingCounts = new Map<string, number>()
    for (const product of products as Array<{ seller_id: string }>) {
      listingCounts.set(product.seller_id, (listingCounts.get(product.seller_id) ?? 0) + 1)
    }

    return NextResponse.json({
      users: (profiles as Array<Record<string, unknown>>).map(profile => ({
        ...profile,
        listing_count: listingCounts.get(String(profile.id)) ?? 0,
      })),
      truncated: profiles.length >= 200,
    }, { headers: { "Cache-Control": "private, no-store" } })
  } catch {
    return NextResponse.json({ error: "دریافت فهرست کاربران ناموفق بود." }, { status: 503 })
  }
}
