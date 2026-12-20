'use client'

import { REALTIME_SUBSCRIBE_STATES } from '@supabase/supabase-js'
import { useEffect, useState } from 'react'

import { createClient } from '@/lib/supabase/client'

import { SLOT_COLUMNS, type Slot, toSlot } from './slots'

/**
 * Today's slots, live (ticket #9). Starts from the server's list, subscribes to Realtime changes
 * on the public slot_availability, and refetches the whole day (44 small rows) after a burst of
 * changes: simpler and safer than patching rows one by one. Also refetches when the tab comes
 * back, since a sleeping tab misses events. `live` is false while disconnected, so the UI can
 * say the times may be out of date.
 */
const REFETCH_DEBOUNCE_MS = 250

export function useLiveSlots(initial: Slot[], enabled = true): { slots: Slot[]; live: boolean } {
  const [slots, setSlots] = useState(initial)
  const [live, setLive] = useState(false)

  useEffect(() => {
    // Off in the /dev/reservar showcase, where sample slots must not be replaced by the real day.
    if (!enabled) return
    const supabase = createClient()
    let timer: ReturnType<typeof setTimeout> | undefined
    let cancelled = false

    const refetch = async () => {
      const { data, error } = await supabase
        .from('slot_availability')
        .select(SLOT_COLUMNS)
        .order('arrival_at')
        .order('party_size')
      if (!cancelled && !error) setSlots(data.map(toSlot))
    }
    const schedule = () => {
      clearTimeout(timer)
      timer = setTimeout(() => void refetch(), REFETCH_DEBOUNCE_MS)
    }

    const channel = supabase
      .channel('slot-availability')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'slot_availability' },
        schedule,
      )
      .subscribe((status) => {
        if (cancelled) return
        setLive(status === REALTIME_SUBSCRIBE_STATES.SUBSCRIBED)
        // Catch up on anything missed before (or while not) subscribed.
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
      void supabase.removeChannel(channel)
    }
  }, [enabled])

  return { slots, live: live || !enabled }
}
