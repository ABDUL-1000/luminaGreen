"use client"

import { createBrowserClient } from "@supabase/ssr"
import { getSupabaseConfig } from "./config"

export function createBrowserSupabase() {
  const { url, publishableKey } = getSupabaseConfig()
  return createBrowserClient(url, publishableKey)
}
