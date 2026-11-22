import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface AntigravityProps {
  /** Number of particles. */
  count?: number
  /** Radius of the ring they form around the pointer, in px. */
  ring?: number
  /** Holds the floating. */
  paused?: boolean
  className?: string
}

interface Dot {
  hx: number
  hy: number
  x: number
  y: number
  vx: number
  vy: number
  angle: number
  phase: number
  slot: number
}

/**
 * Particles that float as if weightless and, when the pointer comes near,
 * gather into a ring around it, then drift apart again. Each dot is a short
 * dash pointing along its motion, drawn on a canvas in the theme's accent
 * colour. The loop rests off screen; with reduced motion the dots stay put.
 */
export function Antigravity({
  count = 140,
  ring = 70,
  paused = false,
  className = '',
}: AntigravityProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<null | { x: number; y: number }>(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let dots: Dot[] = []
    let draw = () => {}
    const build = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: count }, (_, i) => {
        const hx = Math.random() * w
        const hy = Math.random() * h
        return { hx, hy, x: hx, y: hy, vx: 0, vy: 0, angle: 0, phase: Math.random() * 6.28, slot: (i / count) * 6.28 }
      })
      draw()
    }
    draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.strokeStyle = getComputedStyle(el).color
      ctx.lineCap = 'round'
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.85
      for (const d of dots) {
        ctx.beginPath()
        ctx.moveTo(d.x, d.y)
        ctx.lineTo(d.x + Math.cos(d.angle) * 6, d.y + Math.sin(d.angle) * 6)
        ctx.stroke()
      }
    }
    build()
    const ro = new ResizeObserver(build)
    ro.observe(el)
    let frame = 0
    let visible = true
    let t = 0
    const step = () => {
      t += 0.016
      const p = pointer.current
      for (const d of dots) {
        let tx = d.hx + Math.cos(t * 0.6 + d.phase) * 14
        let ty = d.hy + Math.sin(t * 0.5 + d.phase) * 14
        let k = 0.012
        if (p && Math.hypot(d.hx - p.x, d.hy - p.y) < ring * 3.2) {
          tx = p.x + Math.cos(d.slot + t * 0.4) * ring
          ty = p.y + Math.sin(d.slot + t * 0.4) * ring
          k = 0.05
        }
        d.vx = (d.vx + (tx - d.x) * k) * 0.9
        d.vy = (d.vy + (ty - d.y) * k) * 0.9
        d.x += d.vx
        d.y += d.vy
        if (Math.abs(d.vx) + Math.abs(d.vy) > 0.05) d.angle = Math.atan2(d.vy, d.vx)
      }
      draw()
      frame = !paused && !reduce && visible && !document.hidden ? requestAnimationFrame(step) : 0
    }
    const wake = () => {
      if (!frame && !paused && !reduce) frame = requestAnimationFrame(step)
    }
    wake()
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [count, ring, paused, reduce])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const k = r.width / (e.currentTarget.offsetWidth || r.width)
        pointer.current = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
      }}
      onPointerLeave={() => (pointer.current = null)}
      className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
    />
  )
}
