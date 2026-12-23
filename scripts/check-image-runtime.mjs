// Run after next build on the target OS. No credentials or remote writes.
import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'

const require = createRequire(import.meta.url)

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = await Promise.all(entries.map((entry) => {
    const file = path.join(directory, entry.name)
    return entry.isDirectory() ? filesUnder(file) : [file]
  }))
  return files.flat()
}

try {
  const { default: sharp } = await import('sharp')
  const png = await sharp({
    create: { width: 4, height: 4, channels: 3, background: '#248252' },
  }).png().toBuffer()
  const webp = await sharp(png).rotate().resize(2, 2).webp().toBuffer()
  const metadata = await sharp(webp).metadata()
  assert.equal(metadata.format, 'webp')
  assert.equal(metadata.width, 2)
  assert.equal(metadata.height, 2)

  const imgRoot = path.resolve('node_modules/@img')
  const packages = (await readdir(imgRoot)).filter((name) => name.startsWith('sharp-'))
  const nativeFiles = (await Promise.all(packages.map((name) => filesUnder(path.join(imgRoot, name))))).flat()
  assert(nativeFiles.some((file) => file.endsWith('.node')), 'Sharp native binary is missing; install optional dependencies.')
  const requiredFiles = [require.resolve('sharp'), ...nativeFiles]

  for (const route of ['admin', 'admin/login']) {
    const tracePath = path.resolve('.next/server/app', route, 'page.js.nft.json')
    const trace = JSON.parse(await readFile(tracePath, 'utf8'))
    const tracedFiles = new Set(trace.files.map((file) => path.resolve(path.dirname(tracePath), file)))
    const missing = requiredFiles.filter((file) => !tracedFiles.has(file))
    assert.equal(missing.length, 0, `/${route} is missing image runtime files: ${missing.map((file) => path.relative(process.cwd(), file)).join(', ')}`)
  }
  console.log(`PASS: Sharp converts images and both admin deployment traces include its ${process.platform}-${process.arch} runtime.`)
} catch (error) {
  console.error('Image runtime verification failed:', error instanceof Error ? error.message : String(error))
  process.exitCode = 1
}
