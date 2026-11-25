import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface HoldButtonProps {
  /** Text of the button at rest. */
  children: ReactNode
  /** Called once, when the hold reaches the end. */
  onConfirm: () => void
  /** How long to hold, in ms. */
  duration?: number
  /** Text while holding. */
  holdingLabel?: string
  /** Text after confirming. */
  doneLabel?: string
  /** Colour of the fill. */
  tone?: 'primary' | 'danger'
  disabled?: boolean
  className?: string
}

/**
 * A button that asks for a deliberate hold instead of a confirmation dialog:
 * press and hold (mouse, touch, or Space or Enter) and a fill runs across it;
 * letting go early cancels and the fill drains back. Meant for actions that
 * are destructive or hard to undo. Reaching the end calls `onConfirm` once,
 * and the button stays "done" until it is pressed again after a short pause.
 */
export function HoldButton({ children, onConfirm, duration = 1200, holdingLabel = 'Segure…', doneLabel = 'Pronto', tone = 'danger', disabled, className }: HoldButtonProps) {
  const [progress, setProgress] = useState(0)
  const [state, setState] = useState<'idle' | 'holding' | 'done'>('idle')
  const raf = useRef(0)
  const start = useRef(0)
  const from = useRef(0)
  const live = useRef<'idle' | 'holding' | 'done'>('idle')
  const progressRef = useRef(0)
  progressRef.current = progress
  const set = (s: 'idle' | 'holding' | 'done') => {
    live.current = s
    setState(s)
  }

  const stop = useCallback(() => cancelAnimationFrame(raf.current), [])
  useEffect(() => stop, [stop])

  const begin = () => {
    if (disabled || live.current === 'holding') return
    set('holding')
    stop()
    start.current = performance.now()
    from.current = progress >= 1 ? 0 : progress
    const tick = (now: number) => {
      const p = Math.min(1, from.current + (now - start.current) / duration)
      setProgress(p)
      if (p >= 1) {
        set('done')
        onConfirm()
        setTimeout(() => {
          if (live.current === 'done') {
            setProgress(0)
            set('idle')
          }
        }, 1500)
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const release = () => {
    if (live.current !== 'holding') return
    stop()
    set('idle')
    // Drain back faster than it filled.
    const t0 = performance.now()
    const p0 = progressRef.current
    const drain = (now: number) => {
      if (live.current !== 'idle') return
      const p = Math.max(0, p0 - (now - t0) / (duration / 3))
      setProgress(p)
      if (p > 0) raf.current = requestAnimationFrame(drain)
    }
    raf.current = requestAnimationFrame(drain)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault()
      begin()
    }
  }
  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') release()
  }

  const fill = tone === 'danger' ? 'bg-danger' : 'bg-primary'
  return (
    <button
      type="button"
      disabled={disabled}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        begin()
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onBlur={release}
      onContextMenu={(e) => e.preventDefault()}
      className={cx(
        'relative isolate inline-flex h-10 pointer-coarse:h-11 min-w-44 touch-none items-center justify-center overflow-hidden rounded-lg border px-4 text-sm font-medium outline-none select-none',
        tone === 'danger' ? 'border-danger/40 text-danger' : 'border-primary/40 text-primary-emphasis',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
        className,
      )}
    >
      <span aria-hidden className={cx('absolute inset-y-0 left-0 -z-10 opacity-25', fill)} style={{ width: `${progress * 100}%` }} />
      <span>{state === 'done' ? doneLabel : state === 'holding' ? holdingLabel : children}</span>
      <span role="status" className="sr-only">
        {state === 'done' ? doneLabel : state === 'holding' ? holdingLabel : ''}
      </span>
    </button>
  )
}
