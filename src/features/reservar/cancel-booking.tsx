'use client'

import { Check, X } from 'lucide-react'
import { useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { reservar } from '@/content/reservar'

import { cancelReservation } from './actions'

/**
 * "Cancelar reserva" on the manage page. One press cancels (the guest came here to do this;
 * the hint says it can't be undone). The button blocks repeat presses while pending; the result
 * replaces it and is announced.
 */
const t = reservar.manage

export function CancelBooking({ token }: { token: string }) {
  const [pending, startTransition] = useTransition()
  const [result, setResult] = useState<'cancelled' | 'not_cancellable' | 'failed' | null>(null)

  if (result === 'cancelled') {
    return (
      <p role="status" className="mt-8 flex items-center gap-2 text-fg text-body-l">
        <Check aria-hidden="true" className="size-5 text-status-available" />
        {t.cancelled}
      </p>
    )
  }

  return (
    <div className="mt-8 flex flex-col items-start gap-3">
      <Button
        variant="secondary"
        loading={pending}
        onClick={() => {
          startTransition(async () => {
            const outcome = await cancelReservation(token)
            setResult(
              outcome.ok
                ? 'cancelled'
                : outcome.reason === 'not_cancellable'
                  ? 'not_cancellable'
                  : 'failed',
            )
          })
        }}
      >
        {t.cancel}
      </Button>
      <p className="text-caption text-fg-muted">{t.cancelHint}</p>
      {result && (
        <p role="alert" className="flex items-center gap-1.5 text-caption text-status-full">
          <X aria-hidden="true" className="size-3.5 shrink-0" strokeWidth={2} />
          {result === 'not_cancellable' ? t.notCancellable : reservar.errors.failed}
        </p>
      )}
    </div>
  )
}
