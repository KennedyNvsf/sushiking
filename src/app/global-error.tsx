'use client'

import * as Sentry from '@sentry/nextjs'
import { useEffect } from 'react'

import { Button } from '@/components/ui/button'
import { errors } from '@/content/errors'
import { site } from '@/content/site'

import { jost, shipporiMincho } from './fonts'
import './globals.css'

/**
 * Last-resort error page: replaces the root layout when it fails, so it renders its own html and
 * body. Reports the error to Sentry (scrubbed in src/lib/sentry). Not drawn in Figma; built from
 * the base components.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang={site.locale} className={`${shipporiMincho.variable} ${jost.variable}`}>
      <body>
        <main className="flex min-h-dvh flex-col items-start justify-center gap-6 px-6 md:px-20">
          <h1 className="font-serif text-mobile-h1 md:text-h1">{errors.global.title}</h1>
          <p className="text-fg-muted text-body-l">{errors.global.body}</p>
          <Button onClick={reset}>{errors.global.retry}</Button>
        </main>
      </body>
    </html>
  )
}
