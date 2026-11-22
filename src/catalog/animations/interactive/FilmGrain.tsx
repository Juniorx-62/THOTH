import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface FilmGrainProps {
  /** How visible the grain is, 0 to 1. */
  opacity?: number
  /** New grain frames per second. */
  fps?: number
  /** Content under the grain. */
  children?: ReactNode
  /** Holds the grain on one frame. */
  paused?: boolean
  className?: string
}

/**
 * A layer of moving film grain over any content: a small canvas filled with
 * random noise a few times per second and tiled over the area with a blend
 * mode, so it costs little. It ignores the pointer and is hidden from screen
 * readers; it rests off screen and, with reduced motion, keeps one still frame.
 */
export function FilmGrain({
  opacity = 0.12,
  fps = 18,
  children,
  paused = false,
  className = '',
}: FilmGrainProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const size = 128
    el.width = size
    el.height = size
    const img = ctx.createImageData(size, size)
    const paint = () => {
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v
        img.data[i + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
      el.parentElement?.style.setProperty('--grain', `url(${el.toDataURL()})`)
    }
    paint()
    if (paused || reduce) return
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    if (el.parentElement) io.observe(el.parentElement)
    const timer = setInterval(() => visible && !document.hidden && paint(), 1000 / Math.max(1, fps))
    return () => {
      clearInterval(timer)
      io.disconnect()
    }
  }, [fps, paused, reduce])

  return (
    <div className={`relative isolate overflow-hidden ${className}`}>
      {children}
      <canvas ref={canvas} aria-hidden className="hidden" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 mix-blend-overlay"
        style={{ backgroundImage: 'var(--grain)', backgroundSize: '128px', opacity }}
      />
    </div>
  )
}
