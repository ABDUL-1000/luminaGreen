export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url || !publishableKey) {
    throw new Error("Supabase has not been configured.")
  }
  if (publishableKey.startsWith("sb_secret_")) {
    throw new Error("Use a publishable key, never a secret key, in public environment variables.")
  }

  const parsed = new URL(url)
  if (parsed.protocol !== "https:" || parsed.username || parsed.password) {
    throw new Error("The Supabase project URL must use HTTPS.")
  }

  return { url: parsed.origin, publishableKey }
}

export function isSupabaseConfigured() {
  try {
    getSupabaseConfig()
    return true
  } catch {
    return false
  }
}
