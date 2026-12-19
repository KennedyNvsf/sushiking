import 'server-only'

import { headers } from 'next/headers'

/**
 * A rate-limit key for the visitor: SHA-256 of their IP (from Vercel's x-forwarded-for) and a
 * purpose, so a contact key never matches a booking key. The raw IP is never stored or logged.
 */
export async function clientKey(purpose: 'contact' | 'booking'): Promise<string> {
  const list = await headers()
  const ip =
    list.get('x-forwarded-for')?.split(',')[0]?.trim() ?? list.get('x-real-ip') ?? 'unknown'
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`sk-${purpose}:${ip}`),
  )
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
