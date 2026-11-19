import type { PointerEvent, ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from 'motion/react'

export interface MagneticButtonProps {
  /** How far the button follows the pointer: 0 stays still, 0.5 covers half the distance. */
  strength?: number
  /** The spring that pulls the button toward the pointer and back. */
  spring?: { stiffness: number; damping: number; mass: number }
  children?: ReactNode
  className?: string
  onClick?: () => void
}

/**
 * A button pulled toward the pointer by a spring, and back to its place when
 * the pointer leaves. Pointer moves only write motion values, so React never
 * re-renders while the mouse moves. Touch has no hover: the button stays put.
 * With reduced motion it does not move.
 */
export function MagneticButton({
  strength = 0.3,
  spring = { stiffness: 260, damping: 18, mass: 0.6 },
  children = 'Passe o mouse perto',
  className = '',
  onClick,
}: MagneticButtonProps) {
  const reduce = useReducedMotionConfig() ?? false
  const pull = reduce ? 0 : strength
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'touch') return
    const r = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * pull)
    y.set((e.clientY - (r.top + r.height / 2)) * pull)
  }
  const reset = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.button
      type="button"
      style={{ x: sx, y: sy }}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
      onClick={onClick}
      className={`rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-fg shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      {children}
    </motion.button>
  )
}
