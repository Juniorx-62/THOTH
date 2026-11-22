import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ParticlesProps {
  /** Number of particles. */
  count?: number
  /** Distance under which two particles are joined by a line, in px. */
  link?: number
  /** What the pointer does to the particles. */
  interaction?: 'repel' | 'attract' | 'none'
  /** Holds the drifting. */
  paused?: boolean
  className?: string
}

interface Dot {
  x: number
  y: number
  vx: number
  vy: number
  r: number
}

/**
 * Dots that drift in every direction and draw a faint line between any two
 * that come close, like a constellation; the pointer pushes them away or pulls
 * them in. Drawn on a canvas with the theme's accent colour. The loop rests
 * off screen; with reduced motion the dots stand still.
 */
export function Particles({
  count = 70,
  link = 90,
  interaction = 'repel',
  paused = false,
  className = '',
}: ParticlesProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ link, interaction, paused, pointer: null as null | { x: number; y: number } })
  live.current = { ...live.current, link, interaction, paused }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let dots: Dot[] = []
    let color = '#888'
    const build = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      dots = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5, r: 1 + Math.random() * 1.6 }))
    }
    const draw = () => {
      const { link: reach } = live.current
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = color
      ctx.strokeStyle = color
      for (let i = 0; i < dots.length; i++) {
        const a = dots[i]
        ctx.globalAlpha = 0.9
        ctx.beginPath()
        ctx.arc(a.x, a.y, a.r, 0, 6.2832)
        ctx.fill()
        for (let j = i + 1; j < dots.length; j++) {
          const b = dots[j]
          const d = Math.hypot(a.x - b.x, a.y - b.y)
          if (d < reach) {
            ctx.globalAlpha = (1 - d / reach) * 0.5
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
      }
      ctx.globalAlpha = 1
    }
    const step = () => {
      const { pointer, interaction: mode } = live.current
      for (const d of dots) {
        if (pointer && mode !== 'none') {
          const dx = d.x - pointer.x
          const dy = d.y - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < 120 && dist > 1) {
            const f = ((120 - dist) / 120) * 0.06 * (mode === 'repel' ? 1 : -1)
            d.vx += (dx / dist) * f
            d.vy += (dy / dist) * f
          }
        }
        d.vx *= 0.995
        d.vy *= 0.995
        d.x += d.vx
        d.y += d.vy
        if (d.x < 0 || d.x > w) d.vx *= -1
        if (d.y < 0 || d.y > h) d.vy *= -1
      }
    }
    const readColor = () => {
      color = getComputedStyle(el).color
    }
    readColor()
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
      readColor()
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
