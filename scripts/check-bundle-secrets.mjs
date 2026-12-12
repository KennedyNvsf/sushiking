// Fails if server-only secrets reach the client bundle (.next/static).
// Run after `pnpm build`. Used in CI on every PR (CLAUDE.md: bundle secret check).
import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'

const CLIENT_DIR = join(process.cwd(), '.next', 'static')
const TEXT_FILE = /\.(js|mjs|css|html|json|map|txt)$/

/** Env var names whose presence in client code means a server module was bundled for the browser. */
const SERVER_ONLY_NAMES = ['SUPABASE_SERVICE_ROLE_KEY', 'SENTRY_AUTH_TOKEN']
/** Supabase secret API keys (new format). */
const SECRET_KEY = /sb_secret_[A-Za-z0-9_-]{10,}/
/** Any JWT; payloads are decoded and checked for the service_role claim. */
const JWT = /eyJ[A-Za-z0-9_-]{5,}\.(eyJ[A-Za-z0-9_-]{5,})\.[A-Za-z0-9_-]{10,}/g

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(path)
    else if (TEXT_FILE.test(entry.name)) yield path
  }
}

function hasServiceRoleJwt(text) {
  for (const match of text.matchAll(JWT)) {
    try {
      const payload = JSON.parse(Buffer.from(match[1], 'base64url').toString('utf8'))
      if (payload?.role === 'service_role') return true
    } catch {
      // Not a JWT payload: ignore.
    }
  }
  return false
}

const literalSecrets = [
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  process.env.SENTRY_AUTH_TOKEN,
].filter((value) => typeof value === 'string' && value.length >= 8)

let files = 0
const findings = []

try {
  for await (const file of walk(CLIENT_DIR)) {
    files += 1
    const text = await readFile(file, 'utf8')
    const rel = file.slice(process.cwd().length + 1)
    for (const name of SERVER_ONLY_NAMES) {
      if (text.includes(name)) findings.push(`${rel}: references ${name}`)
    }
    if (SECRET_KEY.test(text)) findings.push(`${rel}: contains a Supabase secret key (sb_secret_…)`)
    if (hasServiceRoleJwt(text)) findings.push(`${rel}: contains a service_role JWT`)
    for (const value of literalSecrets) {
      if (text.includes(value)) findings.push(`${rel}: contains the value of a server-only env var`)
    }
  }
} catch (error) {
  if (error?.code === 'ENOENT') {
    console.error('No client output at .next/static. Run `pnpm build` first.')
    process.exit(1)
  }
  throw error
}

if (findings.length > 0) {
  console.error(`Bundle secret check FAILED (${files} client files scanned):`)
  for (const finding of findings) console.error(`  - ${finding}`)
  process.exit(1)
}

console.warn(`Bundle secret check passed: ${files} client files scanned, no server secrets found.`)
