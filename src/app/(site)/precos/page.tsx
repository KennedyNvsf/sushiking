import type { Metadata } from 'next'

import { precos } from '@/content/precos'
import { ComoFunciona } from '@/features/precos/como-funciona'
import { PrecosIntro } from '@/features/precos/precos-intro'

export const metadata: Metadata = {
  title: precos.meta.title,
  description: precos.meta.description,
}

/** Preços · Figma 118:718 (desktop) / 118:851 (mobile). Static. */
export default function PrecosPage() {
  return (
    <>
      <PrecosIntro />
      <ComoFunciona />
    </>
  )
}
