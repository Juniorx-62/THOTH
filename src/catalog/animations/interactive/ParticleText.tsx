import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface ParticleTextProps {
  text?: string
  /** Space between sampled points, in px: lower makes more particles. */
  density?: number
  /** How far the pointer pushes particles away, in px. */
  repel?: number
  /** Holds the particles. */
  paused?: boolean
  className?: string
}

/**
 * Text made of particles: the letters are drawn off screen, sampled every
 * few pixels, and each sample becomes a dot that flies in from a scattered
 * spot, springs into place and flees the pointer. A click blows them away and
 * they come back. Colours come from the element's CSS (text and primary). The
 * loop sleeps once everything rests, off screen and in a hidden tab; with
 * reduced motion the dots are drawn in place. Screen readers get the text.
 */
export function ParticleText({
  text = 'THOTH',
  density = 4,
  repel = 70,
  paused = false,
  className = '',
}: ParticleTextProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ repel, paused, reduce, pointer: null as null | { x: number; y: number }, wake: () => {}, burst: (_x: number, _y: number) => {} })
  live.current.repel = repel
  live.current.paused = paused
  live.current.reduce = reduce

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    type P = { x: number; y: number; vx: number; vy: number; tx: number; ty: number }
    let parts: P[] = []
    let w = 0
    let h = 0
    let frame = 0
    let visible = true
    let color = ''
    let accent = ''

    const layout = () => {
      const cs = getComputedStyle(el)
      color = cs.color
      accent = getComputedStyle(el.parentElement!).getPropertyValue('--color-primary-emphasis').trim() || color
      const size = parseFloat(cs.fontSize)
      const font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`
      ctx.font = font
      w = Math.ceil(Math.min(ctx.measureText(text).width + 32, el.parentElement!.clientWidth || 600))
      h = Math.ceil(size * 1.4)
      el.width = w * dpr
      el.height = h * dpr
      el.style.width = `${w}px`
      el.style.height = `${h}px`
      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const o = off.getContext('2d')!
      o.font = font
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.fillText(text, w / 2, h / 2, w - 16)
      const data = o.getImageData(0, 0, w, h).data
      const next: P[] = []
      let seed = 1
      const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
      for (let y = 0; y < h; y += density)
        for (let x = 0; x < w; x += density)
          if (data[(y * w + x) * 4 + 3] > 128) {
            const start = live.current.reduce ? { x, y } : { x: rand() * w, y: rand() * h }
            next.push({ ...start, vx: 0, vy: 0, tx: x, ty: y })
          }
      parts = next
    }
    const step = () => {
      // Read the colours each frame, so a theme change shows at once.
      color = getComputedStyle(el).color
      accent = getComputedStyle(el.parentElement!).getPropertyValue('--color-primary-emphasis').trim() || color
      const s = live.current
      let moving = false
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        if (!s.reduce) {
          let ax = (p.tx - p.x) * 0.06
          let ay = (p.ty - p.y) * 0.06
          if (s.pointer) {
            const dx = p.x - s.pointer.x
            const dy = p.y - s.pointer.y
            const d = Math.hypot(dx, dy)
            if (d < s.repel && d > 0.01) {
              const f = (1 - d / s.repel) * 6
              ax += (dx / d) * f
              ay += (dy / d) * f
            }
          }
          p.vx = (p.vx + ax) * 0.82
          p.vy = (p.vy + ay) * 0.82
          p.x += p.vx
          p.y += p.vy
        }
        const off = Math.abs(p.tx - p.x) + Math.abs(p.ty - p.y)
        if (off > 0.3 || Math.abs(p.vx) + Math.abs(p.vy) > 0.05) moving = true
        ctx.fillStyle = off > 3 ? accent : color
        ctx.fillRect(p.x, p.y, density * 0.55, density * 0.55)
      }
      return moving || !!s.pointer
    }
    const tick = () => {
      const keep = step()
      frame = keep && !live.current.paused && visible && !document.hidden ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }
    live.current.wake = wake
    live.current.burst = (x, y) => {
      for (const p of parts) {
        const dx = p.x - x
        const dy = p.y - y
        const d = Math.hypot(dx, dy) || 1
        p.vx += (dx / d) * 18
        p.vy += (dy / d) * 18
      }
      wake()
    }
    layout()
    step()
    wake()
    document.fonts?.ready.then(() => (layout(), wake())).catch(() => {})
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) wake()
    })
    io.observe(el)
    // A theme change redraws the resting dots in the new colours.
    const mo = new MutationObserver(wake)
    mo.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] })
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      cancelAnimationFrame(frame)
      io.disconnect()
      mo.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [text, density, paused, reduce])

  const local = (e: { clientX: number; clientY: number; currentTarget: HTMLCanvasElement }) => {
    const r = e.currentTarget.getBoundingClientRect()
    const k = r.width / (e.currentTarget.offsetWidth || r.width)
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
  }
  return (
    <div className={`grid max-w-full place-items-center ${className}`}>
      <span className="sr-only">{text}</span>
      <canvas
        ref={canvas}
        aria-hidden
        className="max-w-full touch-pan-y text-4xl font-semibold tracking-tight text-fg"
        onPointerMove={(e) => {
          live.current.pointer = local(e)
          live.current.wake()
        }}
        onPointerLeave={() => {
          live.current.pointer = null
          live.current.wake()
        }}
        onPointerDown={(e) => {
          const p = local(e)
          if (!live.current.reduce) live.current.burst(p.x, p.y)
        }}
      />
    </div>
  )
}
