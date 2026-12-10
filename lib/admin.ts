import type { NextRequest } from "next/server"
import { getAuthenticatedUser } from "@/lib/supabase-rest"

type AdminClaims = { id: string; app_metadata?: { meg_role?: string } }

export async function getAdminUser(request: NextRequest) {
  const user = await getAuthenticatedUser(request) as AdminClaims | null
  return user?.app_metadata?.meg_role === "admin" ? user : null
}
