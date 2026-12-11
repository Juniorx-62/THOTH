import { useId, useRef } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface VolumeControlProps {
  /** Accessible name, e.g. "Volume do player". */
  label?: string
  /** 0 to 100. */
  value: number
  onValueChange: (value: number) => void
  muted: boolean
  onMutedChange: (muted: boolean) => void
  /** Step of the arrow keys, in points. */
  step?: number
  disabled?: boolean
  className?: string
}

function Speaker({ level }: { level: 'off' | 'low' | 'high' }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" stroke="none" />
      {level === 'off' && <path d="M16 9.5l5 5m0-5l-5 5" />}
      {level !== 'off' && <path d="M15.5 9a4 4 0 0 1 0 6" />}
      {level === 'high' && <path d="M18.5 6.5a8 8 0 0 1 0 11" />}
    </svg>
  )
}

/**
 * Volume control: a mute toggle plus a native range input, so keyboard, touch and screen
 * readers work with no extra code. Muting keeps the level, so unmuting returns to it.
 * The speaker icon shows off, low or high, and the percentage is written too. Unmuting
 * after dragging down to 0 goes back to the last level heard, instead of staying silent.
 */
export function VolumeControl({ label = 'Volume', value, onValueChange, muted, onMutedChange, step = 5, disabled = false, className }: VolumeControlProps) {
  const id = useId()
  const shown = muted ? 0 : value
  // Last level above 0, for the speaker button to bring back.
  const lastHeard = useRef(value > 0 ? value : 50)
  if (value > 0) lastHeard.current = value
  const level = shown === 0 ? 'off' : shown < 50 ? 'low' : 'high'
  return (
    <div className={cx('flex w-full items-center gap-3', className)}>
      <button
        type="button"
        aria-pressed={muted}
        aria-label={shown === 0 ? `Ativar o som: ${label}` : `Silenciar: ${label}`}
        disabled={disabled}
        onClick={() => {
          if (shown > 0) return onMutedChange(true)
          if (value === 0) onValueChange(lastHeard.current)
          onMutedChange(false)
        }}
        className="grid size-9 shrink-0 place-items-center rounded-full text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 pointer-coarse:size-11"
      >
        <Speaker level={level} />
      </button>
      <div className="relative flex h-6 min-w-0 flex-1 items-center">
        <span aria-hidden className="absolute inset-x-0 h-1.5 rounded-full bg-muted" />
        {/* Ends at the thumb's centre: the 16 px thumb travels from 8 px to the width minus 8 px. */}
        {shown > 0 && <span aria-hidden className="absolute left-0 h-1.5 rounded-full bg-primary" style={{ width: `calc(${shown}% + ${(0.5 - shown / 100) * 16}px)` }} />}
        <input
          id={id}
          type="range"
          aria-label={label}
          min={0}
          max={100}
          step={step}
          value={shown}
          disabled={disabled}
          aria-valuetext={muted ? 'Mudo' : `${value}%`}
          onChange={(e) => {
            const v = Number(e.target.value)
            onValueChange(v)
            if (muted && v > 0) onMutedChange(false)
          }}
          className="relative h-6 w-full cursor-pointer appearance-none bg-transparent disabled:cursor-not-allowed disabled:opacity-50 [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-sm motion-safe:[&::-moz-range-thumb]:transition-transform motion-safe:[&::-webkit-slider-thumb]:transition-transform hover:[&::-moz-range-thumb]:scale-125 hover:[&::-webkit-slider-thumb]:scale-125 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />
      </div>
      <span aria-hidden className="w-10 shrink-0 text-right text-xs tabular-nums text-fg-muted">
        {muted ? 'Mudo' : `${value}%`}
      </span>
    </div>
  )
}
