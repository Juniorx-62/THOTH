import { useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface RippleProps {
  /** How far the ring grows, in times its starting size (16 px). */
  size?: number
  /** Timing of each ring. */
  transition?: Transition
  children?: ReactNode
  className?: string
  onClick?: () => void
}

/**
 * A button that answers every press with a ring growing from the exact point
 * that was pressed. Several rings can overlap; each one removes itself when it
 * fades out. With reduced motion the ring only fades, at its full size.
 */
export function Ripple({
  size = 24,
  transition = { duration: 0.6, ease: [0.2, 0, 0, 1] },
  children = 'Clique em qualquer lugar',
  className = '',
  onClick,
}: RippleProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([])
  const next = useRef(0)

  const add = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // Divided by the scale: inside a scaled container (a reduced preview) the screen pixels are not the element's own.
    const k = r.width / (e.currentTarget.offsetWidth || r.width) || 1
    const id = next.current++
    setRipples((rs) => [...rs, { id, x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }])
  }

  return (
    <button
      type="button"
      onPointerDown={add}
      onClick={onClick}
      className={`relative h-14 w-64 max-w-full overflow-hidden rounded-xl border border-border-strong bg-surface-elevated text-sm font-medium text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      {children}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            aria-hidden
            className="pointer-events-none absolute size-4 -translate-1/2 rounded-full bg-primary-emphasis/40"
            style={{ left: r.x, top: r.y }}
            initial={{ scale: reduce ? size : 0, opacity: 0.6 }}
            animate={{ scale: size, opacity: 0 }}
            transition={transition}
            onAnimationComplete={() => setRipples((rs) => rs.filter((x) => x.id !== r.id))}
          />
        ))}
      </AnimatePresence>
    </button>
  )
}
