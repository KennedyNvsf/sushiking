import type { Metadata } from 'next'

import { home } from '@/content/home'
import { RevealObserver } from '@/features/home/reveal/reveal-observer'
import '@/features/home/reveal/reveal.css'
import { Cardapio } from '@/features/home/sections/cardapio'
import { FeitoNaHora } from '@/features/home/sections/feito-na-hora'
import { Hero } from '@/features/home/sections/hero'
import { Horario } from '@/features/home/sections/horario'
import { PecaNaMesa } from '@/features/home/sections/peca-na-mesa'
import { Precos } from '@/features/home/sections/precos'
import { Reservar } from '@/features/home/sections/reservar'
import { Salao } from '@/features/home/sections/salao'
import { SalaoSequenceLoader } from '@/features/home/sections/salao-sequence-loader'
import { Takeaway } from '@/features/home/sections/takeaway'

export const metadata: Metadata = { title: home.meta.title }

/** Home · Figma 35:401 (desktop) / 24:149 (mobile). Section order from handoff §6. */
export default function HomePage() {
  return (
    <>
      <Hero />
      <Precos />
      <FeitoNaHora />
      <Cardapio />
      {/* Pinned together on desktop: the O salão sequence hands the emblem to Reservar's ring. */}
      <div id="home-salao-reservar" className="relative">
        <Salao />
        <Reservar />
        <SalaoSequenceLoader />
      </div>
      <PecaNaMesa />
      <Takeaway />
      <Horario />
      <RevealObserver />
    </>
  )
}
