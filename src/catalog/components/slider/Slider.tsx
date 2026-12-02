import { useId, type CSSProperties } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SliderProps {
  label: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Formats the value for the readout and screen readers. */
  format?: (value: number) => string
  /** Labelled stops under the track, e.g. [{ value: 0, label: 'Off' }]. */
  marks?: Array<{ value: number; label: string }>
  disabled?: boolean
  className?: string
}

/**
 * A native range input with a filled track, a live readout and optional
 * marks. Keyboard, touch and screen-reader behaviour come from the platform.
 */
export function Slider({ label, value, onValueChange, min = 0, max = 100, step = 1, format = String, marks, disabled, className }: SliderProps) {
  const id = useId()
  const pct = ((value - min) / (max - min || 1)) * 100
  return (
    <div className={cx('flex flex-col gap-2', disabled && 'opacity-50', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
        <output htmlFor={id} className="font-mono text-sm text-fg-muted tabular-nums">
          {format(value)}
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-valuetext={format(value)}
        onChange={(e) => onValueChange(Number(e.target.value))}
        style={{ '--pct': `${pct}%` } as CSSProperties}
        className={cx(
          'h-5 w-full cursor-pointer appearance-none bg-transparent pointer-coarse:h-9 disabled:cursor-not-allowed',
          'focus-visible:outline-none [&:focus-visible::-webkit-slider-thumb]:ring-4 [&:focus-visible::-webkit-slider-thumb]:ring-ring/40 [&:focus-visible::-moz-range-thumb]:ring-4 [&:focus-visible::-moz-range-thumb]:ring-ring/40',
          '[&::-webkit-slider-runnable-track]:h-1.5 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,var(--color-primary)_var(--pct),var(--color-muted)_var(--pct))]',
          '[&::-moz-range-track]:h-1.5 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-muted [&::-moz-range-progress]:h-1.5 [&::-moz-range-progress]:rounded-full [&::-moz-range-progress]:bg-primary',
          '[&::-webkit-slider-thumb]:-mt-[5px] [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-surface-elevated [&::-webkit-slider-thumb]:shadow-sm [&::-webkit-slider-thumb]:transition-transform [&:active::-webkit-slider-thumb]:scale-110',
          '[&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-surface-elevated',
        )}
      />
      {marks && (
        <div aria-hidden className="relative h-4 text-2xs text-fg-subtle">
          {marks.map((m) => {
            const left = ((m.value - min) / (max - min || 1)) * 100
            return (
              <span
                key={m.value}
                className="absolute top-0 -translate-x-1/2 whitespace-nowrap first:translate-x-0 last:-translate-x-full"
                style={{ left: `${left}%` }}
              >
                {m.label}
              </span>
            )
          })}
        </div>
      )}
    </div>
  )
}
