'use client'

import { Toaster as SonnerToaster } from 'sonner'

import { MaskIcon } from './mask-icon'

/**
 * Toast · Figma 23:72, rendered by Sonner: ink bar, 22 px status ring, Body/S text, optional
 * action. Enters from the bottom; swipe to dismiss. Auto-dismiss and the error rule live in
 * ./toast.ts.
 */
const ring = (tone: string) => <MaskIcon src="/ui/status-ring.svg" className={`size-5.5 ${tone}`} />

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      gap={8}
      icons={{
        success: ring('text-brand-gold'),
        info: ring('text-status-limited'),
        warning: ring('text-status-limited'),
        error: ring('text-status-full'),
      }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-(--width) items-center gap-3.5 rounded-md bg-inverse px-5 py-4 text-body-s text-fg-inverse',
          icon: 'flex shrink-0',
          content: 'min-w-0 flex-1',
          title: 'text-body-s',
          actionButton: 'shrink-0 text-label text-fg-inverse',
        },
      }}
    />
  )
}
