import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface SplashCursorProps {
  /** How strongly the pointer pushes the fluid. */
  force?: number
  /** How fast the colour fades, 0.9 (quick) to 0.995 (slow). */
  fade?: number
  className?: string
}

const N = 64

/**
 * Colourful fluid that swirls behind the pointer. It is a small "stable
 * fluids" solver on a 64 by 64 grid, run on the CPU: the pointer injects
 * velocity and dye, then each frame the velocity is carried along itself,
 * made divergence-free with a few pressure passes (so it curls like a real
 * liquid) and used to carry the dye. The grid is drawn to a small canvas and
 * scaled up smoothly, in the theme's chart colours. The loop runs only while
 * there is fluid left to move. Decoration: absent on touch and with reduced
 * motion.
 */
export function SplashCursor({
  force = 1,
  fade = 0.985,
  className = '',
}: SplashCursorProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef({ force, fade, last: null as null | { x: number; y: number }, hue: 0, wake: () => {}, splat: (_x: number, _y: number, _dx: number, _dy: number) => {} })
  live.current.force = force
  live.current.fade = fade

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx || reduce) return
    el.width = N
    el.height = N
    const size = N * N
    const u = new Float32Array(size)
    const v = new Float32Array(size)
    const u0 = new Float32Array(size)
    const v0 = new Float32Array(size)
    const p = new Float32Array(size)
    const div = new Float32Array(size)
    const dye = [new Float32Array(size), new Float32Array(size), new Float32Array(size)]
    const dye0 = new Float32Array(size)
    const img = ctx.createImageData(N, N)
    const at = (x: number, y: number) => x + y * N
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const colour = (i: number) => {
      probe.clearRect(0, 0, 1, 1)
      probe.fillStyle = getComputedStyle(el).getPropertyValue(`--color-chart-${(i % 5) + 1}`).trim() || '#fff'
      probe.fillRect(0, 0, 1, 1)
      const d = probe.getImageData(0, 0, 1, 1).data
      return [d[0], d[1], d[2]]
    }

    const advect = (dst: Float32Array, src: Float32Array) => {
      for (let y = 1; y < N - 1; y++)
        for (let x = 1; x < N - 1; x++) {
          const i = at(x, y)
          const px = Math.min(N - 1.5, Math.max(0.5, x - u[i]))
          const py = Math.min(N - 1.5, Math.max(0.5, y - v[i]))
          const x0 = Math.floor(px)
          const y0 = Math.floor(py)
          const sx = px - x0
          const sy = py - y0
          dst[i] = (1 - sx) * ((1 - sy) * src[at(x0, y0)] + sy * src[at(x0, y0 + 1)]) + sx * ((1 - sy) * src[at(x0 + 1, y0)] + sy * src[at(x0 + 1, y0 + 1)])
        }
    }
    const project = () => {
      for (let y = 1; y < N - 1; y++)
        for (let x = 1; x < N - 1; x++) {
          const i = at(x, y)
          div[i] = -0.5 * (u[i + 1] - u[i - 1] + v[i + N] - v[i - N])
          p[i] = 0
        }
      for (let k = 0; k < 14; k++)
        for (let y = 1; y < N - 1; y++)
          for (let x = 1; x < N - 1; x++) {
            const i = at(x, y)
            p[i] = (div[i] + p[i - 1] + p[i + 1] + p[i - N] + p[i + N]) / 4
          }
      for (let y = 1; y < N - 1; y++)
        for (let x = 1; x < N - 1; x++) {
          const i = at(x, y)
          u[i] -= 0.5 * (p[i + 1] - p[i - 1])
          v[i] -= 0.5 * (p[i + N] - p[i - N])
        }
    }

    let frame = 0
    let energy = 0
    const step = () => {
      u0.set(u)
      v0.set(v)
      advect(u, u0)
      advect(v, v0)
      project()
      for (const d of dye) {
        dye0.set(d)
        advect(d, dye0)
        for (let i = 0; i < size; i++) d[i] *= live.current.fade
      }
      energy = 0
      for (let i = 0; i < size; i++) {
        u[i] *= 0.995
        v[i] *= 0.995
        const a = Math.max(dye[0][i], dye[1][i], dye[2][i])
        energy += a
        img.data[i * 4] = dye[0][i]
        img.data[i * 4 + 1] = dye[1][i]
        img.data[i * 4 + 2] = dye[2][i]
        img.data[i * 4 + 3] = Math.min(255, a * 2.4)
      }
      ctx.putImageData(img, 0, 0)
      frame = energy > 40 && !document.hidden ? requestAnimationFrame(step) : 0
    }
    live.current.wake = () => {
      if (!frame) frame = requestAnimationFrame(step)
    }
    live.current.splat = (gx, gy, dx, dy) => {
      const [r, g, b] = colour(Math.floor(live.current.hue))
      live.current.hue += 0.08
      for (let y = Math.max(1, gy - 4); y < Math.min(N - 1, gy + 5); y++)
        for (let x = Math.max(1, gx - 4); x < Math.min(N - 1, gx + 5); x++) {
          const w = Math.exp(-((x - gx) ** 2 + (y - gy) ** 2) / 6)
          const i = at(x, y)
          u[i] += dx * w * live.current.force
          v[i] += dy * w * live.current.force
          dye[0][i] = Math.min(255, dye[0][i] + r * w * 1.4)
          dye[1][i] = Math.min(255, dye[1][i] + g * w * 1.4)
          dye[2][i] = Math.min(255, dye[2][i] + b * w * 1.4)
        }
      live.current.wake()
    }
    return () => cancelAnimationFrame(frame)
  }, [reduce])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const gx = Math.round(((e.clientX - r.left) / r.width) * (N - 1))
        const gy = Math.round(((e.clientY - r.top) / r.height) * (N - 1))
        const s = live.current
        if (s.last) s.splat(gx, gy, (gx - s.last.x) * 1.2, (gy - s.last.y) * 1.2)
        s.last = { x: gx, y: gy }
      }}
      onPointerLeave={() => (live.current.last = null)}
      className={`block aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
    />
  )
}
