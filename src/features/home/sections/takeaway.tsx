import Image from 'next/image'
import type { ReactNode } from 'react'

import { MaskIcon } from '@/components/ui/mask-icon'
import { home } from '@/content/home'
import { restaurant } from '@/content/restaurant'
import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

import { stagger } from '@/components/reveal/stagger'
import { DeliveryLoop } from '../takeaway/delivery-loop'

/**
 * Takeaway · Figma 37:522 (desktop) / 24:266 (mobile). The delivery illustration is composed from its
 * Figma parts at their exact positions and plays the 7 s loop (motion-spec §4c; DeliveryLoop).
 * Delivery rows show the real Uber Eats and Bolt marks and become links once the listing URLs exist
 * (tech-debt #20).
 */
const t = home.takeaway

// Figma 58:846 (720 × 560): each part's inset as drawn.
const scene = [
  { src: 'house', inset: '18.93% 7.36% 16.96% 66.53%' },
  { src: 'ground', inset: '83.04% 7.22% 16.96% 8.61%' },
  { src: 'scooter-wheels', inset: '72.14% 48.75% 17.14% 21.11%' },
  { src: 'scooter', inset: '56.43% 48.47% 22.5% 20.41%' },
  { src: 'rack-food-bag', inset: '53.93% 70.14% 36.79% 23.06%' },
  { src: 'rider', inset: '36.6% 41.25% 26.61% 32.67%' },
  { src: 'receiving-person', inset: '39% 17.22% 17.14% 62.25%' },
  { src: 'handover-food-bag', inset: '49.78% 35.56% 39.46% 57.08%' },
] as const

function Part({ src, className }: { src: (typeof scene)[number]['src']; className?: string }) {
  const part = scene.find((item) => item.src === src)
  if (!part) return null
  return (
    <span className={cn('absolute', className)} style={{ inset: part.inset }}>
      <Image src={`/images/home/takeaway/${part.src}.svg`} alt="" fill sizes="720px" />
    </span>
  )
}

// Real marks (Iconify, CC0 SVGs; docs/guides/images.md), in ink so they sit with the copy.
const DELIVERY_LOGOS: Record<string, string> = {
  'Uber Eats': '/images/home/takeaway/logos/ubereats.svg',
  'Bolt Food': '/images/home/takeaway/logos/bolt.svg',
}

function DeliveryLogo({ label }: { label: string }) {
  const src = DELIVERY_LOGOS[label]
  return src ? <Image src={src} alt="" width={24} height={24} className="size-6" /> : null
}

const delivery = shell.footer.columns[1].links.filter((link) => link.label !== 'Instagram')

function Row({
  icon,
  title,
  subtitle,
  href,
  last = false,
}: {
  icon: ReactNode
  title: string
  subtitle: string
  href: string | null
  last?: boolean
}) {
  const content = (
    <>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-fg text-h4">{title}</span>
        <span className="text-fg-muted text-body-s">{subtitle}</span>
      </span>
      {href && <MaskIcon src="/ui/arrow-outbound.svg" className="size-5 text-fg" />}
    </>
  )
  const className = cn(
    'flex items-center gap-5 border-t border-border-subtle py-5',
    last && 'border-b',
  )
  return href ? (
    <a
      href={href}
      className={cn(
        className,
        'transition-opacity duration-(--dur-fast) ease-out hover:opacity-70',
      )}
    >
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  )
}

export function Takeaway() {
  return (
    <section
      data-reveal
      aria-labelledby="home-takeaway-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-23.5"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-6 lg:grid lg:grid-cols-[480fr_720fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col gap-6">
          <p className="reveal-left text-overline text-brand-gold-text" style={stagger(0)}>
            {t.overline}
          </p>
          <h2
            id="home-takeaway-title"
            style={stagger(1)}
            className="reveal-left font-serif text-mobile-h1 text-fg lg:text-h1 wide:text-display-l"
          >
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p
            className="reveal-left max-w-105 text-fg-muted text-body-m lg:text-body-l"
            style={stagger(2)}
          >
            <span className="lg:hidden">{t.leadMobile}</span>
            <span className="hidden lg:inline">{t.leadDesktop}</span>
          </p>
          <ul className="reveal-list-left order-last mt-2 lg:order-none lg:mt-6" style={stagger(3)}>
            {delivery.map((link) => (
              <li key={link.label}>
                <Row
                  icon={
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface"
                    >
                      <DeliveryLogo label={link.label} />
                    </span>
                  }
                  title={link.label}
                  subtitle={t.delivery}
                  href={link.href}
                />
              </li>
            ))}
            <li>
              <Row
                icon={
                  <Image
                    src="/ui/pickup.svg"
                    alt=""
                    width={40}
                    height={40}
                    className="size-10 shrink-0"
                  />
                }
                title={t.pickup}
                subtitle={`Ligue ${restaurant.phone.display}`}
                href={`tel:${restaurant.phone.tel}`}
                last
              />
            </li>
          </ul>
        </div>
        {/* The scene on its paper tile (motion-spec §4c). */}
        <div className="reveal-right rounded-md bg-surface p-6 md:p-10" style={stagger(1)}>
          <DeliveryLoop label={t.illustrationAlt}>
            <Part src="house" />
            <Part src="ground" />
            <Part src="receiving-person" />
            {/* Everything that rides: one group so it enters and leaves together. */}
            <div className="rider-group absolute inset-0">
              <div className="rider-bob absolute inset-0">
                <Part src="scooter-wheels" />
                <Part src="scooter" />
                <Part src="rider" />
                <Part src="rack-food-bag" className="rack-bag" />
              </div>
            </div>
            <Part src="handover-food-bag" className="handover-bag" />
          </DeliveryLoop>
        </div>
      </div>
    </section>
  )
}
