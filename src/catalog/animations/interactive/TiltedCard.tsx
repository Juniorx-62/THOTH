import { useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotionConfig, useSpring } from 'motion/react'

export interface TiltedCardProps {
  /** Largest tilt, in degrees. */
  tilt?: number
  /** Scale of the card while the pointer is over it. */
  zoom?: number
  /** Text of the caption that follows the pointer. */
  caption?: string
  className?: string
}

/**
 * A photo card that tilts toward the pointer with springs and grows a little,
 * while a small caption label trails the cursor over it, like a museum tag.
 * The card carries its own accessible name; the following label is
 * decoration (aria-hidden) and, like the tilt, absent on touch and with
 * reduced motion.
 */
export function TiltedCard({
  tilt = 12,
  zoom = 1.06,
  caption = 'Ateliê de cerâmica, 2026',
  className = '',
}: TiltedCardProps) {
  const reduce = useReducedMotionConfig() ?? false
  const box = useRef<HTMLElement>(null)
  const [over, setOver] = useState(false)
  const rx = useSpring(0, { stiffness: 220, damping: 18 })
  const ry = useSpring(0, { stiffness: 220, damping: 18 })
  const scale = useSpring(1, { stiffness: 260, damping: 20 })
  const tagX = useMotionValue(0)
  const tagY = useMotionValue(0)
  return (
    <motion.figure
      ref={box}
      aria-label={caption}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse' || !box.current) return
        const r = box.current.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        ry.set(px * tilt * 2)
        rx.set(-py * tilt * 2)
        tagX.set(e.clientX - r.left + 14)
        tagY.set(e.clientY - r.top + 14)
      }}
      onPointerEnter={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        setOver(true)
        scale.set(zoom)
      }}
      onPointerLeave={() => {
        setOver(false)
        rx.set(0)
        ry.set(0)
        scale.set(1)
      }}
      className={`relative m-0 h-56 w-[min(300px,100%)] max-w-full ${className}`}
      style={{ perspective: 800 }}
    >
      <motion.div
        className="relative size-full overflow-hidden rounded-2xl border border-border-strong shadow-lg"
        style={{
          rotateX: rx,
          rotateY: ry,
          scale,
          transformStyle: 'preserve-3d',
          background: 'radial-gradient(circle at 25% 25%, var(--color-chart-3), transparent 45%), radial-gradient(circle at 75% 70%, var(--color-chart-1), transparent 50%), linear-gradient(135deg, var(--color-chart-4), var(--color-chart-2))',
        }}
      >
        <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-4 text-sm font-medium text-white">{caption}</figcaption>
      </motion.div>
      {over && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-10 max-w-48 rounded-md bg-surface-elevated px-2 py-1 text-xs font-medium text-fg shadow-md"
          style={{ x: tagX, y: tagY }}
        >
          {caption}
        </motion.span>
      )}
    </motion.figure>
  )
}
