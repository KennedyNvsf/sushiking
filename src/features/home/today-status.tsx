'use client'

import { useSyncExternalStore } from 'react'

import { lisbonMinutes, todayFallback, todayStatus, type TodayVariant } from './today'

// A minute clock as an external store: no state set inside effects, and the server snapshot is
// null, so the static HTML carries the fallback and the browser swaps in the live line.
const subscribe = (onChange: () => void) => {
  const id = window.setInterval(onChange, 30_000)
  return () => {
    window.clearInterval(id)
  }
}
const getSnapshot = () => lisbonMinutes(new Date())
const getServerSnapshot = () => null

export function TodayStatus({ variant }: { variant: TodayVariant }) {
  const minutes = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return <>{minutes === null ? todayFallback : todayStatus(minutes, variant)}</>
}
