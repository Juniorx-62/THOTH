import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FlickeringGridProps {
  /** Side of each square, in px. */
  square?: number
  /** Space between squares, in px. */
  gap?: number
  /** How often squares change, from 0 (rarely) to 1 (all the time). */
  chance?: number
  /** Stops the flicker and keeps the current frame. */
  paused?: boolean
  /** Content over the grid. */
  children?: ReactNode
  className?: string
}

/** Darkest and brightest a square gets (opacity). */
const MAX_ALPHA = 0.3

/**
 * A canvas of small squares that change opacity at random: a live texture for
 * the background of sign-in screens. The squares take the current text colour
 * (text-primary), so they follow the theme. The loop stops when paused, off
 * screen, in hidden tabs and with reduced motion (one still frame).
 */
export function FlickeringGrid({
  square = 4,
  gap = 6,
  chance = 0.3,
  paused = false,
  children = 'Entre na Northwind',
  className = '',
}: FlickeringGridProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const settings = useRef({ chance, still: paused || reduce })
  settings.current = { chance, still: paused || reduce }
  const wake = useRef<() => void>(() => {})

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    let w = 0
    let h = 0
    let cols = 0
    let alpha = new Float32Array(0)
    let frame = 0
    let last = 0
    let visible = true

    const build = () => {
      w = el.clientWidth
      h = el.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cols = Math.ceil(w / (square + gap))
      const rows = Math.ceil(h / (square + gap))
      // Random only here, after mounting: the server and the first render never see it.
      alpha = Float32Array.from({ length: cols * rows }, () => Math.random() * MAX_ALPHA)
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      // Read on every frame: a theme change repaints the squares in the new colour.
      ctx.fillStyle = getComputedStyle(el).color
      for (let i = 0; i < alpha.length; i++) {
        ctx.globalAlpha = alpha[i]
        ctx.fillRect((i % cols) * (square + gap), Math.floor(i / cols) * (square + gap), square, square)
      }
      ctx.globalAlpha = 1
    }
    const tick = (now: number) => {
      frame = 0
      if (settings.current.still || !visible) return
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const odds = settings.current.chance * dt * 10
      for (let i = 0; i < alpha.length; i++) if (Math.random() < odds) alpha[i] = Math.random() * MAX_ALPHA
      draw()
      frame = requestAnimationFrame(tick)
    }
    wake.current = () => {
      if (frame || settings.current.still || !visible) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    build()
    draw()
    wake.current()
    const resize = new ResizeObserver(() => {
      build()
      draw()
    })
    resize.observe(el)
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      wake.current()
    })
    seen.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
      seen.disconnect()
      wake.current = () => {}
    }
  }, [square, gap])

  // Pausing keeps the frame on screen; playing again picks up from it.
  useEffect(() => wake.current(), [paused, reduce])

  return (
    <div className={`relative h-56 w-[min(460px,90vw)] max-w-full overflow-hidden rounded-2xl border border-border-strong bg-background ${className}`}>
      <canvas
        ref={canvas}
        aria-hidden
        className="absolute inset-0 size-full text-primary [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
      />
      <span className="absolute inset-0 grid place-items-center text-xl font-semibold tracking-tight text-fg">{children}</span>
    </div>
  )
}
