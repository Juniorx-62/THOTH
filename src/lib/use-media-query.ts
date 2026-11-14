import { useEffect, useState } from 'react'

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
