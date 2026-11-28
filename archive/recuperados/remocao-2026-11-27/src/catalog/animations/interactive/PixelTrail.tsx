import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface PixelTrailProps {
  /** Size of each pixel, in px. */
  pixel?: number
  /** How long a pixel takes to fade, in ms. */
  fade?: number
  /** Content under the trail. */
  children?: ReactNode
  className?: string
}

/**
 * Square pixels light up under the pointer and fade away, leaving a trail
 * snapped to a grid, like an old screen. A canvas behind the content draws
 * them in the theme's primary colour; it only redraws while pixels are fading.
 * Decoration only: hidden from screen readers, absent on touch and with
 * reduced motion.
 */
export function PixelTrail({
  pixel = 16,
  fade = 600,
  children,
  className = '',
}: PixelTrailProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ cells: new Map<string, number>(), wake: () => {} })

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || reduce) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const resize = () => {
      el.width = el.clientWidth * dpr
      el.height = el.clientHeight * dpr
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    let frame = 0
    const tick = (now: number) => {
      const s = live.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.fillStyle = getComputedStyle(el).color
      for (const [key, born] of s.cells) {
        const age = (now - born) / fade
        if (age >= 1) {
          s.cells.delete(key)
          continue
        }
        const [x, y] = key.split(',').map(Number)
        ctx.globalAlpha = 1 - age
        ctx.fillRect(x * pixel, y * pixel, pixel - 1, pixel - 1)
      }
      ctx.globalAlpha = 1
      frame = s.cells.size ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [pixel, fade, reduce])

  return (
    <div
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const k = r.width / (e.currentTarget.offsetWidth || r.width)
        live.current.cells.set(`${Math.floor(((e.clientX - r.left) / k) / pixel)},${Math.floor(((e.clientY - r.top) / k) / pixel)}`, performance.now())
        live.current.wake()
      }}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full text-primary" />
      <div className="relative grid size-full place-items-center">{children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Desenhe com o mouse</p>}</div>
    </div>
  )
}
