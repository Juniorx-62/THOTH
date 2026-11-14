import { useEffect, useState, type RefObject } from 'react'

/**
 * Width of an element in CSS pixels, kept current with a ResizeObserver.
 * Returns 0 on the server and until the first measurement, so callers must
 * treat 0 as "unknown" — pair it with CSS container queries for layout and
 * use this only for logic that CSS cannot express.
 */
export function useElementWidth(ref: RefObject<HTMLElement | null>): number {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    setWidth(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return width
}
