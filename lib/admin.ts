import "server-only"

import { redirect } from "next/navigation"
import { createServerSupabase } from "@/lib/supabase/server"
import { isSupabaseConfigured } from "@/lib/supabase/config"

export async function getAdminContext() {
  if (!isSupabaseConfigured()) redirect("/admin/login?setup=required")

  const supabase = await createServerSupabase()
  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) redirect("/admin/login")

  const { data: isAdmin, error } = await supabase.rpc("is_catalog_admin")
  if (error) {
    return {
      supabase,
      user,
      error: "The product database is not ready. Run supabase/setup.sql in your Supabase SQL Editor and approve your admin account.",
    }
  }
  if (isAdmin !== true) {
    return { supabase, user, error: "This account has not been approved as a catalogue administrator. Ask the project owner to grant access." }
  }

  return { supabase, user }
}
