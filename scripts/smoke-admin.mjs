// Read-only smoke test against a production build. No credentials or writes.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { setTimeout as delay } from 'node:timers/promises'
import { fileURLToPath } from 'node:url'

const port = process.env.SMOKE_PORT || '3106'
const base = `http://127.0.0.1:${port}`
const withoutSharp = process.argv.includes('--without-sharp')
const serverEnv = {
  ...process.env,
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://smoke-test.supabase.co',
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_smoke-test',
}
const server = spawn(process.execPath, [
  ...(withoutSharp ? ['--require', fileURLToPath(new URL('./fixtures/missing-sharp.cjs', import.meta.url))] : []),
  'node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', port,
], { cwd: process.cwd(), env: serverEnv, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] })
let logs = ''
server.stdout.on('data', (chunk) => { logs += chunk.toString() })
server.stderr.on('data', (chunk) => { logs += chunk.toString() })
server.on('error', (error) => { logs += error.message })

try {
  let ready = false
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error(`Test server stopped: ${logs}`)
    if (logs.includes('Ready in')) { ready = true; break }
    await delay(500)
  }
  assert(ready, `Test server did not start: ${logs}`)

  const protectedPage = await fetch(`${base}/admin`, { redirect: 'manual', signal: AbortSignal.timeout(15000) })
  assert.equal(protectedPage.status, 307)
  assert.equal(new URL(protectedPage.headers.get('location'), base).pathname, '/admin/login')
  assert.match(protectedPage.headers.get('cache-control') || '', /no-store/)
  assert.match(protectedPage.headers.get('x-robots-tag') || '', /noindex/)
  console.log('PASS: signed-out admin requests redirect to login and are not cached/indexed.')

  const login = await fetch(`${base}/admin/login`, { signal: AbortSignal.timeout(15000) })
  assert.equal(login.status, 200)
  const html = await login.text()
  assert.match(html, /name="email"/)
  assert.match(html, /type="password"/)
  assert.match(html, /Welcome back/)
  console.log('PASS: admin login renders the email/password form.')

  // Submit the real progressive-enhancement form with empty credentials. This
  // exercises the compiled Server Action without contacting Auth or signing in.
  const form = new FormData()
  for (const input of html.matchAll(/<input\b[^>]*>/g)) {
    const name = input[0].match(/\bname="([^"]*)"/)?.[1]
    if (!name?.startsWith('$ACTION_')) continue
    const value = (input[0].match(/\bvalue="([^"]*)"/)?.[1] ?? '')
      .replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    form.append(name, value)
  }
  assert(form.keys().next().value, 'Login form is missing Server Action fields.')
  form.set('email', '')
  form.set('password', '')
  const invalidLogin = await fetch(`${base}/admin/login`, {
    method: 'POST', headers: { Origin: base }, body: form,
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(invalidLogin.status, 200, `Login action failed: ${logs}`)
  assert.match(await invalidLogin.text(), /Enter your administrator email and password/)
  console.log(`PASS: login POST returns validation${withoutSharp ? ' even when Sharp is unavailable' : ''}.`)

  const shop = await fetch(`${base}/products`, { signal: AbortSignal.timeout(15000) })
  assert.equal(shop.status, 200)
  assert.match(await shop.text(), /Useful products/)
  console.log('PASS: public shop renders, including its unavailable-data state when necessary.')
  console.log('Authenticated CRUD and image uploads require an approved Supabase account and are not tested here.')
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
} finally {
  server.kill()
}
