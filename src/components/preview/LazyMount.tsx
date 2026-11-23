import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react'

interface LazyMountProps extends HTMLAttributes<HTMLDivElement> {
  /** Render the children right away: the first cards of a list, so the first paint is complete. */
  eager?: boolean
  /** How close to the viewport the box must come before the children render. */
  rootMargin?: string
  /**
   * Render nothing again once the box is this far from the viewport. For live
   * demos that keep running on their own (loops, canvases): only the ones near
   * the screen cost CPU. Leave it out to keep the children once rendered.
   */
  releaseMargin?: string
  inert?: boolean
  /** Shown while the children are not rendered (a still picture of them), so the box is never empty. */
  fallback?: ReactNode
  children: ReactNode
}

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void }

/**
 * Renders its children once the box comes near the viewport, and keeps them
 * (or releases them far away, with releaseMargin).
 *
 * A grid of live previews used to render, lay out and measure every piece at
 * once (80 of them in Componentes): with this, a page pays for the cards you
 * can reach. The box keeps its size meanwhile (give it one with classes), so
 * nothing moves when the children arrive. The render waits for an idle moment
 * (at most 300 ms), so a fast scroll does not mount a dozen demos in one frame.
 */
export function LazyMount({ eager = false, rootMargin = '900px 0px', releaseMargin, fallback = null, children, ...rest }: LazyMountProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(eager)
  // A card that moves to the top of the list renders at once and stays rendered.
  if (eager && !near) setNear(true)

  useEffect(() => {
    if (near && (!releaseMargin || eager)) return
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true)
      return
    }
    const w = window as IdleWindow
    let idle: number | undefined
    let timer: ReturnType<typeof setTimeout> | undefined
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting)
        if (!near && hit) {
          if (w.requestIdleCallback) idle = w.requestIdleCallback(() => setNear(true), { timeout: 80 })
          else timer = setTimeout(() => setNear(true), 0)
        } else if (near && !hit) setNear(false)
      },
      { rootMargin: near ? releaseMargin : rootMargin },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      if (idle !== undefined) w.cancelIdleCallback?.(idle)
      clearTimeout(timer)
    }
  }, [near, eager, rootMargin, releaseMargin])

  return (
    <div ref={ref} {...rest}>
      {near ? children : fallback}
    </div>
  )
}
