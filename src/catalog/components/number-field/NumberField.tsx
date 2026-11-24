import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, MinusSignIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface NumberFieldProps {
  label: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  /** Digits after the decimal point. */
  decimals?: number
  /** Unit shown after the number, e.g. "GB" or "%". */
  suffix?: string
  hint?: string
  disabled?: boolean
  className?: string
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * Number input as a spinbutton: type freely (committed on blur or Enter),
 * ↑/↓ step, Shift or PageUp/PageDown for ×10, Home/End jump to the limits,
 * and −/+ buttons that repeat while held.
 */
export function NumberField({
  label,
  value,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  decimals = 0,
  suffix,
  hint,
  disabled,
  className,
}: NumberFieldProps) {
  const id = useId()
  const format = (n: number) => n.toFixed(decimals).replace('.', ',')
  const [draft, setDraft] = useState(format(value))
  const repeat = useRef<{ timeout?: ReturnType<typeof setTimeout>; interval?: ReturnType<typeof setInterval> }>({})
  const latest = useRef(value)
  latest.current = value

  useEffect(() => setDraft(format(value)), [value, decimals]) // eslint-disable-line react-hooks/exhaustive-deps

  const commit = (n: number) => {
    const next = clamp(Number(n.toFixed(decimals)), min, max)
    onValueChange(next)
    setDraft(format(next))
  }
  const nudge = (times: number) => commit(latest.current + times * step)

  const stopRepeat = () => {
    clearTimeout(repeat.current.timeout)
    clearInterval(repeat.current.interval)
  }
  useEffect(() => stopRepeat, [])
  const startRepeat = (dir: 1 | -1) => {
    nudge(dir)
    repeat.current.timeout = setTimeout(() => {
      repeat.current.interval = setInterval(() => nudge(dir), 60)
    }, 400)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const big = e.shiftKey ? 10 : 1
    if (e.key === 'ArrowUp') nudge(big)
    else if (e.key === 'ArrowDown') nudge(-big)
    else if (e.key === 'PageUp') nudge(10)
    else if (e.key === 'PageDown') nudge(-10)
    else if (e.key === 'Home' && Number.isFinite(min)) commit(min)
    else if (e.key === 'End' && Number.isFinite(max)) commit(max)
    else if (e.key === 'Enter') {
      const n = Number(draft.replace(',', '.'))
      commit(Number.isNaN(n) ? value : n)
    } else return
    e.preventDefault()
  }

  const button =
    'grid h-full w-9 pointer-coarse:w-11 shrink-0 place-items-center text-fg-muted transition-colors hover:bg-muted hover:text-fg disabled:pointer-events-none disabled:opacity-35'

  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div
        className={cx(
          'flex h-control-md items-stretch overflow-hidden rounded-md border border-border-strong bg-background focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30',
          disabled && 'opacity-50',
        )}
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Diminuir ${label}`}
          disabled={disabled || value <= min}
          onPointerDown={() => startRepeat(-1)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          className={cx(button, 'border-r border-border')}
        >
          <HugeiconsIcon icon={MinusSignIcon} className="size-3.5" aria-hidden />
        </button>
        <div className="flex min-w-0 flex-1 items-center justify-center gap-1 px-2">
          <input
            id={id}
            role="spinbutton"
            inputMode={decimals ? 'decimal' : 'numeric'}
            aria-valuenow={value}
            aria-valuemin={Number.isFinite(min) ? min : undefined}
            aria-valuemax={Number.isFinite(max) ? max : undefined}
            aria-valuetext={suffix ? `${format(value)} ${suffix}` : undefined}
            aria-describedby={hint ? `${id}-hint` : undefined}
            value={draft}
            disabled={disabled}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={() => {
              const n = Number(draft.replace(',', '.'))
              commit(Number.isNaN(n) ? value : n)
            }}
            onKeyDown={onKeyDown}
            className="w-full min-w-0 bg-transparent text-center text-sm text-fg tabular-nums outline-none pointer-coarse:text-base"
          />
          {suffix && <span className="shrink-0 text-sm text-fg-subtle pointer-coarse:text-base">{suffix}</span>}
        </div>
        <button
          type="button"
          tabIndex={-1}
          aria-label={`Aumentar ${label}`}
          disabled={disabled || value >= max}
          onPointerDown={() => startRepeat(1)}
          onPointerUp={stopRepeat}
          onPointerLeave={stopRepeat}
          className={cx(button, 'border-l border-border')}
        >
          <HugeiconsIcon icon={Add01Icon} className="size-3.5" aria-hidden />
        </button>
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-fg-subtle">
          {hint}
        </p>
      )}
    </div>
  )
}
