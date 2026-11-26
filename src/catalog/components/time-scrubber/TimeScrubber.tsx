import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TimeScrubberProps {
  /** Accessible name, e.g. "Posição do áudio". */
  label: string
  /** Current position in seconds. */
  value: number
  /** Total length in seconds. */
  duration: number
  onValueChange?: (seconds: number) => void
  /** Seconds moved by each arrow key press. */
  step?: number
  /** Show "remaining" instead of the total on the right. */
  showRemaining?: boolean
  disabled?: boolean
  className?: string
}

/** 75 -> "1:15"; 3725 -> "1:02:05". */
export function formatTime(total: number) {
  const s = Math.max(0, Math.floor(total))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

/** Spoken form: "1 minuto e 15 segundos". */
const spoken = (total: number) => {
  const s = Math.max(0, Math.floor(total))
  const m = Math.floor(s / 60)
  const sec = s % 60
  const parts = [m > 0 && `${m} ${m === 1 ? 'minuto' : 'minutos'}`, (sec > 0 || m === 0) && `${sec} ${sec === 1 ? 'segundo' : 'segundos'}`].filter(Boolean)
  return parts.join(' e ')
}

/**
 * Playback position control built on a native range input, so keyboard, touch and screen
 * readers work with no extra code. The filled part is drawn with a scaled bar, and the
 * spoken value is the time ("1 minuto e 15 segundos"), not a bare number.
 */
export function TimeScrubber({ label, value, duration, onValueChange, step = 5, showRemaining = false, disabled = false, className }: TimeScrubberProps) {
  const id = useId()
  const max = Math.max(1, duration)
  const now = Math.min(max, Math.max(0, value))
  const share = (now / max) * 100
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      <div className="relative flex h-6 items-center">
        <span aria-hidden className="absolute inset-x-0 h-1.5 rounded-full bg-muted" />
        <span aria-hidden className="absolute left-0 h-1.5 w-full origin-left rounded-full bg-primary" style={{ transform: `scaleX(${share / 100})` }} />
        <input
          id={id}
          type="range"
          aria-label={label}
          min={0}
          max={max}
          step={step}
          value={now}
          disabled={disabled}
          aria-valuetext={`${spoken(now)} de ${spoken(max)}`}
          onChange={(e) => onValueChange?.(Number(e.target.value))}
          className="peer relative h-6 w-full cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
      </div>
      <div className="flex justify-between text-xs tabular-nums text-fg-muted" aria-hidden>
        <span>{formatTime(now)}</span>
        <span>{showRemaining ? `-${formatTime(max - now)}` : formatTime(max)}</span>
      </div>
    </div>
  )
}
