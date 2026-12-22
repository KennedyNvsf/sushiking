import { staff } from '@/content/staff'
import { cn } from '@/lib/cn'

import type { DisplayStatus } from './bookings'

/**
 * Booking status · Figma 136:22. Dot + word + colour, never colour alone; Não veio and Cancelada
 * use a dashed outline. Atrasada uses the error colour, A chegar the gold text colour.
 */
const tone: Record<DisplayStatus, { box: string; dot: string }> = {
  confirmada: { box: 'border-border-strong text-fg', dot: 'bg-fg' },
  a_chegar: { box: 'border-brand-gold-text text-brand-gold-text', dot: 'bg-brand-gold-text' },
  atrasada: { box: 'border-status-full text-status-full', dot: 'bg-status-full' },
  sentada: { box: 'border-status-available text-status-available', dot: 'bg-status-available' },
  nao_veio: { box: 'border-dashed border-border-strong text-fg-muted', dot: 'bg-fg-muted' },
  cancelada: { box: 'border-dashed border-border-strong text-fg-muted', dot: 'bg-fg-muted' },
}

export function BookingStatusTag({ status }: { status: DisplayStatus }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-xs border px-2 py-0.75 text-overline whitespace-nowrap',
        tone[status].box,
      )}
    >
      <span aria-hidden="true" className={cn('size-1.5 rounded-full', tone[status].dot)} />
      {staff.reservas.status[status]}
    </span>
  )
}
