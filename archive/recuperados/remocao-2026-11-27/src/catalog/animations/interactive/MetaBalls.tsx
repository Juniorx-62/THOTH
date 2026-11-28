import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface MetaBallsProps {
  /** Number of drifting balls (the pointer adds one more). */
  count?: number
  /** Size of each ball, as a fraction of the area height. */
  size?: number
  /** Holds the drift. */
  paused?: boolean
  className?: string
}

/**
 * Liquid blobs that drift, meet and merge like lava-lamp wax: a field of
 * metaballs computed on a small canvas (each pixel sums the pull of every
 * ball and lights up above a threshold) and scaled up smoothly. The pointer
 * is one more ball. Theme colour from CSS; the loop rests off screen, and
 * with reduced motion the blobs stand still.
 */
export function MetaBalls({
  count = 5,
  size = 0.11,
  paused = false,
  className = '',
}: MetaBallsProps) {
  const reduce = useReducedMotionConfig() ?? false
  const canvas = useRef<HTMLCanvasElement>(null)
  const pointer = useRef<null | { x: number; y: number }>(null)

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const W = 160
    const H = 90
    el.width = W
    el.height = H
    const img = ctx.createImageData(W, H)
    const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!
    const balls = Array.from({ length: count }, (_, i) => ({ x: 0, y: 0, phase: i * 1.7, speed: 0.25 + (i % 3) * 0.12 }))
    let frame = 0
    let visible = true
    let t = 0
    let last = 0
    const draw = () => {
      // The theme colour as RGB, read each frame so a theme change shows at once.
      probe.fillStyle = getComputedStyle(el).color
      probe.fillRect(0, 0, 1, 1)
      const [cr, cg, cb] = probe.getImageData(0, 0, 1, 1).data
      const r = size * H
      const pts = balls.map((b) => ({ x: W / 2 + Math.cos(t * b.speed + b.phase) * W * 0.32, y: H / 2 + Math.sin(t * b.speed * 1.3 + b.phase) * H * 0.3 }))
      if (pointer.current) pts.push({ x: pointer.current.x * W, y: pointer.current.y * H })
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          let sum = 0
          for (const p of pts) {
            const dx = x - p.x
            const dy = y - p.y
            sum += (r * r) / (dx * dx + dy * dy + 1)
          }
          const a = Math.max(0, Math.min(1, (sum - 1) * 4))
          const i = (y * W + x) * 4
          img.data[i] = cr
          img.data[i + 1] = cg
          img.data[i + 2] = cb
          img.data[i + 3] = a * 255
        }
      ctx.putImageData(img, 0, 0)
    }
    const tick = (now: number) => {
      t += last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      draw()
      frame = !paused && !reduce && visible && !document.hidden ? requestAnimationFrame(tick) : 0
      if (!frame) last = 0
    }
    draw()
    const wake = () => {
      if (!frame && !paused && !reduce) frame = requestAnimationFrame(tick)
    }
    wake()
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
  }, [count, size, paused, reduce])

  return (
    <canvas
      ref={canvas}
      aria-hidden
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        pointer.current = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
      }}
      onPointerLeave={() => (pointer.current = null)}
      className={`aspect-video w-[min(560px,100%)] max-w-full rounded-2xl border border-border bg-surface text-primary ${className}`}
      style={{ imageRendering: 'auto', filter: 'blur(1.5px)' }}
    />
  )
}
