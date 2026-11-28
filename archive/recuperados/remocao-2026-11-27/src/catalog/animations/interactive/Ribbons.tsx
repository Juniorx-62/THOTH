import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface RibbonsProps {
  /** Number of ribbons. */
  count?: number
  /** Points in each ribbon: longer ribbons trail further. */
  length?: number
  /** Thickness at the head, in px. */
  width?: number
  /** Content under the ribbons. */
  children?: ReactNode
  className?: string
}

/**
 * Soft ribbons that follow the pointer like streamers: each one is a chain
 * of points where every point eases toward the one ahead, drawn on a canvas
 * as a line that thins toward its tail, in the theme's chart colours. The
 * loop stops when the ribbons settle. Decoration only: hidden from screen
 * readers, absent on touch and with reduced motion.
 */
export function Ribbons({
  count = 3,
  length = 26,
  width = 10,
  children,
  className = '',
}: RibbonsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ target: null as null | { x: number; y: number }, wake: () => {} })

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
    const ribbons = Array.from({ length: count }, () => Array.from({ length }, () => ({ x: -100, y: -100 })))
    let frame = 0
    const tick = () => {
      const t = live.current.target
      let moving = false
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.lineCap = 'round'
      const css = getComputedStyle(el)
      const colors = [1, 2, 3, 4, 5].map((i) => css.getPropertyValue(`--color-chart-${i}`).trim() || css.color)
      ribbons.forEach((pts, r) => {
        if (t) {
          pts[0].x += (t.x - pts[0].x) * (0.35 - r * 0.06)
          pts[0].y += (t.y - pts[0].y) * (0.35 - r * 0.06)
        }
        for (let i = 1; i < pts.length; i++) {
          const dx = pts[i - 1].x - pts[i].x
          const dy = pts[i - 1].y - pts[i].y
          if (Math.abs(dx) + Math.abs(dy) > 0.2) moving = true
          pts[i].x += dx * 0.45
          pts[i].y += dy * 0.45
        }
        ctx.strokeStyle = colors[r % colors.length]
        for (let i = 1; i < pts.length; i++) {
          ctx.lineWidth = Math.max(0.5, width * (1 - i / pts.length))
          ctx.beginPath()
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y)
          ctx.lineTo(pts[i].x, pts[i].y)
          ctx.stroke()
        }
      })
      frame = moving || t ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [count, length, width, reduce])

  return (
    <div
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const k = r.width / (e.currentTarget.offsetWidth || r.width)
        live.current.target = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
        live.current.wake()
      }}
      onPointerLeave={() => {
        live.current.target = null
        live.current.wake()
      }}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full text-primary" />
      <div className="relative grid size-full place-items-center">{children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Passe o mouse por aqui</p>}</div>
    </div>
  )
}
