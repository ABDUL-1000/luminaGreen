import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import { getSupabaseConfig, isSupabaseConfigured } from "./config"

export async function refreshAdminSession(request: NextRequest) {
  let response = NextResponse.next({ request })

  if (isSupabaseConfigured()) {
    const { url, publishableKey } = getSupabaseConfig()
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value)
          response = NextResponse.next({ request })
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options)
          }
        },
      },
    })

    // Verify with Auth, not a client-controlled session payload. Pages/actions
    // separately check both authentication and administrator membership.
    const { data: { user } } = await supabase.auth.getUser()
    if (!user && request.nextUrl.pathname !== "/admin/login" && ["GET", "HEAD"].includes(request.method)) {
      const loginResponse = NextResponse.redirect(new URL("/admin/login", request.url))
      for (const cookie of response.cookies.getAll()) loginResponse.cookies.set(cookie)
      response = loginResponse
    }
  }

  response.headers.set("Cache-Control", "private, no-store, max-age=0")
  response.headers.set("X-Robots-Tag", "noindex, nofollow")
  return response
}
