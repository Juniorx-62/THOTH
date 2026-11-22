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
  front = (
    <span className="absolute inset-0 block">
      <img src="/fotos/premium/relogio-escuro.webp" alt="Relógio de aço escuro sobre fundo preto" draggable={false} className="absolute inset-0 size-full object-cover" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-transparent" />
      <span className="absolute inset-x-0 bottom-0 block p-5 text-left text-white">
        <span className="block text-2xs font-medium tracking-widest text-white/70 uppercase">Coleção 2027</span>
        <span className="block text-xl font-semibold tracking-tight">Relógio Aurora</span>
      </span>
    </span>
  ),
  back = (
    <span className="absolute inset-0 flex flex-col justify-end gap-3 bg-surface-elevated p-5 text-left text-fg">
      <span className="block text-2xs font-medium tracking-widest text-fg-muted uppercase">Detalhes</span>
      <span className="block text-2xl font-semibold tracking-tight tabular-nums">R$ 2.490</span>
      <span className="block text-sm text-fg-muted">Aço escovado, vidro de safira e 100 m de resistência à água.</span>
      <span className="inline-flex h-control-md items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-fg">Comprar agora</span>
    </span>
  ),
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
      className={`relative block aspect-[4/5] w-60 max-w-full overflow-hidden rounded-3xl bg-surface-elevated text-fg shadow-xl ring-1 ring-fg/10 ${className}`}
    >
      <motion.span animate={{ opacity: reduce ? (face ? 0 : 1) : face ? 0 : 1 }} transition={{ duration: reduce ? 0.2 : 0 }} className="absolute inset-0">
        {front}
      </motion.span>
      <motion.span animate={{ opacity: face ? 1 : 0 }} transition={{ duration: reduce ? 0.2 : 0 }} className="absolute inset-0">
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
