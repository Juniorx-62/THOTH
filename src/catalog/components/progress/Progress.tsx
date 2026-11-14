import { useId } from 'react'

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
  className?: string
}

const heights = { sm: 'h-1', md: 'h-1.5', lg: 'h-2.5' }

export function Progress({ value, max = 100, label, showValue, size = 'md', tone = 'primary', className }: ProgressProps) {
  const id = useId()
  const indeterminate = value === undefined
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
        aria-label={label ? undefined : 'Progress'}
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
