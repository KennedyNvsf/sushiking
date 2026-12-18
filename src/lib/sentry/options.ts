import type { ExhaustiveDataCollection } from '@sentry/nextjs'

import { scrubBreadcrumb, scrubEvent } from './scrub'

/**
 * Options shared by the browser, Node and edge Sentry clients (brief §17: errors only, PII
 * scrubbed). Tracing, replay, logs and profiling are off: they are not in scope and replay would
 * record what guests type. Without a DSN (local, CI) Sentry stays disabled.
 */
const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN

/**
 * Nothing personal is collected. `satisfies ExhaustiveDataCollection` makes the build fail when an
 * SDK update adds a new category, so each one is decided before anything new is sent.
 */
const dataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: { request: false, response: false },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  // Local variables could hold a booking name or phone number.
  stackFrameVariables: false,
  // Lines of our own source code around the error: no guest data.
  frameContextLines: 5,
} satisfies ExhaustiveDataCollection

export const sentryOptions = {
  dsn,
  enabled: Boolean(dsn),
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? 'development',
  dataCollection,
  beforeSend: scrubEvent,
  beforeBreadcrumb: scrubBreadcrumb,
}
