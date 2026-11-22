import { useState, type ReactNode } from 'react'
import { motion, useReducedMotionConfig } from 'motion/react'

export interface PixelTransitionProps {
  /** What shows at rest. */
  front?: ReactNode
  /** What shows under the mouse, on focus or after a tap. */
  back?: ReactNode
  /** Pixels per side of the grid. */
  grid?: number
  /** Length of the whole swap, in seconds. */
  duration?: number
  className?: string
}

/** The same scattered order on the server and in the browser. */
const turn = (i: number, n: number) => ((i * 7919) % n) / n

/**
 * Two faces that swap through a grid of pixels: on hover (or focus, or a tap)
 * the squares fill in scattered order, the face underneath changes, and the
 * squares clear again. It is a button, so the keyboard and touch can flip it
 * too, and aria-pressed says which face is showing. With reduced motion the
 * faces simply cross-fade.
 */
export function PixelTransition({
  front = <span className="text-xl font-semibold">Passe o mouse</span>,
  back = <span className="text-xl font-semibold">Olá, Ana!</span>,
  grid = 8,
  duration = 0.6,
  className = '',
}: PixelTransitionProps) {
  const reduce = useReducedMotionConfig() ?? false
  const [on, setOn] = useState(false)
  const [face, setFace] = useState(false)
  /** Swaps so far: the pixel grid plays once per swap, never on mount. */
  const [runs, setRuns] = useState(0)
  const cells = grid * grid
  const half = duration / 2

  const set = (next: boolean) => {
    if (next === on) return
    setOn(next)
    setRuns((r) => r + 1)
    if (reduce) return setFace(next)
    setTimeout(() => setFace(next), half * 1000)
  }

  return (
    <button
      type="button"
      aria-pressed={on}
      onPointerEnter={(e) => e.pointerType === 'mouse' && set(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && set(false)}
      onFocus={() => set(true)}
      onBlur={() => set(false)}
      onClick={(e) => e.detail > 0 && (e.nativeEvent as PointerEvent).pointerType !== 'mouse' && set(!on)}
      className={`relative grid size-56 place-items-center overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated text-fg ${className}`}
    >
      <motion.span animate={{ opacity: reduce ? (face ? 0 : 1) : face ? 0 : 1 }} transition={{ duration: reduce ? 0.2 : 0 }} className="col-start-1 row-start-1">
        {front}
      </motion.span>
      <motion.span animate={{ opacity: face ? 1 : 0 }} transition={{ duration: reduce ? 0.2 : 0 }} className="col-start-1 row-start-1 text-primary-emphasis">
        {back}
      </motion.span>
      {!reduce && runs > 0 && (
        <span aria-hidden className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${grid}, 1fr)` }}>
          {Array.from({ length: cells }, (_, i) => (
            <motion.span
              key={`${i}-${runs}`}
              className="bg-primary"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: half * 1.6, times: [0, 0.3, 0.6, 1], delay: turn(i, cells) * half * 0.8 }}
            />
          ))}
        </span>
      )}
    </button>
  )
}
