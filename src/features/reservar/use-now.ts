'use client'

import { useEffect, useState } from 'react'

/**
 * The current time, ticking every 30 s, so slots that pass while the page is open drop out. It
 * starts from the server's clock (passed in) so the first client render matches the HTML.
 */
export function useNow(serverNow: string, everyMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date(serverNow))
  useEffect(() => {
    const tick = () => {
      setNow(new Date())
    }
    tick()
    const id = setInterval(tick, everyMs)
    return () => {
      clearInterval(id)
    }
  }, [everyMs])
  return now
}
