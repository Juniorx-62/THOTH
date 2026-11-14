import { useSyncExternalStore } from 'react'

const noop = () => () => {}

/**
 * False on the server and during hydration, true afterwards.
 *
 * Use it for output that depends on the client environment — clock,
 * time zone, OS — so the first client render matches the server HTML
 * (React error #418 otherwise). Vercel renders in UTC; users don't.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  )
}
