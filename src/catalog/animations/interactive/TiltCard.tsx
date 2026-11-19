import type { PointerEvent } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring, useTransform } from 'motion/react'

export interface TiltCardProps {
  /** Largest tilt, in degrees. */
  maxTilt?: number
  /** Strength of the glare under the pointer, 0 to 1. */
  glare?: number
  /** The spring the tilt follows the pointer with. */
  spring?: { stiffness: number; damping: number; mass: number }
  className?: string
}

/**
 * A card that tilts toward the pointer with a spring, with a glare that
 * follows it. The title floats 40 px above the card (translateZ), so it shifts
 * against the surface as the card turns. Pointer moves only write motion
 * values, so React never re-renders while you move. Touch has no hover: the
 * card stays flat. With reduced motion it stays flat and only the glare moves.
 */
export function TiltCard({
  maxTilt = 12,
  glare = 0.18,
  spring = { stiffness: 220, damping: 20, mass: 0.5 },
  className = '',
}: TiltCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const tilt = reduce ? 0 : maxTilt
  // Pointer over the card from 0 to 1 (0.5 is the centre).
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const rotateX = useSpring(useTransform(py, [0, 1], [tilt, -tilt]), spring)
  const rotateY = useSpring(useTransform(px, [0, 1], [-tilt, tilt]), spring)
  const glareImage = useTransform([px, py], ([x, y]: number[]) => `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgb(255 255 255 / ${glare}), transparent 55%)`)

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - r.left) / r.width)
    py.set((e.clientY - r.top) / r.height)
  }
  const reset = () => {
    px.set(0.5)
    py.set(0.5)
  }

  return (
    <div className={`[perspective:900px] ${className}`}>
      <motion.div
        onPointerMove={onPointerMove}
        onPointerLeave={reset}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className="relative flex h-44 w-64 max-w-full flex-col justify-between overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-5 shadow-xl"
      >
        <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">THOTH · Pro</span>
        <span style={{ transform: 'translateZ(40px)' }} className="text-xl font-semibold tracking-tight text-fg">
          Incline com o mouse
        </span>
        <span className="font-mono text-xs text-fg-muted">•••• 4242</span>
        <motion.span aria-hidden style={{ background: glareImage }} className="pointer-events-none absolute inset-0" />
      </motion.div>
    </div>
  )
}
