import * as Sentry from '@sentry/nextjs'

import { sentryOptions } from '@/lib/sentry/options'

// Browser errors (Next.js runs this before the app hydrates).
Sentry.init(sentryOptions)
