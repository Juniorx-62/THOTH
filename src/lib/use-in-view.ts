import { useEffect, useRef, useState } from 'react'

interface InViewOptions {
  /** Share of the element that must be visible (0–1). */
  threshold?: number
  rootMargin?: string
}

/**
 * Tracks whether an element is on screen. Starts false (also on the server)
 * and follows the element in and out of the viewport.
 */
export function useInView<T extends Element>({ threshold = 0.4, rootMargin }: InViewOptions = {}) {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold, rootMargin })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold, rootMargin])
  return [ref, inView] as const
}
