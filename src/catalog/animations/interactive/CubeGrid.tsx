import { useEffect, useRef } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CubeGridProps {
  /** Cubes per side. */
  grid?: number
  /** Largest turn of the cubes nearest the pointer, in degrees. */
  tilt?: number
  /** How far the full turn reaches, in cubes; farther away they still lean towards the pointer, a little less. */
  reach?: number
  className?: string
}

const REST = { x: -20, y: 30 }

/**
 * A grid of 3D cubes (CSS 3D, six faces each) that turn their faces toward the
 * pointer wherever it is, even outside the grid: the closer a cube is, the
 * more it turns and the more its faces light up with the accent colour; far
 * away they still lean the same way, only less. The pointer is read from the
 * window and written straight to each cube in one frame (no React state), and
 * it stops while the grid is off screen. Decoration only: hidden from screen
 * readers, and still on touch or with reduced motion.
 */
export function CubeGrid({
  grid = 7,
  tilt = 55,
  reach = 2.5,
  className = '',
}: CubeGridProps) {
  const reduce = useReducedMotionConfig() ?? false
  const root = useRef<HTMLDivElement>(null)
  const cubes = useRef<Array<HTMLSpanElement | null>>([])
  const live = useRef({ tilt, reach, grid })
  live.current = { tilt, reach, grid }

  useEffect(() => {
    if (reduce) return
    let raf = 0
    let visible = true
    let at: { x: number; y: number } | null = null
    const write = () => {
      raf = 0
      const { tilt: t, reach: r, grid: n } = live.current
      cubes.current.forEach((el) => {
        if (!el) return
        if (!at) {
          el.style.transform = `rotateX(${REST.x}deg) rotateY(${REST.y}deg)`
          el.style.setProperty('--g', '0')
          return
        }
        const b = el.parentElement!.getBoundingClientRect()
        const s = b.width || 1
        const dx = at.x - (b.left + b.width / 2)
        const dy = at.y - (b.top + b.height / 2)
        const d = Math.hypot(dx, dy) / s
        // Full effect within `reach` cubes, then fading to a third and never to nothing.
        const near = Math.max(0, 1 - d / r)
        const g = Math.max(0.35, near)
        const nx = Math.max(-1, Math.min(1, dx / (s * Math.max(1, r))))
        const ny = Math.max(-1, Math.min(1, dy / (s * Math.max(1, r))))
        el.style.transform = `rotateX(${(REST.x - ny * t * g * 1.4).toFixed(1)}deg) rotateY(${(REST.y + nx * t * g * 1.4).toFixed(1)}deg)`
        el.style.setProperty('--g', near.toFixed(2))
      })
      void n
    }
    const queue = () => {
      if (visible && !raf) raf = requestAnimationFrame(write)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      at = { x: e.clientX, y: e.clientY }
      queue()
    }
    const leave = () => {
      at = null
      queue()
    }
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
    })
    if (root.current) io.observe(root.current)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [reduce])

  const face = 'absolute inset-0 overflow-hidden border border-fg/15'
  const glow = <span className="absolute inset-0 bg-primary opacity-[calc(var(--g,0)*0.55)]" />
  return (
    <div
      ref={root}
      aria-hidden
      className={`@container grid aspect-square w-[min(420px,86vw)] gap-3 [perspective:900px] ${className}`}
      // --s: the side of one cube, so its faces can sit half a side away from its centre.
      style={{ gridTemplateColumns: `repeat(${grid}, 1fr)`, ['--s' as string]: `calc((100cqw - ${(grid - 1) * 12}px) / ${grid} * 0.7)` }}
    >
      {Array.from({ length: grid * grid }, (_, i) => (
        <span key={i} className="relative aspect-square [transform-style:preserve-3d]">
          <span
            ref={(el) => {
              cubes.current[i] = el
            }}
            className="absolute inset-[15%] transition-transform duration-300 ease-out [transform-style:preserve-3d]"
            style={{ transform: `rotateX(${REST.x}deg) rotateY(${REST.y}deg)` }}
          >
            <span className={`${face} bg-linear-to-br from-surface-elevated to-surface`} style={{ transform: 'translateZ(calc(var(--s) / 2))' }}>
              <span className="absolute inset-0 bg-linear-to-br from-white/18 to-transparent" />
              {glow}
            </span>
            <span className={`${face} bg-surface`} style={{ transform: 'rotateY(180deg) translateZ(calc(var(--s) / 2))' }} />
            <span className={`${face} bg-surface-elevated`} style={{ transform: 'rotateY(90deg) translateZ(calc(var(--s) / 2))' }}>
              <span className="absolute inset-0 bg-black/25" />
              {glow}
            </span>
            <span className={`${face} bg-surface`} style={{ transform: 'rotateY(-90deg) translateZ(calc(var(--s) / 2))' }}>
              <span className="absolute inset-0 bg-black/15" />
            </span>
            <span className={`${face} bg-surface-elevated`} style={{ transform: 'rotateX(90deg) translateZ(calc(var(--s) / 2))' }}>
              <span className="absolute inset-0 bg-white/12" />
              {glow}
            </span>
            <span className={`${face} bg-surface`} style={{ transform: 'rotateX(-90deg) translateZ(calc(var(--s) / 2))' }} />
          </span>
        </span>
      ))}
    </div>
  )
}
