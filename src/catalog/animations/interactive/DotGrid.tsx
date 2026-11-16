import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface DotGridProps {
  /** Distance between dots, in px. */
  gap?: number
  /** How far from the pointer dots react, in px. */
  radius?: number
  /** How far the nearest dots are pushed, in px. */
  strength?: number
  /** Colour token for the dots near the pointer (primary, accent, info…). */
  color?: string
  children?: ReactNode
  className?: string
}

/** Spring that pulls each dot back to its place (per second). */
const STIFFNESS = 180
const DAMPING = 13
/** Ripple from a click or tap: speed (px/s), width of the ring (px) and life (s). */
const WAVE_SPEED = 300
const WAVE_BAND = 20
const WAVE_LIFE = 1

/**
 * A canvas of dots that bend away from the pointer and spring back, glowing
 * in the accent colour as they move. A click or tap sends a ripple across the
 * grid. The loop runs only while dots are moving, and pauses off screen and in
 * hidden tabs. Colours come from the theme tokens and follow theme changes.
 */
export function DotGrid({
  gap = 18,
  radius = 90,
  strength = 18,
  color = 'primary',
  children,
  className = '',
}: DotGridProps) {
  const reduce = useReducedMotionConfig() ?? false
  const host = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const settings = useRef({ gap, radius, strength, color, reduce })
  settings.current = { gap, radius, strength, color, reduce }
  const engine = useRef<{ rebuild: () => void; wake: () => void } | null>(null)

  useEffect(() => {
    const box = host.current
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!box || !el || !ctx) return
    let w = 0
    let h = 0
    let count = 0
    /** Per dot: rest x, rest y, x, y, velocity x, velocity y. */
    let dots = new Float32Array(0)
    let base = 'gray'
    let hot = 'blue'
    let frame = 0
    let last = 0
    let visible = true
    const pointer = { x: 0, y: 0, inside: false }
    const waves: Array<{ x: number; y: number; t: number }> = []

    const readColors = () => {
      const css = getComputedStyle(el)
      base = css.getPropertyValue('--color-fg-subtle').trim() || css.color
      hot = css.getPropertyValue(`--color-${settings.current.color}`).trim() || base
    }
    const build = () => {
      w = box.clientWidth
      h = box.clientHeight
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      el.width = Math.round(w * dpr)
      el.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const g = Math.max(6, settings.current.gap)
      const cols = Math.max(1, Math.floor(w / g))
      const rows = Math.max(1, Math.floor(h / g))
      const ox = (w - (cols - 1) * g) / 2
      const oy = (h - (rows - 1) * g) / 2
      count = cols * rows
      dots = new Float32Array(count * 6)
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const i = (r * cols + c) * 6
          dots[i] = dots[i + 2] = ox + c * g
          dots[i + 1] = dots[i + 3] = oy + r * g
        }
    }

    /** Where dot `i` wants to be (written to tx, ty): pushed out of the pointer's circle and by any passing ripple. */
    let tx = 0
    let ty = 0
    const target = (i: number, now: number) => {
      const { radius: R, strength: S, reduce: still } = settings.current
      tx = dots[i]
      ty = dots[i + 1]
      if (still) return
      if (pointer.inside) {
        const dx = dots[i] - pointer.x
        const dy = dots[i + 1] - pointer.y
        const d = Math.hypot(dx, dy)
        if (d < R && d > 0.01) {
          const f = 1 - d / R
          tx += (dx / d) * S * f * f
          ty += (dy / d) * S * f * f
        }
      }
      for (const wave of waves) {
        const age = (now - wave.t) / 1000
        const dx = dots[i] - wave.x
        const dy = dots[i + 1] - wave.y
        const d = Math.hypot(dx, dy)
        const k = (d - age * WAVE_SPEED) / WAVE_BAND
        if (Math.abs(k) < 2.5 && d > 0.01) {
          const push = S * 1.3 * Math.exp(-k * k) * (1 - age / WAVE_LIFE)
          tx += (dx / d) * push
          ty += (dy / d) * push
        }
      }
    }

    const draw = () => {
      const { radius: R, strength: S, reduce: still } = settings.current
      ctx.clearRect(0, 0, w, h)
      ctx.globalAlpha = 0.55
      ctx.fillStyle = base
      ctx.beginPath()
      for (let i = 0; i < count * 6; i += 6) {
        ctx.moveTo(dots[i + 2] + 1.25, dots[i + 3])
        ctx.arc(dots[i + 2], dots[i + 3], 1.25, 0, Math.PI * 2)
      }
      ctx.fill()
      // Dots that moved (or sit near the pointer) glow in the accent colour and grow.
      ctx.fillStyle = hot
      for (let i = 0; i < count * 6; i += 6) {
        const moved = Math.hypot(dots[i + 2] - dots[i], dots[i + 3] - dots[i + 1]) / Math.max(1, S * 0.7)
        const near = still && pointer.inside ? 1 - Math.hypot(dots[i] - pointer.x, dots[i + 1] - pointer.y) / R : 0
        const glow = Math.min(1, Math.max(moved, near))
        if (glow < 0.04) continue
        ctx.globalAlpha = glow
        ctx.beginPath()
        ctx.arc(dots[i + 2], dots[i + 3], 1.25 + glow * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    /** One physics step; returns whether anything still moves. */
    const step = (dt: number, now: number) => {
      while (waves.length && (now - waves[0].t) / 1000 > WAVE_LIFE) waves.shift()
      let moving = waves.length > 0
      for (let i = 0; i < count * 6; i += 6) {
        target(i, now)
        let vx = dots[i + 4]
        let vy = dots[i + 5]
        vx += ((tx - dots[i + 2]) * STIFFNESS - vx * DAMPING) * dt
        vy += ((ty - dots[i + 3]) * STIFFNESS - vy * DAMPING) * dt
        dots[i + 2] += vx * dt
        dots[i + 3] += vy * dt
        dots[i + 4] = vx
        dots[i + 5] = vy
        if (!moving && (Math.abs(vx) + Math.abs(vy) > 0.5 || Math.abs(tx - dots[i + 2]) + Math.abs(ty - dots[i + 3]) > 0.05)) moving = true
      }
      return moving
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(1 / 30, (now - last) / 1000) : 1 / 60
      last = now
      // Two half steps keep the spring stable when frames are long.
      const first = step(dt / 2, now)
      const second = step(dt / 2, now)
      draw()
      const moving = first || second
      if (moving && visible && !document.hidden) frame = requestAnimationFrame(tick)
      else {
        frame = 0
        last = 0
      }
    }
    const wake = () => {
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    /** Pointer position in the canvas's own pixels (it may sit inside a scaled container). */
    const local = (e: PointerEvent) => {
      const r = box.getBoundingClientRect()
      const scale = r.width / box.offsetWidth || 1
      return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale }
    }
    const onMove = (e: PointerEvent) => {
      Object.assign(pointer, local(e), { inside: true })
      wake()
    }
    const onLeave = () => {
      pointer.inside = false
      wake()
    }
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      Object.assign(pointer, local(e), { inside: e.pointerType === 'mouse' })
      if (!settings.current.reduce) waves.push({ x: pointer.x, y: pointer.y, t: performance.now() })
      wake()
    }
    const onUp = (e: PointerEvent) => e.pointerType !== 'mouse' && onLeave()

    const rebuild = () => {
      build()
      readColors()
      draw()
      wake()
    }
    engine.current = { rebuild, wake }
    rebuild()

    const ro = new ResizeObserver(rebuild)
    ro.observe(box)
    // Theme switches change the tokens without resizing anything: repaint with the new colours.
    const mo = new MutationObserver(() => {
      readColors()
      draw()
    })
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    const scope = box.closest('[data-theme]')
    if (scope && scope !== document.documentElement) mo.observe(scope, { attributes: true, attributeFilter: ['data-theme'] })
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    io.observe(box)
    const onVisibility = () => !document.hidden && wake()
    document.addEventListener('visibilitychange', onVisibility)
    box.addEventListener('pointermove', onMove)
    box.addEventListener('pointerdown', onDown)
    box.addEventListener('pointerup', onUp)
    box.addEventListener('pointerleave', onLeave)
    box.addEventListener('pointercancel', onLeave)
    return () => {
      cancelAnimationFrame(frame)
      ro.disconnect()
      mo.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      box.removeEventListener('pointermove', onMove)
      box.removeEventListener('pointerdown', onDown)
      box.removeEventListener('pointerup', onUp)
      box.removeEventListener('pointerleave', onLeave)
      box.removeEventListener('pointercancel', onLeave)
      engine.current = null
    }
  }, [])

  // A new spacing or colour rebuilds the grid; reach and force are read on every frame.
  useEffect(() => engine.current?.rebuild(), [gap, color])
  useEffect(() => engine.current?.wake(), [radius, strength, reduce])

  return (
    <div
      ref={host}
      className={`relative h-56 w-[min(420px,90vw)] max-w-full touch-pan-y overflow-hidden rounded-2xl border border-border-strong bg-surface select-none ${className}`}
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div className="pointer-events-none relative grid size-full place-items-center p-6 text-center">
        {children ?? (
          <div className="flex flex-col items-center gap-1">
            <p className="text-xl font-semibold tracking-tight text-fg">Grade viva</p>
            <p className="text-sm text-fg-muted">Passe o mouse ou toque para criar ondas</p>
          </div>
        )}
      </div>
    </div>
  )
}
