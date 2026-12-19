import type { Metadata } from 'next'

import { MotionProvider } from '@/components/providers/motion-provider'
import { Toaster } from '@/components/ui/toaster'
import { site } from '@/content/site'
import { INTRO_SCRIPT } from '@/lib/intro/intro-script'

import { jost, shipporiMincho } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // suppressHydrationWarning: the intro script sets data-intro on <html> before React hydrates.
    <html
      lang={site.locale}
      className={`${shipporiMincho.variable} ${jost.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      </head>
      <body>
        <MotionProvider>{children}</MotionProvider>
        <Toaster />
      </body>
    </html>
  )
}
