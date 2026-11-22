import { useRef, type PointerEvent } from 'react'
import { useReducedMotionConfig } from 'motion/react'

export interface CubeGridProps {
  /** Cubes per side. */
  grid?: number
  /** Largest turn of the cubes nearest the pointer, in degrees. */
  tilt?: number
  /** How far the turn reaches, in cubes. */
  reach?: number
  className?: string
}

/**
 * A grid of small 3D cubes (CSS 3D, six faces each) that turn toward the
 * pointer: the closer a cube is, the more it turns, with a CSS transition to
 * smooth it. Hover writes the angles straight to each cube. Decoration only:
 * hidden from screen readers, and still on touch or with reduced motion.
 */
export function CubeGrid({
  grid = 7,
  tilt = 55,
  reach = 2.5,
  className = '',
}: CubeGridProps) {
  const reduce = useReducedMotionConfig() ?? false
  const cubes = useRef<Array<HTMLSpanElement | null>>([])
  const turn = (e: PointerEvent<HTMLDivElement> | null) => {
    const box = e?.currentTarget.getBoundingClientRect()
    cubes.current.forEach((el, i) => {
      if (!el) return
      if (!e || !box || reduce || e.pointerType !== 'mouse') return (el.style.transform = 'rotateX(-20deg) rotateY(30deg)')
      const cx = ((i % grid) + 0.5) / grid
      const cy = (Math.floor(i / grid) + 0.5) / grid
      const px = (e.clientX - box.left) / box.width
      const py = (e.clientY - box.top) / box.height
      const d = Math.hypot(cx - px, cy - py) * grid
      const f = Math.max(0, 1 - d / reach)
      el.style.transform = `rotateX(${(-20 - (py - cy) * tilt * f * 2).toFixed(1)}deg) rotateY(${(30 + (px - cx) * tilt * f * 2).toFixed(1)}deg)`
    })
  }
  const face = 'absolute inset-0 border border-border-strong bg-surface-elevated'
  return (
    <div
      aria-hidden
      onPointerMove={turn}
      onPointerLeave={() => turn(null)}
      className={`@container grid aspect-square w-[min(320px,80vw)] gap-2 [perspective:800px] ${className}`}
      // --s: the side of one cube, so its faces can sit half a side away from its centre.
      style={{ gridTemplateColumns: `repeat(${grid}, 1fr)`, ['--s' as string]: `calc((100cqw - ${(grid - 1) * 8}px) / ${grid} * 0.7)` }}
    >
      {Array.from({ length: grid * grid }, (_, i) => (
        <span key={i} className="relative aspect-square [transform-style:preserve-3d]">
          <span
            ref={(el) => {
              cubes.current[i] = el
            }}
            className="absolute inset-[15%] transition-transform duration-500 ease-out [transform-style:preserve-3d]"
            style={{ transform: 'rotateX(-20deg) rotateY(30deg)' }}
          >
            {['translateZ(50%)', 'rotateY(180deg) translateZ(50%)', 'rotateY(90deg) translateZ(50%)', 'rotateY(-90deg) translateZ(50%)'].map((t) => (
              <span key={t} className={face} style={{ transform: t.replace('50%', 'calc(var(--s) / 2)') }} />
            ))}
            <span className={`${face} bg-primary/30`} style={{ transform: 'rotateX(90deg) translateZ(calc(var(--s) / 2))' }} />
            <span className={face} style={{ transform: 'rotateX(-90deg) translateZ(calc(var(--s) / 2))' }} />
          </span>
        </span>
      ))}
    </div>
  )
}
