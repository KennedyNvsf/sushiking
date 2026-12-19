'use client'

import { useSyncExternalStore } from 'react'

/**
 * A dark band under the header (besides the hero): a page section tells the shell when its dark
 * palette is behind the header, and the solid header takes the dark colours with it (the Cardápio's
 * "Para terminar" categories, motion-spec §4d: "index, rail and nav change colour in step").
 */
const CHANGE = 'site:dark-band'

export function setDarkBand(on: boolean) {
  const root = document.documentElement
  if (on === root.hasAttribute('data-dark-band')) return
  root.toggleAttribute('data-dark-band', on)
  window.dispatchEvent(new Event(CHANGE))
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGE, onChange)
  return () => {
    window.removeEventListener(CHANGE, onChange)
  }
}

export function useDarkBand(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.hasAttribute('data-dark-band'),
    () => false,
  )
}
