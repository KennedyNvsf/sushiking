import { RevealObserver } from '@/components/reveal/reveal-observer'
import '@/components/reveal/reveal.css'
import { ReserveBar } from '@/components/site/reserve-bar'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { SkipLink } from '@/components/site/skip-link'

/**
 * Public website shell (ticket #3): skip link, fixed header, main, dark footer and the mobile
 * reserve bar. Main is padded below the fixed header; a page with a dark hero pulls the hero up
 * under the header with -mt-(--site-header-h) and marks it data-nav-hero (ticket #4).
 */
export default function SiteLayout({ children }: LayoutProps<'/'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className="flex-1 pt-(--site-header-h) focus:outline-none">
        {children}
      </main>
      <SiteFooter />
      <ReserveBar />
      <RevealObserver />
    </div>
  )
}
