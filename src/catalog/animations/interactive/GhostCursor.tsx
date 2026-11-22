import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface GhostCursorProps {
  /** How long the ghostly trail lingers, 0 to 1. */
  linger?: number
  /** Size of the glow, in px. */
  size?: number
  /** Content under the trail. */
  children?: ReactNode
  className?: string
}

/**
 * A soft, ghostly glow that trails the pointer and fades slowly, like breath
 * on glass: each frame paints a blurred dot at the cursor on a canvas and
 * dims the previous frame a little. The loop stops once the trail is gone.
 * Decoration only: hidden from screen readers, absent on touch and with
 * reduced motion.
 */
export function GhostCursor({
  linger = 0.9,
  size = 60,
  children,
  className = '',
}: GhostCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ target: null as null | { x: number; y: number }, wake: () => {} })

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || reduce) return
    const resize = () => {
      el.width = el.clientWidth
      el.height = el.clientHeight
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(el)
    let frame = 0
    let empty = 0
    let last: null | { x: number; y: number } = null
    const tick = () => {
      // Fade what is there, then paint the new glow along the path.
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = `rgba(0, 0, 0, ${(1 - linger) * 0.6 + 0.02})`
      ctx.fillRect(0, 0, el.width, el.height)
      ctx.globalCompositeOperation = 'source-over'
      const t = live.current.target
      if (t) {
        const from = last ?? t
        const steps = Math.max(1, Math.ceil(Math.hypot(t.x - from.x, t.y - from.y) / 6))
        const color = getComputedStyle(el).color
        for (let i = 1; i <= steps; i++) {
          const x = from.x + ((t.x - from.x) * i) / steps
          const y = from.y + ((t.y - from.y) * i) / steps
          const g = ctx.createRadialGradient(x, y, 0, x, y, size / 2)
          g.addColorStop(0, color)
          g.addColorStop(1, 'transparent')
          ctx.globalAlpha = 0.18
          ctx.fillStyle = g
          ctx.fillRect(x - size / 2, y - size / 2, size, size)
        }
        ctx.globalAlpha = 1
        last = t
        empty = 0
      } else {
        last = null
        empty++
      }
      frame = empty < 90 ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [linger, size, reduce])

  return (
    <div
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const k = r.width / (e.currentTarget.offsetWidth || r.width)
        live.current.target = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
        live.current.wake()
      }}
      onPointerLeave={() => (live.current.target = null)}
      className={`relative grid h-64 w-[min(560px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl border border-border bg-surface ${className}`}
    >
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 size-full text-primary-emphasis" />
      <div className="relative grid size-full place-items-center">{children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Um rastro de névoa</p>}</div>
    </div>
  )
}
