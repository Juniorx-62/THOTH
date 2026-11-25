import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface LetterGlitchProps {
  /** Size of each character, in px. */
  size?: number
  /** Share of characters that change on each tick, 0 to 1. */
  churn?: number
  /** Holds the glitching. */
  paused?: boolean
  className?: string
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%&*<>/\\=+-'

/**
 * A wall of letters where random characters swap and fade between the theme's
 * chart colours, like a broken terminal. Drawn on a canvas in the page's
 * monospace font; a vignette keeps the middle calm so a title can sit on it.
 * The loop rests off screen; with reduced motion it draws one still frame.
 */
export function LetterGlitch({
  size = 16,
  churn = 0.04,
  paused = false,
  className = '',
}: LetterGlitchProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ size, churn, paused })
  live.current = { size, churn, paused }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let cols = 0
    let rows = 0
    let cells: { ch: string; color: number; t: number }[] = []
    let palette: string[] = []
    let backdrop = 'transparent'
    const readPalette = () => {
      const cs = getComputedStyle(el)
      backdrop = cs.backgroundColor || 'transparent'
      palette = [1, 2, 3].map((i) => cs.getPropertyValue(`--color-chart-${i}`).trim() || cs.color)
    }
    const build = () => {
      const s = live.current.size
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / (s * 0.62))
      rows = Math.ceil(h / s)
      cells = Array.from({ length: cols * rows }, () => ({ ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)], color: Math.floor(Math.random() * 3), t: Math.random() }))
    }
    const draw = () => {
      const s = live.current.size
      ctx.clearRect(0, 0, w, h)
      ctx.font = `${s}px ui-monospace, monospace`
      ctx.textBaseline = 'top'
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i]
        ctx.globalAlpha = 0.25 + 0.6 * c.t
        ctx.fillStyle = palette[c.color]
        ctx.fillText(c.ch, (i % cols) * s * 0.62, Math.floor(i / cols) * s)
      }
      ctx.globalAlpha = 1
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6)
      g.addColorStop(0, backdrop)
      g.addColorStop(0.55, 'transparent')
      ctx.fillStyle = g
      ctx.globalAlpha = 0.85
      ctx.fillRect(0, 0, w, h)
      ctx.globalAlpha = 1
    }
    readPalette()
    build()
    let frame = 0
    let visible = true
    let last = 0
    const tick = (now: number) => {
      if (now - last > 70) {
        last = now
        const n = Math.max(1, Math.floor(cells.length * live.current.churn))
        for (let k = 0; k < n; k++) {
          const c = cells[Math.floor(Math.random() * cells.length)]
          c.ch = GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
          c.color = Math.floor(Math.random() * 3)
          c.t = Math.random()
        }
        draw()
      }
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
  }, [size, paused, reduce])

  return <canvas ref={canvas} aria-hidden className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`} />
}
