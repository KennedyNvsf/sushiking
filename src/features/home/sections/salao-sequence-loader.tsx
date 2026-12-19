'use client'

import dynamic from 'next/dynamic'
import { useSyncExternalStore } from 'react'

import { DESKTOP_MOTION, useMedia } from '../motion/use-media'

/**
 * Loads the O salão sequence (and GSAP with it) only on desktop with motion allowed and without
 * Save-Data (motion-spec §4b): phones never download it. Otherwise the static section stays.
 */
const SalaoSequence = dynamic(
  () => import('@/features/salao/salao-sequence').then((module) => module.SalaoSequence),
  { ssr: false },
)

function hasSaveData(value: Navigator): value is Navigator & { connection: { saveData: boolean } } {
  return (
    'connection' in value &&
    typeof value.connection === 'object' &&
    value.connection !== null &&
    'saveData' in value.connection
  )
}

const subscribeNever = () => () => undefined

export function SalaoSequenceLoader() {
  const desktop = useMedia(DESKTOP_MOTION)
  const saveData = useSyncExternalStore(
    subscribeNever,
    () => hasSaveData(navigator) && navigator.connection.saveData,
    () => false,
  )
  if (!desktop || saveData) return null
  return (
    <SalaoSequence
      wrapperId="home-salao-reservar"
      staticId="home-salao"
      reservarId="home-reservar"
      ringId="home-reservar-ring"
    />
  )
}
