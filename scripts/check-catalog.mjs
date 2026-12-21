// Read-only connectivity check. Does not sign in or change remote data.
import { existsSync } from 'node:fs'
import { createClient } from '@supabase/supabase-js'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if (!url || !key) {
  console.error('Set the Supabase URL and publishable key before running this check.')
  process.exit(1)
}

const client = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  global: { fetch: (input, init) => fetch(input, { ...init, signal: AbortSignal.timeout(15000) }) },
})
const { data, error } = await client.from('products').select('id,is_active')
if (error) {
  console.error(`Catalog unavailable (code ${error.code || 'network'}). Check the project connection and run supabase/setup.sql.`)
  process.exitCode = 1
} else if (data.some((product) => !product.is_active)) {
  console.error('Security check failed: an anonymous request could read hidden products.')
  process.exitCode = 1
} else {
  console.log(`Connected. ${data.length} published products are readable without login.`)
  console.log('Admin sign-in and CRUD still require separate testing with an approved account.')
}
