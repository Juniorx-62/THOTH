import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SquaresProps {
  /** Side of each square, in px. */
  size?: number
  /** Drift speed, in px per frame. */
  speed?: number
  /** Direction of the drift. */
  direction?: 'diagonal' | 'right' | 'down'
  /** Holds the drift. */
  paused?: boolean
  className?: string
}

/**
 * A field of outlined squares that drifts across the area, with the square
 * under the pointer filled in the accent colour. Drawn on a canvas with the
 * theme's border and accent colours, read on every frame so a theme change
 * shows at once. The loop rests off screen; with reduced motion the grid
 * stands still (the hover fill still works).
 */
export function Squares({
  size = 40,
  speed = 0.5,
  direction = 'diagonal',
  paused = false,
  className = '',
}: SquaresProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ paused, speed, direction, size, hover: null as null | { x: number; y: number }, redraw: () => {} })
  live.current = { ...live.current, paused, speed, direction, size }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let ox = 0
    let oy = 0
    const resize = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const draw = () => {
      const { size: s, hover } = live.current
      const cs = getComputedStyle(el)
      ctx.clearRect(0, 0, w, h)
      ctx.lineWidth = 1
      ctx.strokeStyle = cs.borderTopColor
      const startX = -(((ox % s) + s) % s)
      const startY = -(((oy % s) + s) % s)
      for (let x = startX; x < w; x += s)
        for (let y = startY; y < h; y += s) ctx.strokeRect(x + 0.5, y + 0.5, s, s)
      if (hover) {
        const gx = Math.floor((hover.x - startX) / s) * s + startX
        const gy = Math.floor((hover.y - startY) / s) * s + startY
        ctx.globalAlpha = 0.35
        ctx.fillStyle = cs.color
        ctx.fillRect(gx, gy, s, s)
        ctx.globalAlpha = 1
      }
    }
    live.current.redraw = draw
    let frame = 0
    let visible = true
    const tick = () => {
      const { paused: p, speed: v, direction: d } = live.current
      if (!p && !reduce) {
        if (d !== 'down') ox -= v
        if (d !== 'right') oy -= v
      }
      draw()
      frame = !p && !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame && !live.current.paused && !reduce) frame = requestAnimationFrame(tick)
    }
    draw()
    wake()
    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const mo = new MutationObserver(draw)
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
  }, [paused, reduce])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        live.current.hover = { x: e.clientX - r.left, y: e.clientY - r.top }
        live.current.redraw()
      }}
      onPointerLeave={() => {
        live.current.hover = null
        live.current.redraw()
      }}
      className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
    />
  )
}
