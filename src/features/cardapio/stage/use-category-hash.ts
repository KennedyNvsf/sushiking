'use client'

import { useSyncExternalStore } from 'react'

/**
 * The open category lives in the URL hash (/cardapio#sushi-sashimi): shareable, and back/forward
 * step through the categories the visitor opened. Changing it uses pushState, so the browser never
 * scrolls to an anchor. The server snapshot is empty: the prerendered page shows the first category
 * and the browser switches to the hash's one after hydration.
 */
/** Fired when a click opens a category (pushState fires no event of its own). */
export const CATEGORY_OPENED = 'cardapio:category'
const CHANGE = CATEGORY_OPENED

function subscribe(onChange: () => void) {
  window.addEventListener('popstate', onChange)
  window.addEventListener('hashchange', onChange)
  window.addEventListener(CHANGE, onChange)
  return () => {
    window.removeEventListener('popstate', onChange)
    window.removeEventListener('hashchange', onChange)
    window.removeEventListener(CHANGE, onChange)
  }
}

const readHash = () => decodeURIComponent(window.location.hash.slice(1))

export function useCategoryHash(): string {
  return useSyncExternalStore(subscribe, readHash, () => '')
}

export function openCategory(slug: string) {
  if (readHash() === slug) return
  window.history.pushState(window.history.state, '', `#${encodeURIComponent(slug)}`)
  window.dispatchEvent(new Event(CHANGE))
}

/** Index of the hash's category, or 0 (the first one) when the hash names none. */
export function categoryIndex(slugs: readonly string[], hash: string): number {
  const index = slugs.indexOf(hash)
  return index === -1 ? 0 : index
}
