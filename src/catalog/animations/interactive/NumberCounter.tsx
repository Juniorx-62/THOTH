import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface NumberCounterProps {
  /** The final value. */
  to?: number
  label?: string
  /** Wait before counting, in seconds. */
  delay?: number
  transition?: Transition
  /** Number format (thousands separator). */
  locale?: string
  /** Holds the count. Until it first plays, the final value rests shown. */
  paused?: boolean
}

/**
 * Counts up to a number by writing straight into the DOM, without rendering
 * the component again. Tabular digits keep the width from trembling; screen
 * readers get the final value only.
 */
export function NumberCounter({
  to = 2048,
  label = 'Pedidos entregues',
  delay = 0,
  transition = { duration: 1.2, ease: [0.16, 1, 0.3, 1] },
  locale = 'pt-BR',
  paused = false,
}: NumberCounterProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const reduce = useReducedMotionConfig()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)
  const format = (v: number) => Math.round(v).toLocaleString(locale)
  // Written once: from then on, only the animation touches the text.
  const [first] = useState(() => format(paused ? to : 0))

  useLayoutEffect(() => {
    if (paused) return controls.current?.pause()
    if (controls.current) return controls.current.play()
    const write = (v: number) => {
      if (ref.current) ref.current.textContent = format(v)
    }
    // Reduced motion: straight to the final value.
    if (reduce) return write(to)
    controls.current = animate(0, to, { ...transition, delay, onUpdate: write })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])
  useEffect(
    () => () => {
      controls.current?.stop()
      controls.current = undefined
    },
    [],
  )

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="sr-only">{format(to)}</span>
      <span ref={ref} aria-hidden className="text-4xl font-semibold tracking-tight text-fg tabular-nums">
        {first}
      </span>
      <span className="inscription text-fg-subtle">{label}</span>
    </div>
  )
}
