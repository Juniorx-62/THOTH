const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ContextMeterProps {
  /** What is being measured, e.g. "Contexto da conversa". Always the accessible name. */
  label: string
  /** How much is used. */
  used: number
  /** The limit. */
  total: number
  /** Unit written after the numbers, e.g. "tokens". */
  unit?: string
  /** Number of bars the meter is drawn with. */
  segments?: number
  /** From this share of the total (0 to 100) the meter turns to warning. */
  warnAt?: number
  /** From this share it turns to danger. */
  dangerAt?: number
  size?: 'sm' | 'md'
  className?: string
}

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

/**
 * Segmented usage meter (role="meter"): shows how full something is and changes colour
 * near the limit. The state is also written as text, so colour is never the only signal.
 */
export function ContextMeter({ label, used, total, unit = '', segments = 20, warnAt = 70, dangerAt = 90, size = 'md', className }: ContextMeterProps) {
  const share = total > 0 ? Math.min(100, Math.max(0, (used / total) * 100)) : 0
  const lit = Math.round((share / 100) * segments)
  const level = share >= dangerAt ? 'danger' : share >= warnAt ? 'warn' : 'ok'
  const bar = level === 'danger' ? 'bg-error' : level === 'warn' ? 'bg-warning' : 'bg-primary'
  const status = level === 'danger' ? 'Quase no limite' : level === 'warn' ? 'Enchendo' : 'Folga'
  const unitText = unit ? ` ${unit}` : ''
  return (
    <div className={cx('flex w-full flex-col gap-2', className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-fg">{label}</span>
        <span className="tabular-nums text-fg-muted">
          {compact.format(used)} de {compact.format(total)}
          {unitText}
        </span>
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={Math.min(used, total)}
        aria-valuetext={`${Math.round(share)}% usado, ${status.toLowerCase()}`}
        className={cx('flex gap-0.5', size === 'sm' ? 'h-2' : 'h-3')}
      >
        {Array.from({ length: segments }, (_, i) => (
          <span key={i} aria-hidden className={cx('h-full flex-1 rounded-[2px]', i < lit ? bar : 'bg-muted')} />
        ))}
      </div>
      <p className="text-xs text-fg-subtle">
        {Math.round(share)}% usado · {status}
      </p>
    </div>
  )
}
