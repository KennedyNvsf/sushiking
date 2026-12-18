import * as Sentry from '@sentry/nextjs'

import { sentryOptions } from '@/lib/sentry/options'

// Browser errors (Next.js runs this before the app hydrates).
Sentry.init(sentryOptions)

// Required export for Next.js navigations; a no-op while tracing is off.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
