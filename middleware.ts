import type { NextRequest } from "next/server"
import { refreshAdminSession } from "@/lib/supabase/middleware"

export async function middleware(request: NextRequest) {
  return refreshAdminSession(request)
}

export const config = { matcher: ["/admin/:path*"] }
