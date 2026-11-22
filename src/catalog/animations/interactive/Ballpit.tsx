import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface BallpitProps {
  /** Number of balls. */
  count?: number
  /** Gravity, in px per frame squared. */
  gravity?: number
  /** How bouncy the balls are, 0 to 1. */
  bounce?: number
  /** Holds the simulation. */
  paused?: boolean
  className?: string
}

interface Ball {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  c: number
}

/**
 * A pit of coloured balls that fall, bounce off the walls and off each other
 * and pile up, with the pointer pushing them around like a hand in the water.
 * The physics is a small circle solver written here (gravity, wall bounce and
 * pairwise impulses), with the theme's chart colours; no physics library.
 * The loop rests off screen; with reduced motion the balls are drawn already
 * settled.
 */
export function Ballpit({
  count = 40,
  gravity = 0.35,
  bounce = 0.6,
  paused = false,
  className = '',
}: BallpitProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ gravity, bounce, paused, pointer: null as null | { x: number; y: number } })
  live.current = { ...live.current, gravity, bounce, paused }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let balls: Ball[] = []
    let palette: string[] = []
    const readPalette = () => {
      const cs = getComputedStyle(el)
      palette = [1, 2, 3, 4, 5].map((i) => cs.getPropertyValue(`--color-chart-${i}`).trim() || cs.color)
    }
    const step = () => {
      const { gravity: g, bounce: e, pointer } = live.current
      for (const b of balls) {
        b.vy += g
        if (pointer) {
          const dx = b.x - pointer.x
          const dy = b.y - pointer.y
          const d = Math.hypot(dx, dy)
          if (d < b.r + 40 && d > 0.1) {
            b.vx += (dx / d) * 1.2
            b.vy += (dy / d) * 1.2
          }
        }
        b.vx *= 0.995
        b.x += b.vx
        b.y += b.vy
        if (b.x < b.r) ((b.x = b.r), (b.vx = Math.abs(b.vx) * e))
        if (b.x > w - b.r) ((b.x = w - b.r), (b.vx = -Math.abs(b.vx) * e))
        if (b.y > h - b.r) ((b.y = h - b.r), (b.vy = -Math.abs(b.vy) * e), (b.vx *= 0.98))
        if (b.y < b.r) ((b.y = b.r), (b.vy = Math.abs(b.vy) * e))
      }
      for (let i = 0; i < balls.length; i++)
        for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i]
          const b = balls[j]
          const dx = b.x - a.x
          const dy = b.y - a.y
          const d = Math.hypot(dx, dy) || 0.01
          const min = a.r + b.r
          if (d < min) {
            const nx = dx / d
            const ny = dy / d
            const push = (min - d) / 2
            a.x -= nx * push
            a.y -= ny * push
            b.x += nx * push
            b.y += ny * push
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
            if (rel < 0) {
              const imp = (-(1 + e) * rel) / 2
              a.vx -= imp * nx
              a.vy -= imp * ny
              b.vx += imp * nx
              b.vy += imp * ny
            }
          }
        }
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      for (const b of balls) {
        ctx.fillStyle = palette[b.c % palette.length]
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, 6.2832)
        ctx.fill()
        ctx.fillStyle = 'rgb(255 255 255 / 0.25)'
        ctx.beginPath()
        ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.35, 0, 6.2832)
        ctx.fill()
      }
    }
    const build = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      balls = Array.from({ length: count }, (_, i) => ({ x: Math.random() * w, y: -Math.random() * h, vx: (Math.random() - 0.5) * 2, vy: 0, r: 12 + Math.random() * 12, c: i }))
      if (reduce) for (let k = 0; k < 400; k++) step()
    }
    readPalette()
    build()
    let frame = 0
    let visible = true
    const tick = () => {
      step()
      draw()
      frame = !live.current.paused && !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame && !live.current.paused && !reduce) frame = requestAnimationFrame(tick)
    }
    draw()
    wake()
    const ro = new ResizeObserver(() => {
      build()
      draw()
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const mo = new MutationObserver(() => {
      readPalette()
      draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    const scope = el.closest('[data-theme]')
    if (scope && scope !== document.documentElement) mo.observe(scope, { attributes: true, attributeFilter: ['data-theme'] })
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [count, paused, reduce])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const k = r.width / (e.currentTarget.offsetWidth || r.width)
        live.current.pointer = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
      }}
      onPointerLeave={() => (live.current.pointer = null)}
      className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
    />
  )
}
