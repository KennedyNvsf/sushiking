import type { Metadata } from 'next'

import { MotionProvider } from '@/components/providers/motion-provider'
import { Toaster } from '@/components/ui/toaster'
import { site } from '@/content/site'

import { jost, shipporiMincho } from './fonts'
import './globals.css'

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
}

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang={site.locale} className={`${shipporiMincho.variable} ${jost.variable}`}>
      <body>
        <MotionProvider>{children}</MotionProvider>
        <Toaster />
      </body>
    </html>
  )
}
