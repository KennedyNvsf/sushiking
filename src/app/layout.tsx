import type { Metadata } from 'next'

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
      <body>{children}</body>
    </html>
  )
}
