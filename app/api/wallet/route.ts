import { NextRequest, NextResponse } from "next/server"
import { getAccessToken, getAuthenticatedUser, getSupabaseConfig, supabaseHeaders } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request)
    if (!user) return NextResponse.json({ error: "برای مشاهده کیف پول وارد حساب شوید." }, { status: 401 })
    const { url } = getSupabaseConfig()
    const token = getAccessToken(request)!
    const headers = supabaseHeaders(token)
    const [walletResponse, transactionsResponse] = await Promise.all([
      fetch(`${url}/rest/v1/wallet_accounts?select=user_id,balance,currency_code,updated_at&user_id=eq.${user.id}&limit=1`, { headers, cache: "no-store" }),
      fetch(`${url}/rest/v1/wallet_transactions?select=id,entry_type,amount,currency_code,description,created_at,order_id&user_id=eq.${user.id}&order=created_at.desc&limit=30`, { headers, cache: "no-store" }),
    ])
    const [wallets, transactions] = await Promise.all([walletResponse.json(), transactionsResponse.json()])
    if (!walletResponse.ok || !transactionsResponse.ok) return NextResponse.json({ error: "دریافت اطلاعات کیف پول ناموفق بود." }, { status: 502 })
    return NextResponse.json({ wallet: wallets[0] ?? null, transactions }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "خطای سرور" }, { status: 503 })
  }
}
