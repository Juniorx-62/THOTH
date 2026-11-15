import { useEffect, useId, useState } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ProgressTone = 'primary' | 'success' | 'warning' | 'error' | 'accent'

const fills: Record<ProgressTone, string> = {
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  accent: 'bg-accent',
}

export interface ProgressProps {
  /** 0–max. Omit for indeterminate. */
  value?: number
  max?: number
  label?: string
  showValue?: boolean
  size?: 'sm' | 'md' | 'lg'
  tone?: ProgressTone
  /**
   * Indeterminate only: render nothing for this many ms, so fast responses
   * never flash a loader. 250 ms is a good default for area loads.
   */
  delay?: number
  className?: string
}

const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2.5' }

export function Progress({ value, max = 100, label, showValue, size = 'md', tone = 'primary', delay = 0, className }: ProgressProps) {
  const id = useId()
  const indeterminate = value === undefined
  const [visible, setVisible] = useState(!indeterminate || delay <= 0)
  useEffect(() => {
    if (!indeterminate || delay <= 0) return setVisible(true)
    setVisible(false)
    const t = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(t)
  }, [indeterminate, delay])
  if (!visible) return null
  const pct = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100))
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      {(label || showValue) && (
        <div className="flex items-baseline justify-between gap-2 text-xs">
          {label && (
            <span id={id} className="font-medium text-fg">
              {label}
            </span>
          )}
          {showValue && !indeterminate && <span className="font-mono text-fg-muted tabular-nums">{Math.round(pct)}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-labelledby={label ? id : undefined}
        aria-label={label ? undefined : 'Progresso'}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cx('relative w-full overflow-hidden rounded-full bg-muted', heights[size])}
      >
        {indeterminate ? (
          <span
            className={cx('absolute inset-y-0 w-1/3 rounded-full', fills[tone])}
            style={{ animation: 'progress-indeterminate 1.3s cubic-bezier(0.65,0,0.35,1) infinite' }}
          />
        ) : (
          <span
            className={cx('block h-full rounded-full transition-[width] duration-500 ease-emphasized', fills[tone])}
            style={{ width: `${pct}%` }}
          />
        )}
        <style>{`@keyframes progress-indeterminate{0%{left:-35%}100%{left:100%}}`}</style>
      </div>
    </div>
  )
}

export interface MeterProps {
  /** Current amount, e.g. storage used. */
  value: number
  min?: number
  max?: number
  label: string
  /** Shown on the right; defaults to the percentage. */
  valueText?: string
  /** Above `high` turns warning; reaching `max` (or above `critical`) turns error. */
  high?: number
  critical?: number
  className?: string
}

/**
 * A measurement within a known range (storage, seats, quota) — not task
 * progress. A native <meter> carries the semantics; the visible bar is drawn
 * on top of it so it looks the same in every browser.
 */
export function Meter({ value, min = 0, max = 100, label, valueText, high, critical, className }: MeterProps) {
  const id = useId()
  const pct = Math.min(100, Math.max(0, ((value - min) / Math.max(1, max - min)) * 100))
  const tone: ProgressTone = value >= (critical ?? max) ? 'error' : high !== undefined && value > high ? 'warning' : 'primary'
  return (
    <div className={cx('flex w-full flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <label htmlFor={id} className="font-medium text-fg">
          {label}
        </label>
        <span className="font-mono text-fg-muted tabular-nums">{valueText ?? `${Math.round(pct)}%`}</span>
      </div>
      <div className="relative">
        <meter id={id} min={min} max={max} value={value} high={high} optimum={min} aria-valuetext={valueText} className="absolute inset-0 size-full opacity-0" />
        <div aria-hidden className={cx('w-full overflow-hidden rounded-full bg-muted', heights.md)}>
          <span className={cx('block h-full rounded-full transition-[width] duration-500 ease-emphasized', fills[tone])} style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  )
}
