import * as Sentry from '@sentry/nextjs'
import { z } from 'zod'

import { sentryOptions } from '@/lib/sentry/options'

// Browser errors (Next.js runs this before the app hydrates).
Sentry.init(sentryOptions)

// The CSP forbids eval, so Zod must not probe for it with new Function() (a console CSP
// violation on every page with a form, #20); validation is the same without the fast path.
z.config({ jitless: true })

// Required export for Next.js navigations; a no-op while tracing is off.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
