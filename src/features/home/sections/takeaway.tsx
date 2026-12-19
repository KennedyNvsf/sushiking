import Image from 'next/image'
import type { ReactNode } from 'react'

import { MaskIcon } from '@/components/ui/mask-icon'
import { home } from '@/content/home'
import { restaurant } from '@/content/restaurant'
import { shell } from '@/content/shell'
import { cn } from '@/lib/cn'

/**
 * Takeaway · Figma 37:522 (desktop) / 24:266 (mobile). Static frame of the delivery illustration,
 * composed from its Figma parts at their exact positions (the 7 s loop is #18). Delivery rows become
 * links once the listing URLs exist (tech-debt #20); the logos are pending (tech-debt #3).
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
      aria-labelledby="home-takeaway-title"
      className="px-6 py-22 md:px-12 lg:px-20 lg:py-24 wide:py-23.5"
    >
      <div className="mx-auto flex max-w-320 flex-col gap-6 lg:grid lg:grid-cols-[480fr_720fr] lg:items-center lg:gap-12 wide:gap-24">
        <div className="flex flex-col gap-6">
          <p className="text-overline text-brand-gold-text">{t.overline}</p>
          <h2
            id="home-takeaway-title"
            className="font-serif text-mobile-h1 text-fg lg:text-h1 wide:text-display-l"
          >
            {t.title[0]}
            <br />
            {t.title[1]}
          </h2>
          <p className="max-w-105 text-fg-muted text-body-m lg:text-body-l">
            <span className="lg:hidden">{t.leadMobile}</span>
            <span className="hidden lg:inline">{t.leadDesktop}</span>
          </p>
          <ul className="order-last mt-2 lg:order-none lg:mt-6">
            {delivery.map((link) => (
              <li key={link.label}>
                <Row
                  icon={
                    <span
                      aria-hidden="true"
                      className="size-10 shrink-0 rounded-md border border-dashed border-border-subtle bg-surface"
                    />
                  }
                  title={link.label}
                  subtitle={t.delivery}
                  href={link.href}
                />
              </li>
            ))}
            <li>
              <Row
                icon={<MaskIcon src="/ui/pickup.svg" className="size-10 text-fg" />}
                title={t.pickup}
                subtitle={`Ligue ${restaurant.phone.display}`}
                href={`tel:${restaurant.phone.tel}`}
                last
              />
            </li>
          </ul>
        </div>
        <div
          role="img"
          aria-label={t.illustrationAlt}
          className="relative aspect-[720/560] w-full md:max-w-150 lg:max-w-none"
        >
          {scene.map((part) => (
            <span key={part.src} className="absolute" style={{ inset: part.inset }}>
              <Image src={`/images/home/takeaway/${part.src}.svg`} alt="" fill sizes="720px" />
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
