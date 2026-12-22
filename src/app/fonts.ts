import { Jost, Shippori_Mincho } from 'next/font/google'

/**
 * Headlines (Shippori Mincho Medium; Regular for the larger display sizes).
 * A Japanese family: Google splits it into ~100 numbered unicode-range slices, which don't match
 * "latin", so next/font preloaded every one (3.8 MB on Home, #20). Without preload the browser
 * fetches only the slices for the characters a page actually uses.
 */
export const shipporiMincho = Shippori_Mincho({
  weight: ['400', '500'],
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  preload: false,
  variable: '--font-shippori-mincho',
})

/** UI, hero headline and prices. */
export const jost = Jost({
  weight: ['400', '500', '600'],
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-jost',
})
