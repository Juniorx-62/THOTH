import { useEffect, useId, useRef, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotionConfig, useTransform } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Delete02Icon, Tick02Icon } from '@hugeicons/core-free-icons'

export interface HoldToConfirmProps {
  /** Runs once the hold is complete. */
  onConfirm?: () => void
  /** How long to hold, in ms. */
  hold?: number
  /** Wait before the fill starts, in ms. */
  delay?: number
  /** Colour token of the fill: error, warning, primary… */
  tone?: string
  /** How long the confirmation stays before the button is ready again, in ms (0 keeps it). */
  resetAfter?: number
  label?: string
  doneLabel?: string
  className?: string
}

/**
 * For destructive actions: the button fills while it is held, and letting go
 * early cancels (the fill drains). Works with mouse, touch and keyboard (hold
 * Space or Enter). The filled copy of the label is clipped to the progress, so
 * the text changes colour along with the fill. People who cannot hold a key
 * still need another way to confirm (a confirmation dialog, say).
 */
export function HoldToConfirm({
  onConfirm,
  hold = 1500,
  delay = 0,
  tone = 'error',
  resetAfter = 1800,
  label = 'Segure para excluir',
  doneLabel = 'Projeto excluído',
  className = '',
}: HoldToConfirmProps) {
  const reduce = useReducedMotionConfig() ?? false
  const fill = useMotionValue(0) // 0 to 1
  const clip = useTransform(fill, (v) => `inset(0 ${((1 - v) * 100).toFixed(2)}% 0 0)`)
  const [done, setDone] = useState(false)
  const doneRef = useRef(false)
  const run = useRef<ReturnType<typeof animate> | null>(null)
  const hintId = useId()
  const ink = tone === 'primary' ? 'var(--color-primary-fg)' : 'var(--color-background)'
  // The hold is the confirmation itself, so it keeps its time with reduced motion; only the drain and the reset jump.
  const settle = reduce ? { duration: 0 } : { duration: 0.3, ease: [0.2, 0, 0, 1] as const }

  const finish = () => {
    doneRef.current = true
    setDone(true)
    onConfirm?.()
  }
  const start = () => {
    if (doneRef.current) return
    run.current?.stop()
    // Continues from the current fill, so pressing again resumes at the same pace.
    run.current = animate(fill, 1, { duration: (hold / 1000) * (1 - fill.get()), delay: delay / 1000, ease: 'linear', onComplete: finish })
  }
  const cancel = () => {
    if (doneRef.current) return
    run.current?.stop()
    if (fill.get() > 0) run.current = animate(fill, 0, settle)
  }

  useEffect(() => {
    if (!done || !resetAfter) return
    const reset = setTimeout(() => {
      doneRef.current = false
      setDone(false)
      run.current = animate(fill, 0, reduce ? { duration: 0 } : { duration: 0.4, ease: [0.2, 0, 0, 1] })
    }, resetAfter)
    return () => clearTimeout(reset)
  }, [done, fill, resetAfter, reduce])
  useEffect(() => () => run.current?.stop(), [])

  const seconds = (hold / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
  const content = (finished: boolean) => (
    <>
      <HugeiconsIcon icon={finished ? Tick02Icon : Delete02Icon} className="size-4" aria-hidden /> {finished ? doneLabel : label}
    </>
  )

  return (
    <div className={`flex flex-col items-center gap-2.5 ${className}`}>
      <motion.button
        type="button"
        whileTap={reduce ? undefined : { scale: 0.98 }}
        aria-describedby={hintId}
        aria-disabled={done}
        onPointerDown={(e) => e.button === 0 && start()}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        // Keyboard: hold Space or Enter. e.repeat ignores the key's auto-repeat.
        onKeyDown={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          if (!e.repeat) start()
        }}
        onKeyUp={(e) => {
          if (e.key !== ' ' && e.key !== 'Enter') return
          e.preventDefault()
          cancel()
        }}
        onBlur={cancel}
        onContextMenu={(e) => e.preventDefault()} // a long touch does not open the menu
        className="relative h-11 w-[min(260px,80vw)] max-w-full overflow-hidden rounded-xl border border-border-strong bg-surface-elevated text-sm font-medium text-fg shadow-sm select-none [-webkit-touch-callout:none] [touch-action:none] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span className="flex items-center justify-center gap-2">{content(false)}</span>
        <motion.span
          aria-hidden
          className="absolute inset-0 flex items-center justify-center gap-2"
          style={{ clipPath: clip, background: `var(--color-${tone})`, color: ink }}
        >
          {content(done)}
        </motion.span>
      </motion.button>
      <p id={hintId} className="text-center text-xs text-fg-subtle">
        Mantenha pressionado por {seconds} s. Soltar antes cancela.
      </p>
      <span role="status" className="sr-only">
        {done ? doneLabel : ''}
      </span>
    </div>
  )
}
