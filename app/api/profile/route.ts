import { NextRequest, NextResponse } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase-rest"

export const dynamic = "force-dynamic"

type AuthUser = {
  id: string
  email?: string
  created_at?: string
  email_confirmed_at?: string | null
  user_metadata?: { full_name?: string; name?: string; avatar_url?: string }
}

export async function GET(request: NextRequest) {
  try {
    const user = await getAuthenticatedUser(request) as AuthUser | null
    if (!user) {
      return NextResponse.json({ error: "برای مشاهده پروفایل وارد حساب شوید." }, { status: 401 })
    }

    return NextResponse.json({
      profile: {
        id: user.id,
        email: user.email ?? null,
        display_name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
        avatar_url: user.user_metadata?.avatar_url ?? null,
        created_at: user.created_at ?? null,
        email_verified: Boolean(user.email_confirmed_at),
      },
    }, { headers: { "Cache-Control": "private, no-store" } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "خطای سرور" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    )
  }
}
