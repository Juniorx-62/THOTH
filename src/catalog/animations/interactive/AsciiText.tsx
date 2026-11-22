import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface AsciiTextProps {
  text?: string
  /** Height of each character cell, in px: smaller gives finer detail. */
  cell?: number
  /** Strength of the waving, 0 keeps it flat. */
  wave?: number
  /** Holds the waving. */
  paused?: boolean
  className?: string
}

const RAMP = ' .:-=+*#%@'

/**
 * A word drawn with characters, like ASCII art: the letters are rendered off
 * screen, sampled per cell, and each cell becomes a character whose density
 * follows the brightness. A slow wave bends the sampling, and the cells under
 * the pointer scramble. Colours come from the element's CSS (text and
 * primary). The loop rests off screen; with reduced motion it is drawn still.
 * Screen readers get the word.
 */
export function AsciiText({
  text = 'THOTH',
  cell = 10,
  wave = 1,
  paused = false,
  className = '',
}: AsciiTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ wave, paused, reduce, pointer: null as null | { x: number; y: number } })
  live.current = { ...live.current, wave, paused, reduce }

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    const off = document.createElement('canvas')
    const o = off.getContext('2d', { willReadFrequently: true })!
    let data = new Uint8ClampedArray(0)
    let w = 0
    let h = 0
    let frame = 0
    let visible = true
    let fg = ''
    let accent = ''
    const cw = cell * 0.62

    const layout = () => {
      const cs = getComputedStyle(el)
      fg = cs.color
      accent = getComputedStyle(el.parentElement!).getPropertyValue('--color-primary-emphasis').trim() || fg
      w = Math.max(200, Math.min(el.parentElement!.clientWidth || 560, 640))
      h = Math.round(w * 0.36)
      off.width = w
      off.height = h
      o.clearRect(0, 0, w, h)
      o.fillStyle = '#fff'
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.font = `700 ${Math.round(h * 0.7)}px ${cs.fontFamily}`
      o.fillText(text, w / 2, h / 2, w * 0.92)
      data = o.getImageData(0, 0, w, h).data
      el.width = w * dpr
      el.height = h * dpr
      el.style.width = `${w}px`
      el.style.height = `${h}px`
    }
    const draw = (t: number) => {
      // Read the colours each frame, so a theme change shows at once.
      fg = getComputedStyle(el).color
      accent = getComputedStyle(el.parentElement!).getPropertyValue('--color-primary-emphasis').trim() || fg
      const s = live.current
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      ctx.font = `${cell}px ui-monospace, monospace`
      ctx.textBaseline = 'top'
      const amp = s.reduce ? 0 : s.wave * cell * 0.8
      for (let y = 0; y < h; y += cell)
        for (let x = 0; x < w; x += cw) {
          const sx = Math.round(x + Math.sin(y / 18 + t * 1.6) * amp)
          const sy = Math.round(y + Math.cos(x / 24 + t * 1.2) * amp * 0.5)
          if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue
          const v = data[(sy * w + sx) * 4 + 3] / 255
          if (v < 0.05) continue
          let ch = RAMP[Math.min(RAMP.length - 1, Math.round(v * (RAMP.length - 1)))]
          let near = false
          if (s.pointer && Math.hypot(x - s.pointer.x, y - s.pointer.y) < 50) {
            near = true
            ch = RAMP[1 + Math.floor(Math.random() * (RAMP.length - 1))]
          }
          ctx.fillStyle = near ? accent : fg
          ctx.fillText(ch, x, y)
        }
    }
    const tick = (now: number) => {
      draw(now / 1000)
      const s = live.current
      frame = !s.paused && !s.reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    layout()
    draw(0)
    wake()
    document.fonts?.ready.then(() => (layout(), wake())).catch(() => {})
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [text, cell, paused, reduce])

  return (
    <div className={`grid w-[min(640px,100%)] max-w-full place-items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <canvas
        ref={canvas}
        aria-hidden
        className="max-w-full touch-pan-y text-fg"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const k = r.width / (e.currentTarget.offsetWidth || r.width)
          live.current.pointer = { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
        }}
        onPointerLeave={() => (live.current.pointer = null)}
      />
    </div>
  )
}
