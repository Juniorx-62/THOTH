import { useState, type ReactNode } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface StickerPeelProps {
  /** What is printed on the sticker. */
  children?: ReactNode
  /** What screen readers hear for the sticker. */
  label?: string
  /** How much of the corner lifts under the mouse, 0 to 1. */
  peel?: number
  className?: string
}

/**
 * A sticker whose corner peels up under the mouse (or on focus), showing its
 * pale back and a shadow on the surface, then sticks down again. The curl is
 * a folded corner drawn with clip-path and a gradient; Motion springs the
 * amount. It is an image for screen readers (it does nothing when clicked);
 * with reduced motion the corner only shows a small static lift.
 */
export function StickerPeel({
  children = <span className="text-lg font-semibold">Feito à mão</span>,
  label = 'Adesivo: Feito à mão',
  peel = 0.3,
  className = '',
}: StickerPeelProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [up, setUp] = useState(false)
  const amount = (up ? peel : 0.08) * 100
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 220, damping: 18 }
  return (
    <div
      role="img"
      aria-label={label}
      onPointerEnter={() => setUp(true)}
      onPointerLeave={() => setUp(false)}
      className={`relative size-44 rounded-full ${className}`}
    >
      {/* The sticker, with the peeled corner cut away. */}
      <motion.span
        aria-hidden
        className="absolute inset-0 grid place-items-center rounded-full bg-primary text-primary-fg shadow-md"
        animate={{ clipPath: `polygon(0 0, 100% 0, 100% ${100 - amount}%, ${100 - amount}% 100%, 0 100%)` }}
        transition={spring}
      >
        {children}
      </motion.span>
      {/* The curled back of the corner, folded over. */}
      <motion.span
        aria-hidden
        className="absolute right-0 bottom-0 rounded-tl-full border border-border-strong bg-linear-to-br from-fg-muted to-surface-elevated shadow-lg"
        animate={{ width: `${amount * 0.72}%`, height: `${amount * 0.72}%` }}
        transition={spring}
      />
    </div>
  )
}
