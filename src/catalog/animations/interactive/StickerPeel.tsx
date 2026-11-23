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
 * A die-cut sticker whose corner peels up under the mouse (or on focus),
 * showing its pale paper back and a shadow on the surface, then sticks down
 * again. The sticker keeps a white edge like a real one; the curl is the exact
 * fold of a corner: the cut edge is a clip-path and the flap is the triangle
 * that the cut corner would make folded over, scaled from the corner by a
 * spring. It is an image for screen readers (it does nothing when clicked);
 * with reduced motion the corner only shows a small static lift.
 */
export function StickerPeel({
  children = (
    <span className="flex size-full flex-col items-center justify-center gap-1 text-center text-white">
      <span aria-hidden className="text-2xl leading-none">
        ✦
      </span>
      <span className="text-[9px] font-semibold tracking-[0.22em] opacity-85">EDIÇÃO LIMITADA</span>
      <span className="text-[28px] leading-[0.95] font-extrabold tracking-tight">
        Feito
        <br />à mão
      </span>
      <span className="text-[9px] opacity-80">Nº 042 / 500</span>
    </span>
  ),
  label = 'Adesivo: Feito à mão',
  peel = 0.3,
  className = '',
}: StickerPeelProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [up, setUp] = useState(false)
  const d = (up ? peel : 0.09) * 100
  const spring = reduce ? { duration: 0 } : { type: 'spring' as const, stiffness: 230, damping: 17 }
  return (
    <div
      role="img"
      aria-label={label}
      onPointerEnter={() => setUp(true)}
      onPointerLeave={() => setUp(false)}
      className={`relative size-48 ${className}`}
      style={{ filter: 'drop-shadow(0 10px 14px rgb(0 0 0 / 0.35))' }}
    >
      {/* The sticker, with the peeled corner cut away. */}
      <motion.span
        aria-hidden
        className="absolute inset-0 rounded-[28px] bg-white p-[7px]"
        initial={false}
        animate={{ clipPath: `polygon(0 0, 100% 0, 100% ${100 - d}%, ${100 - d}% 100%, 0 100%)` }}
        transition={spring}
      >
        <span className="relative block size-full overflow-hidden rounded-[22px] bg-linear-to-br from-[#5b6cff] via-[#7a4dff] to-[#d24dd0] p-4 shadow-inner">
          <span aria-hidden className="absolute inset-0 bg-linear-to-br from-white/30 via-transparent to-black/20" />
          <span className="relative block size-full">{children}</span>
        </span>
      </motion.span>
      {/* The folded corner: the triangle made by the cut corner, seen from its paper back. */}
      <motion.span
        aria-hidden
        className="absolute right-0 bottom-0 size-full origin-bottom-right"
        initial={false}
        animate={{ scale: d / 100 }}
        transition={spring}
        style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}
      >
        <span className="block size-full bg-linear-to-br from-white via-neutral-100 to-neutral-300" />
        <span className="absolute inset-0 bg-linear-to-br from-transparent via-transparent to-black/10" />
      </motion.span>
    </div>
  )
}
