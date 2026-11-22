import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SwarmCursorProps {
  /** Number of particles in the swarm. */
  count?: number
  /** How hard the particles are pulled toward the pointer. */
  pull?: number
  /** Content under the swarm. */
  children?: ReactNode
  className?: string
}

/**
 * A swarm of tiny particles that chases the pointer like a cloud of
 * fireflies: each one is pulled toward the cursor, wobbles at its own pace
 * and is slowed by drag, so the swarm swirls and lags behind. Drawn on a
 * canvas in the theme's primary colour. Decoration only: hidden from screen
 * readers, absent on touch and with reduced motion.
 */
export function SwarmCursor({
  count = 60,
  pull = 1,
  children,
  className = '',
}: SwarmCursorProps) {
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
    const ps = Array.from({ length: count }, (_, i) => ({ x: el.clientWidth / 2, y: el.clientHeight / 2, vx: 0, vy: 0, phase: i * 2.399 }))
    let frame = 0
    let idle = 0
    const tick = (now: number) => {
      const t = live.current.target
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.fillStyle = getComputedStyle(el).color
      let energy = 0
      for (const p of ps) {
        if (t) {
          p.vx += (t.x - p.x) * 0.004 * pull + Math.cos(now / 300 + p.phase) * 0.35
          p.vy += (t.y - p.y) * 0.004 * pull + Math.sin(now / 340 + p.phase) * 0.35
        }
        p.vx *= 0.92
        p.vy *= 0.92
        p.x += p.vx
        p.y += p.vy
        energy += Math.abs(p.vx) + Math.abs(p.vy)
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(now / 200 + p.phase) ** 2
        ctx.fillRect(p.x, p.y, 2, 2)
      }
      ctx.globalAlpha = 1
      idle = t || energy > 1 ? 0 : idle + 1
      frame = idle < 30 ? requestAnimationFrame(tick) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [count, pull, reduce])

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
      <div className="relative grid size-full place-items-center">{children ?? <p className="text-center text-2xl font-semibold tracking-tight text-fg select-none">Chame o enxame</p>}</div>
    </div>
  )
}
