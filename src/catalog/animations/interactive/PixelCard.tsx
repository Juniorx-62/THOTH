import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface PixelCardProps {
  /** Side of each pixel plus its gap, in px. */
  gap?: number
  /** How fast the pixels grow and shrink. */
  speed?: number
  /** What the card says. */
  children?: ReactNode
  className?: string
}

interface Px {
  x: number
  y: number
  delay: number
  size: number
  max: number
}

/**
 * A card that fills with sparkling pixels, spreading from the centre, when the
 * pointer or keyboard focus arrives, and empties when it leaves. The pixels
 * are drawn on a canvas behind the text in the theme's accent colour, so the
 * card stays an ordinary focusable block of content. With reduced motion the
 * pixels appear at full size and stay still.
 */
export function PixelCard({
  gap = 8,
  speed = 1,
  children = (
    <>
      <p className="text-md font-semibold text-fg">Pixel por pixel</p>
      <p className="mt-1 text-sm text-fg-muted">Passe o mouse ou foque o cartão.</p>
    </>
  ),
  className = '',
}: PixelCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ on: false, wake: () => {}, speed, gap })
  live.current = { ...live.current, speed, gap }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    let px: Px[] = []
    let frame = 0
    let t = 0
    const build = () => {
      w = el.clientWidth
      h = el.clientHeight
      el.width = w * dpr
      el.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const g = live.current.gap
      px = []
      for (let x = 0; x < w; x += g)
        for (let y = 0; y < h; y += g) px.push({ x, y, delay: Math.hypot(x - w / 2, y - h / 2) * 0.9 + Math.random() * 120, size: 0, max: (g - 2) * (0.4 + Math.random() * 0.6) })
    }
    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = getComputedStyle(el).color
      for (const p of px) {
        if (p.size <= 0.1) continue
        ctx.globalAlpha = 0.25 + 0.5 * (p.size / p.max)
        const o = (live.current.gap - p.size) / 2
        ctx.fillRect(p.x + o, p.y + o, p.size, p.size)
      }
      ctx.globalAlpha = 1
    }
    const tick = (now: number) => {
      const dt = Math.min(48, now - (t || now))
      t = now
      let busy = false
      for (const p of px) {
        const target = live.current.on ? p.max : 0
        const delayed = live.current.on && p.delay > 0
        if (delayed) {
          p.delay -= dt * live.current.speed
          busy = true
          continue
        }
        if (!live.current.on) p.delay = Math.hypot(p.x - w / 2, p.y - h / 2) * 0.9
        const d = (target - p.size) * Math.min(1, 0.012 * dt * live.current.speed)
        if (Math.abs(target - p.size) > 0.05) {
          p.size += d
          busy = true
        } else p.size = target
      }
      draw()
      frame = busy && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) t = 0
    }
    live.current.wake = () => {
      if (reduce) {
        for (const p of px) p.size = live.current.on ? p.max : 0
        draw()
      } else if (!frame) frame = requestAnimationFrame(tick)
    }
    build()
    const ro = new ResizeObserver(() => {
      build()
      live.current.wake()
    })
    ro.observe(el)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
    }
  }, [gap, reduce])

  const set = (on: boolean) => {
    live.current.on = on
    live.current.wake()
  }
  return (
    <div
      ref={box}
      tabIndex={0}
      onPointerEnter={() => set(true)}
      onPointerLeave={() => set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      className={`relative isolate grid min-h-44 w-[min(320px,100%)] max-w-full place-items-center overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-6 text-center outline-offset-4 ${className}`}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 -z-10 size-full text-primary" />
      <div className="flex size-full flex-col items-center justify-center">{children}</div>
    </div>
  )
}
