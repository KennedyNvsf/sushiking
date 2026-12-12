import { Jost, Shippori_Mincho } from 'next/font/google'

/** Headlines (Shippori Mincho Medium; Regular for the larger display sizes). */
export const shipporiMincho = Shippori_Mincho({
  weight: ['400', '500'],
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-shippori-mincho',
})

/** UI, hero headline and prices. */
export const jost = Jost({
  weight: ['400', '500', '600'],
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-jost',
})
