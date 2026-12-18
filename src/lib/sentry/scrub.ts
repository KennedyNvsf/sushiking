import type { Breadcrumb, ErrorEvent } from '@sentry/nextjs'

/**
 * Personal-data scrubbing for every Sentry event (CLAUDE.md: never send booking names, phones or
 * contact messages). Belt and braces on top of `dataCollection` in ./options: whatever the SDK
 * still attaches passes through here before it leaves the browser or the server.
 */

const EMAIL = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi
// Portuguese and international phone numbers: +351 912 345 678, 912345678, 252 217 286, 00351…
const PHONE = /(?:\+|00)?\d[\d\s().-]{7,}\d/g
// The QR token is the key to a table: /mesa/<token>
const MESA_TOKEN = /\/mesa\/[^/?#\s]+/g

/** Replaces emails and phone-like numbers in free text. */
export function redactText(text: string): string {
  return text.replace(EMAIL, '[email]').replace(PHONE, '[phone]')
}

/**
 * Drops query string and hash (booking manage tokens, search terms) and hides QR tokens in the
 * path. Works on absolute URLs and on paths.
 */
export function scrubUrl(url: string): string {
  const withoutQuery = url.split(/[?#]/, 1)[0] ?? ''
  return withoutQuery.replace(MESA_TOKEN, '/mesa/[token]')
}

function scrubRecordUrls(
  data: Record<string, unknown> | undefined,
): Record<string, unknown> | undefined {
  if (!data) return data
  const scrubbed: Record<string, unknown> = {}
  for (const [key, value] of Object.entries(data)) {
    if (typeof value !== 'string') {
      scrubbed[key] = value
    } else if (key === 'url' || key === 'from' || key === 'to') {
      scrubbed[key] = scrubUrl(value)
    } else {
      scrubbed[key] = redactText(value)
    }
  }
  return scrubbed
}

/** Console output can contain anything; other breadcrumbs keep only scrubbed URLs and text. */
export function scrubBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  if (breadcrumb.category === 'console') return null
  return {
    ...breadcrumb,
    ...(breadcrumb.message !== undefined && { message: redactText(breadcrumb.message) }),
    ...(breadcrumb.data !== undefined && { data: scrubRecordUrls(breadcrumb.data) }),
  }
}

export function scrubEvent(event: ErrorEvent): ErrorEvent {
  const scrubbed: ErrorEvent = { ...event }

  delete scrubbed.user
  delete scrubbed.extra
  delete scrubbed.server_name

  if (scrubbed.request) {
    scrubbed.request = {
      ...(scrubbed.request.method !== undefined && { method: scrubbed.request.method }),
      ...(scrubbed.request.url !== undefined && { url: scrubUrl(scrubbed.request.url) }),
    }
  }
  if (scrubbed.transaction) scrubbed.transaction = scrubUrl(scrubbed.transaction)
  if (scrubbed.message) scrubbed.message = redactText(scrubbed.message)

  if (scrubbed.exception?.values) {
    scrubbed.exception = {
      ...scrubbed.exception,
      values: scrubbed.exception.values.map((exception) => ({
        ...exception,
        ...(exception.value !== undefined && { value: redactText(exception.value) }),
      })),
    }
  }

  if (scrubbed.breadcrumbs) {
    scrubbed.breadcrumbs = scrubbed.breadcrumbs
      .map(scrubBreadcrumb)
      .filter((breadcrumb): breadcrumb is Breadcrumb => breadcrumb !== null)
  }

  if (scrubbed.tags) {
    scrubbed.tags = Object.fromEntries(
      Object.entries(scrubbed.tags).map(([key, value]) => [
        key,
        typeof value === 'string' ? (key === 'url' ? scrubUrl(value) : redactText(value)) : value,
      ]),
    )
  }

  return scrubbed
}
