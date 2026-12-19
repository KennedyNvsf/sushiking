import Image from 'next/image'
import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { TextLink } from '@/components/ui/text-link'
import { home } from '@/content/home'
import { prices } from '@/content/prices'
import { formatPrice } from '@/features/cardapio/menu'

import { RiseText } from '@/components/reveal/rise-text'
import { stagger } from '@/components/reveal/stagger'
import { TodayStatus } from '../today-status'

/**
 * Hero · Figma 35:402 (desktop) / 24:150 (mobile). Always black: the photo is shot on black and
 * blends into it (tone contract), so the band uses black rather than the ink token. The header sits
 * over it transparent (data-nav-hero). Load sequence (reveal.css, decided before paint by
 * src/lib/intro/intro-script.ts): the photo fades up from black; on the first visit of a session
 * the emblem draws and lands in the header logo; the navbar comes in; then the copy rises in a
 * stagger and the info rail comes last. Tablets (768–1023) get the photo full-bleed behind the copy.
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
      <dd className="rise-item text-price-s text-fg md:text-price-m" style={rise}>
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
      <div className="hero-photo absolute top-24 -left-10 h-93.5 w-140 md:inset-0 md:h-full md:w-full lg:inset-y-0 lg:top-0 lg:-right-1/5 lg:left-1/4 lg:h-auto lg:w-auto">
        <Image
          src="/images/home/hero-camarao-novilho-chapa.jpg"
          alt={t.photoAlt}
          fill
          preload
          sizes="(min-width: 1024px) 95vw, (min-width: 768px) 100vw, 560px"
          className="object-cover md:object-[60%_35%] lg:object-center"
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
        className="absolute inset-x-0 top-82.5 h-50 bg-linear-to-b from-transparent to-black md:hidden"
      />
      {/* Tablet: the copy sits over the lower part of the full-bleed photo. */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 hidden h-3/5 bg-linear-to-b from-transparent via-black/75 via-45% to-black md:block lg:hidden"
      />

      <div className="relative mx-auto flex max-w-360 flex-col gap-5 px-6 pt-98.5 pb-10 md:min-h-dvh md:justify-end md:gap-6 md:px-12 md:pt-40 md:pb-16 lg:min-h-225 lg:justify-start lg:gap-7 lg:px-20 lg:pt-57.5 lg:pb-20">
        <p className="hero-fade text-overline text-brand-gold-text" style={stagger(0)}>
          {t.overline}
        </p>
        <h1 id="home-hero-title" className="text-mobile-hero text-fg md:text-display-hero">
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
        <dl
          className="hero-rail hero-fade flex items-start whitespace-nowrap lg:mt-28"
          style={stagger(6)}
        >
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
      {/* Load sequence step 2 (reveal.css): the emblem draws, then lands in the header logo. */}
      <div aria-hidden="true" className="hero-emblem">
        <svg viewBox="0 0 55.4345 63.2965" fill="none" className="absolute inset-0 size-full">
          <circle
            cx="27.717"
            cy="35.6"
            r="25.74"
            strokeWidth="2.2"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset="0"
            transform="rotate(-90 27.717 35.6)"
            className="stroke-brand-gold"
          />
        </svg>
        <span className="hero-emblem-art absolute inset-0">
          <Image src="/brand/lockup-emblem.svg" alt="" fill sizes="160px" loading="eager" />
        </span>
      </div>
    </section>
  )
}
