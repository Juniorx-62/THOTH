import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SlideConfirmProps {
  /** Text on the track while idle, e.g. "Deslize para pagar". */
  label?: string
  /** Text shown after confirming. */
  doneLabel?: string
  /** Called once, when the handle reaches the end (or Enter is pressed on it). */
  onConfirm?: () => void
  /** After confirming, the handle stays at the end until `confirmed` goes back to false. */
  confirmed?: boolean
  disabled?: boolean
  /** How far (0 to 100) the handle must go before releasing confirms. */
  threshold?: number
  size?: 'sm' | 'md' | 'lg'
  tone?: 'primary' | 'danger'
  className?: string
}

const sizes = { sm: 40, md: 48, lg: 56 }

/**
 * Slide-to-confirm for actions that should not happen by accident. The handle is a
 * slider (one Tab stop): drag it, or use the arrow keys, Home/End; Enter confirms
 * directly so the action never depends on a pointer.
 */
export function SlideConfirm({
  label = 'Deslize para confirmar',
  doneLabel = 'Confirmado',
  onConfirm,
  confirmed = false,
  disabled = false,
  threshold = 90,
  size = 'md',
  tone = 'primary',
  className,
}: SlideConfirmProps) {
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ startX: number; startPct: number } | null>(null)
  const [pct, setPct] = useState(0)
  const [dragging, setDragging] = useState(false)
  const h = sizes[size]
  const value = confirmed ? 100 : pct

  // Going back to "not confirmed" (the parent resets it) also puts the handle back at the start.
  useEffect(() => {
    if (!confirmed) setPct(0)
  }, [confirmed])

  const finish = () => {
    setPct(100)
    onConfirm?.()
  }
  const room = () => Math.max(1, (track.current?.clientWidth ?? 1) - h)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (disabled || confirmed) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startX: e.clientX, startPct: pct }
    setDragging(true)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const next = drag.current.startPct + ((e.clientX - drag.current.startX) / room()) * 100
    setPct(Math.min(100, Math.max(0, next)))
  }
  const onPointerUp = () => {
    if (!drag.current) return
    drag.current = null
    setDragging(false)
    if (pct >= threshold) finish()
    else setPct(0)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled || confirmed) return
    const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 10 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -10 : 0
    if (step) {
      e.preventDefault()
      const next = Math.min(100, Math.max(0, pct + step))
      if (next >= 100) finish()
      else setPct(next)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setPct(0)
    } else if (e.key === 'End' || e.key === 'Enter') {
      e.preventDefault()
      finish()
    }
  }

  const fill = tone === 'danger' ? 'bg-error' : 'bg-primary'
  return (
    <div
      ref={track}
      className={cx(
        'relative w-full touch-none overflow-hidden rounded-full border border-border bg-muted select-none',
        disabled && 'opacity-50',
        className,
      )}
      style={{ height: h }}
    >
      <span
        aria-hidden
        className={cx('absolute inset-y-0 left-0 origin-left opacity-20', fill, !dragging && 'transition-transform duration-200 motion-reduce:transition-none')}
        style={{ width: '100%', transform: `scaleX(${value / 100})` }}
      />
      <span aria-hidden className="absolute inset-0 grid place-items-center px-14 text-sm font-medium text-fg-muted">
        {confirmed ? doneLabel : label}
      </span>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(value)}
        aria-valuetext={confirmed ? doneLabel : `${Math.round(value)}%`}
        aria-disabled={disabled || undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className={cx(
          'absolute top-0 left-0 grid cursor-grab place-items-center rounded-full text-primary-fg shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing',
          fill,
          !dragging && 'transition-transform duration-200 motion-reduce:transition-none',
        )}
        style={{ width: h, height: h, transform: `translateX(${(value / 100) * room()}px)` }}
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          {confirmed ? <path d="M5 12.5l4.5 4.5L19 7.5" /> : <path d="M9 6l6 6-6 6" />}
        </svg>
      </div>
    </div>
  )
}
