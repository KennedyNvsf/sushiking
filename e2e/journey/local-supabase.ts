import { execFileSync } from 'node:child_process'

/**
 * The local Supabase stack (pnpm db:start) as the #19 journey sees it. The journey writes real
 * rows (bookings, staff logins, messages), so it refuses anything but a local stack: it never
 * touches the demo or production project (ticket #19 acceptance).
 */
export type LocalSupabase = { url: string; anonKey: string; serviceKey: string }

export function readLocalSupabase(): LocalSupabase {
  const raw = execFileSync('pnpm', ['exec', 'supabase', 'status', '-o', 'env'], {
    encoding: 'utf8',
    shell: process.platform === 'win32',
    stdio: ['ignore', 'pipe', 'ignore'],
  })
  const env: Record<string, string | undefined> = Object.fromEntries(
    raw
      .split(/\r?\n/)
      .map((line) => /^([A-Z_]+)="?(.*?)"?$/.exec(line))
      .filter((match): match is RegExpExecArray => match !== null)
      .map((match): [string, string] => [match[1] ?? '', match[2] ?? '']),
  )
  const url = env.API_URL
  const anonKey = env.ANON_KEY
  const serviceKey = env.SERVICE_ROLE_KEY
  if (!url || !anonKey || !serviceKey) {
    throw new Error('Local Supabase is not running: start it with `pnpm db:start` (needs Docker).')
  }
  assertLocal(url)
  return { url, anonKey, serviceKey }
}

export function assertLocal(url: string): void {
  const { hostname } = new URL(url)
  if (hostname !== '127.0.0.1' && hostname !== 'localhost') {
    throw new Error(`The journey only runs against local Supabase, not ${hostname}.`)
  }
}
