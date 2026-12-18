'use client'

import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { Dialog } from 'radix-ui'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { shell } from '@/content/shell'

import { Logo } from './logo'
import { NavLinks } from './nav-links'

/**
 * Nav / Mobile 89:202: "Menu" opens a full-screen sheet with the four pages and Reservar mesa.
 * Radix Dialog traps focus, closes on Esc and returns focus to the trigger. The open sheet is not
 * drawn in Figma (design gap, docs/tech-debt.md); it is built from existing tokens and components.
 * Motion: sheet curve (400 ms enter, ~280 ms exit); reduced motion keeps only the fade.
 */
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const close = () => {
    setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-label text-fg">
        {shell.mobileMenu.open}
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content forceMount asChild aria-describedby={undefined}>
              <motion.div
                initial={{ y: '100%', opacity: 0 }}
                animate={{
                  y: 0,
                  opacity: 1,
                  transition: { duration: 0.4, ease: [0.32, 0.72, 0, 1] },
                }}
                exit={{
                  y: '100%',
                  opacity: 0,
                  transition: { duration: 0.28, ease: [0.32, 0.72, 0, 1] },
                }}
                className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-canvas px-6 pt-5 pb-8 text-fg"
              >
                <Dialog.Title className="sr-only">{shell.mobileMenu.title}</Dialog.Title>
                <div className="flex h-12 items-center justify-between">
                  <Logo />
                  <Dialog.Close className="-mr-2 inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-label text-fg">
                    {shell.mobileMenu.close}
                  </Dialog.Close>
                </div>
                <nav aria-label={shell.nav.label} className="mt-10">
                  <NavLinks
                    onNavigate={close}
                    className="border-b border-border-subtle"
                    linkClassName="flex border-t border-border-subtle py-5 text-h4 aria-[current=page]:border-b-0 aria-[current=page]:pb-5"
                  />
                </nav>
                <Button asChild className="mt-auto w-full">
                  <Link href={shell.nav.cta.href} onClick={close}>
                    {shell.nav.cta.label}
                  </Link>
                </Button>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
