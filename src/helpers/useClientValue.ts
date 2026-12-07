import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * A value that only the browser knows (saved theme, reduced motion, current year).
 * The build and the first browser render both use `server`, so hydration matches the
 * prerendered HTML; React then switches to `get()`. `get` must return a primitive.
 */
export const useClientValue = <T>(get: () => T, server: T) => useSyncExternalStore(subscribe, get, () => server)

// Build value `true`: without scripts the hero shows its first role as plain text.
export const useReducedMotion = () =>
  useClientValue(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false, true)

export const useHydrated = () => useClientValue(() => true, false)
