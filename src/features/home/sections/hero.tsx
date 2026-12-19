import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { TextLink } from '@/components/ui/text-link'
import { home } from '@/content/home'
import { prices } from '@/content/prices'
import { formatPrice } from '@/features/cardapio/menu'

import { HeroIntro } from '../hero-intro'
import { RiseText } from '@/components/reveal/rise-text'
import { stagger } from '@/components/reveal/stagger'
import { TodayStatus } from '../today-status'

/**
 * Hero · Figma 35:402 (desktop) / 24:150 (mobile). Always black: the photo is shot on black and
 * blends into it (tone contract), so the band uses black rather than the ink token. The header sits
 * over it transparent (data-nav-hero). Load reveal (reveal.css): the photo fades up from black, the
 * headline rises word by word, the info rail comes last; the CTAs are usable from the first frame.
 * Once per session, HeroIntro draws the emblem's ring and hands the emblem to the header logo.
 */
const t = home.hero

function RailItem({
  label,
  children,
  index,
  first = false,
}: {
  label: string
  children: React.ReactNode
  index: number
  first?: boolean
}) {
  const rise = { '--i': index } as React.CSSProperties
  return (
    <div
      className={
        first
          ? 'rise-clip flex flex-col gap-1 pr-4 lg:gap-1.5 lg:pr-8'
          : 'rise-clip flex flex-col gap-1 border-l border-border-subtle px-4 lg:gap-1.5 lg:px-8'
      }
    >
      <dt className="rise-item text-overline text-fg-muted" style={rise}>
        {label}
      </dt>
      <dd className="rise-item text-price-s text-fg lg:text-price-m" style={rise}>
        {children}
      </dd>
    </div>
  )
}

export function Hero() {
  return (
    <section
      data-nav-hero
      data-hero-intro
      data-section="dark"
      aria-labelledby="home-hero-title"
      className="relative -mt-(--site-header-h) overflow-hidden bg-black! lg:min-h-225"
    >
      <div className="hero-photo absolute top-24 -left-10 h-93.5 w-140 lg:inset-y-0 lg:top-0 lg:-right-1/5 lg:left-1/4 lg:h-auto lg:w-auto">
        <Image
          src="/images/home/hero-camarao-novilho-chapa.jpg"
          alt={t.photoAlt}
          fill
          preload
          sizes="(min-width: 1024px) 95vw, 560px"
          className="object-cover"
        />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-1/4 hidden w-225 bg-linear-to-r from-black via-black/60 via-45% to-transparent lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 hidden h-65 bg-linear-to-b from-transparent to-black/85 lg:block"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-45 bg-linear-to-b from-black/55 to-transparent opacity-60"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-82.5 h-50 bg-linear-to-b from-transparent to-black lg:hidden"
      />

      <div className="relative mx-auto flex max-w-360 flex-col gap-5 px-6 pt-98.5 pb-10 lg:min-h-225 lg:gap-7 lg:px-20 lg:pt-57.5 lg:pb-20">
        <p className="hero-fade text-overline text-brand-gold-text" style={stagger(0)}>
          {t.overline}
        </p>
        <h1 id="home-hero-title" className="text-mobile-hero text-fg lg:text-display-hero">
          <RiseText lines={t.headline} />
        </h1>
        <p className="hero-fade max-w-110 text-fg-muted text-body-l" style={stagger(4)}>
          {t.lead}
        </p>
        <div className="hero-fade flex flex-wrap items-center gap-3 lg:gap-5" style={stagger(5)}>
          <Button asChild>
            <Link href={t.primary.href}>{t.primary.label}</Link>
          </Button>
          <Button asChild variant="secondary" className="lg:hidden">
            <Link href={t.secondaryMobile.href}>{t.secondaryMobile.label}</Link>
          </Button>
          <TextLink href={t.secondaryDesktop.href} className="hidden lg:inline-flex">
            {t.secondaryDesktop.label}
          </TextLink>
        </div>
        <dl className="hero-rail flex items-start whitespace-nowrap lg:mt-28">
          <RailItem label={t.rail.lunch} index={0} first>
            {formatPrice(prices.lunchCents)}
          </RailItem>
          <RailItem label={t.rail.dinner} index={1}>
            {formatPrice(prices.dinnerCents)}
          </RailItem>
          <RailItem label={t.rail.today} index={2}>
            <span className="lg:hidden">
              <TodayStatus variant="short" />
            </span>
            <span className="hidden lg:inline">
              <TodayStatus variant="long" />
            </span>
          </RailItem>
        </dl>
        <p
          className="hero-fade absolute right-20 bottom-16 hidden items-center gap-3 text-caption text-fg-muted lg:flex"
          style={stagger(9)}
        >
          <span aria-hidden="true" className="h-px w-8 bg-brand-gold" />
          {t.caption}
        </p>
      </div>
      <HeroIntro />
    </section>
  )
}
