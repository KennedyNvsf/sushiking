'use client'

import { REALTIME_SUBSCRIBE_STATES } from '@supabase/supabase-js'
import { useCallback, useEffect, useRef, useState } from 'react'

import { createClient } from '@/lib/supabase/client'

import { isToday, type StaffBooking } from './bookings'
import { BOOKING_COLUMNS, todayWindow, toStaffBooking } from './rows'

/**
 * Today's bookings, live (#17). Starts from the server's list and subscribes to Realtime changes
 * on reservations; RLS sends them to Sala and Gerente only. After a burst of changes it refetches
 * the day (a few dozen rows) rather than patching rows, and refetches when the tab comes back.
 * `refresh` lets an action show its result at once, without waiting for the event.
 */
const REFETCH_DEBOUNCE_MS = 200

export function useLiveBookings(
  initial: StaffBooking[],
  enabled = true,
): {
  bookings: StaffBooking[]
  live: boolean
  refresh: () => Promise<void>
  /** Showcase only: change the local list (nothing is saved). */
  replace: (next: StaffBooking[]) => void
} {
  const [bookings, setBookings] = useState(initial)
  const [live, setLive] = useState(false)
  const supabase = useRef<ReturnType<typeof createClient> | null>(null)

  const refresh = useCallback(async () => {
    if (!enabled) return
    supabase.current ??= createClient()
    const now = new Date()
    const { from, to } = todayWindow(now)
    const { data, error } = await supabase.current
      .from('reservations')
      .select(BOOKING_COLUMNS)
      .gte('arrival_at', from)
      .lt('arrival_at', to)
      .order('arrival_at')
    if (!error) {
      setBookings(data.map(toStaffBooking).filter((booking) => isToday(booking.arrivalAt, now)))
    }
  }, [enabled])

  useEffect(() => {
    // Off in the /dev/staff-reservas showcase, where sample rows must not be replaced.
    if (!enabled) return
    supabase.current ??= createClient()
    const client = supabase.current
    let timer: ReturnType<typeof setTimeout> | undefined
    let cancelled = false
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void refresh(), REFETCH_DEBOUNCE_MS)
    }

    const channel = client
      .channel('staff-reservations')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'reservations' }, schedule)
      .subscribe((status) => {
        if (cancelled) return
        setLive(status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED)
        if (status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED) schedule()
      })

    const onVisible = () => {
      if (document.visibilityState === 'visible') schedule()
    }
    document.addEventListener('visibilitychange', onVisible)

    return () => {
      cancelled = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisible)
      void client.removeChannel(channel)
    }
  }, [enabled, refresh])

  return { bookings, live: live || !enabled, refresh, replace: setBookings }
}
