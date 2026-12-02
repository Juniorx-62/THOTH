import { useId, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDownRight01Icon, ArrowRight02Icon, ArrowUpRight01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type StatTone = 'primary' | 'success' | 'warning' | 'error' | 'info' | 'neutral'

const iconTone: Record<StatTone, string> = {
  primary: 'bg-primary/14 text-primary-emphasis',
  success: 'bg-success/14 text-success',
  warning: 'bg-warning/14 text-warning',
  error: 'bg-error/14 text-error',
  info: 'bg-info/14 text-info',
  neutral: 'bg-muted text-fg-muted',
}

const lineTone: Record<StatTone, string> = {
  primary: 'text-primary',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  info: 'text-info',
  neutral: 'text-fg-subtle',
}

export interface StatDelta {
  /** Relative change in percent, e.g. 12.4 or -3. */
  value: number
  /** Whether going up is good news (revenue) or bad news (churn, errors). */
  goodWhen?: 'up' | 'down'
  /** What the change is compared with, e.g. "vs previous 30 days". */
  label?: string
}

export interface StatCardProps {
  label: ReactNode
  /** Pre-formatted value ("R$ 48.3k", "1,284", "98.2%"). */
  value: ReactNode
  delta?: StatDelta
  /** Recent values for the sparkline, oldest first. */
  series?: number[]
  icon?: ReactNode
  tone?: StatTone
  /** Short supporting line under the value. */
  caption?: ReactNode
  loading?: boolean
  /** Number formatting for the change. Fixed (not the browser default) so server and client render the same text. */
  locale?: string
  className?: string
}

/**
 * KPI card: label, value, change against a comparison period and an optional
 * trend line. The change is always written out — colour only reinforces it —
 * and its colour follows whether the movement is good, not its direction.
 */
export function StatCard({ label, value, delta, series, icon, tone = 'primary', caption, loading, locale = 'pt-BR', className }: StatCardProps) {
  return (
    <article
      aria-busy={loading || undefined}
      className={cx(
        'flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-4 shadow-[var(--shadow-highlight),var(--shadow-xs)]',
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3">
        <h3 className="text-sm text-fg-muted">{label}</h3>
        {icon && (
          <span aria-hidden className={cx('grid size-7 shrink-0 place-items-center rounded-md [&_svg]:size-3.5', iconTone[tone])}>
            {icon}
          </span>
        )}
      </header>

      {loading ? (
        <div aria-label="Carregando" className="flex flex-col gap-2">
          <span className="h-7 w-28 animate-pulse rounded-md bg-muted" />
          <span className="h-4 w-36 animate-pulse rounded bg-muted" />
        </div>
      ) : (
        <div className="flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-2xl font-semibold tracking-tight text-fg tabular-nums [overflow-wrap:anywhere] max-[360px]:text-xl">{value}</p>
            {delta && <DeltaText delta={delta} locale={locale} />}
            {caption && <p className="text-xs text-fg-subtle">{caption}</p>}
          </div>
          {series && series.length > 1 && <Sparkline values={series} className={cx('h-10 w-24 shrink-0', lineTone[tone])} />}
        </div>
      )}
    </article>
  )
}

function DeltaText({ delta, locale }: { delta: StatDelta; locale: string }) {
  const { value, goodWhen = 'up', label } = delta
  const flat = Math.abs(value) < 0.05
  const up = value > 0
  const good = flat ? null : up === (goodWhen === 'up')
  const Icon = flat ? ArrowRight02Icon : up ? ArrowUpRight01Icon : ArrowDownRight01Icon
  const formatted = `${up ? '+' : flat ? '±' : '−'}${Math.abs(value).toLocaleString(locale, { maximumFractionDigits: 1 })}%`
  const spoken = flat ? 'Sem variação' : `${up ? 'Alta de' : 'Queda de'} ${Math.abs(value).toLocaleString(locale, { maximumFractionDigits: 1 })}%`
  return (
    <p className="flex flex-wrap items-center gap-x-1.5 text-xs">
      <span
        className={cx(
          'inline-flex items-center gap-0.5 font-medium tabular-nums',
          good === null ? 'text-fg-muted' : good ? 'text-success' : 'text-error',
        )}
      >
        <HugeiconsIcon icon={Icon} className="size-3.5" aria-hidden />
        <span aria-hidden>{formatted}</span>
        <span className="sr-only">{spoken}</span>
      </span>
      {label && <span className="text-fg-subtle">{label}</span>}
    </p>
  )
}

export interface SparklineProps {
  values: number[]
  className?: string
  /** Describe the trend for screen readers; omit to hide the chart from them. */
  label?: string
}

/** Tiny SVG trend line with a soft area fill, drawn in currentColor. */
export function Sparkline({ values, className, label }: SparklineProps) {
  // useId output contains characters that are awkward inside url(#…).
  const gradient = `spark-${useId().replace(/[^\w-]/g, '')}`
  const w = 100
  const h = 32
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || 1
  const points = values.map((v, i) => [(i / (values.length - 1)) * w, h - 2 - ((v - min) / span) * (h - 4)] as const)
  const line = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ')
  const area = `${line} L${w} ${h} L0 ${h} Z`
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cx('overflow-visible', className)}
    >
      <defs>
        <linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradient})`} />
      <path d={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
