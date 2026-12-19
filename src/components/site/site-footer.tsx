import Image from 'next/image'
import Link from 'next/link'

import { shell, type ShellLink } from '@/content/shell'

/**
 * Footer · Home desktop 37:557: dark band, primary lockup, Visitar / Seguir / Legal columns,
 * credit. Figma draws desktop only; below 1024 px the same content stacks (design gap).
 */

// Lockup parts placed exactly as in Figma 37:558 (150 × 132): emblem, wordmark, "ASIA FOOD".
const lockupParts = [
  { src: '/brand/lockup-emblem.svg', inset: '8.42% 35% 43.65% 28.04%' },
  { src: '/brand/lockup-wordmark.svg', inset: '72.31% 7.32% 16.58% 7.26%' },
  { src: '/brand/lockup-asiafood.svg', inset: '86.24% 26.32% 7.4% 26.07%' },
] as const

function FooterLink({ link }: { link: ShellLink }) {
  // Tap targets reach 44 px on phones; desktop keeps Figma's 10 px rhythm.
  const className =
    'inline-block py-3 text-body-s text-fg transition-opacity duration-(--dur-fast) ease-out hover:opacity-70 md:py-0'

  if (link.href === null) {
    // Destination not available yet (delivery listings, privacy page): see docs/tech-debt.md.
    return <span className="inline-block py-3 text-fg text-body-s md:py-0">{link.label}</span>
  }
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
        <span className="sr-only"> {shell.footer.newTab}</span>
      </a>
    )
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  )
}

export function SiteFooter() {
  return (
    <footer data-section="dark" className="px-6 pt-16 pb-14 md:px-12 md:pt-20 lg:px-20">
      <div className="mx-auto flex max-w-320 flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <Link
          href="/"
          aria-label={shell.logoLabel}
          className="relative -ml-2.75 block h-33 w-37.5 shrink-0 lg:ml-0"
        >
          {lockupParts.map((part) => (
            <span key={part.src} className="absolute" style={{ inset: part.inset }}>
              <Image src={part.src} alt="" fill sizes="150px" />
            </span>
          ))}
        </Link>

        <nav aria-label={shell.footer.label}>
          <ul className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 md:gap-x-16 lg:flex">
            {shell.footer.columns.map((column) => (
              <li key={column.title} className="flex flex-col md:gap-2.5">
                <h2 className="pb-1 text-overline text-fg-muted md:pb-0">{column.title}</h2>
                <ul className="flex flex-col md:gap-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <FooterLink link={link} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </nav>

        <p className="border-t border-border-subtle pt-6 text-caption text-fg-muted lg:border-0 lg:pt-0">
          {shell.footer.credit}
        </p>
      </div>
    </footer>
  )
}
