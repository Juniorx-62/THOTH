import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * Media query read synchronously: `undefined` on the server and while hydrating,
 * then the real answer in the very render that follows hydration. Use it when a
 * wrong first guess would change the layout (render a neutral box while it is
 * `undefined`); `useMediaQuery` answers `false` first and corrects in an effect.
 */
export function useMediaMatch(query: string): boolean | undefined {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query)
      mql.addEventListener('change', onChange)
      return () => mql.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => undefined,
  )
}

/** SSR-safe media query hook (false on the server and first client render). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false)
  useEffect(() => {
    const mql = window.matchMedia(query)
    setMatches(mql.matches)
    const on = (e: MediaQueryListEvent) => setMatches(e.matches)
    mql.addEventListener('change', on)
    return () => mql.removeEventListener('change', on)
  }, [query])
  return matches
}
