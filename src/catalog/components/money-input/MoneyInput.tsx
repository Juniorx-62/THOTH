import { useId, type KeyboardEvent } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface MoneyInputProps {
  label: string
  /** Amount in cents — money is never a float. */
  cents: number
  onCentsChange: (cents: number) => void
  currency?: string
  locale?: string
  min?: number
  max?: number
  /** Flat fee in cents, shown with what is left after it. */
  fee?: number
  /** Show a "Use maximum" shortcut (requires max). */
  maxLabel?: string
  className?: string
}

/**
 * Large amount input that types like a cash register — digits push in from
 * the right ("1", "12", "123" → 0.01, 0.12, 1.23), so there is never a
 * decimal separator to get wrong. Limits and the fee are spelled out live.
 */
export function MoneyInput({ label, cents, onCentsChange, currency = 'BRL', locale = 'pt-BR', min = 0, max, fee, maxLabel = 'Usar o máximo', className }: MoneyInputProps) {
  const id = useId()
  const fmt = new Intl.NumberFormat(locale, { style: 'currency', currency })
  const parts = fmt.formatToParts(0)
  const symbol = parts.find((p) => p.type === 'currency')?.value ?? currency
  const number = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(cents / 100)

  const tooLow = cents > 0 && cents < min
  const tooHigh = max !== undefined && cents > max
  const message = tooHigh
    ? `O máximo é ${fmt.format(max! / 100)}.`
    : tooLow
      ? `O mínimo é ${fmt.format(min / 100)}.`
      : fee !== undefined && cents > 0
        ? `Tarifa de ${fmt.format(fee / 100)} · você recebe ${fmt.format(Math.max(0, cents - fee) / 100)}`
        : max !== undefined
          ? `Disponível: ${fmt.format(max / 100)}`
          : ''

  // Works with every keyboard (virtual ones send no key codes): the displayed
  // value is all digits, so the new digit string *is* the amount in cents.
  const onChange = (raw: string) => {
    const next = Number(raw.replace(/\D/g, '') || 0)
    if (next <= 99_999_999_99) onCentsChange(next)
  }
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Delete' || (e.key === 'Escape' && cents)) {
      e.preventDefault()
      onCentsChange(0)
    }
  }

  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
        {max !== undefined && (
          <button type="button" onClick={() => onCentsChange(max)} className="text-xs font-medium text-primary-emphasis hover:underline pointer-coarse:py-2.5">
            {maxLabel}
          </button>
        )}
      </div>
      <div
        className={cx(
          'flex items-baseline gap-2 rounded-xl border bg-background px-4 py-3 focus-within:ring-2',
          tooLow || tooHigh ? 'border-error focus-within:ring-error/25' : 'border-border-strong focus-within:border-ring focus-within:ring-ring/30',
        )}
      >
        <span className="text-xl font-medium text-fg-subtle" aria-hidden>
          {symbol}
        </span>
        <input
          id={id}
          inputMode="numeric"
          value={number}
          onKeyDown={onKeyDown}
          onChange={(e) => onChange(e.target.value)}
          // Paste "1,234.56" or "1234": keep the digits, treat the last two as cents when a separator was present.
          onPaste={(e) => {
            e.preventDefault()
            const text = e.clipboardData.getData('text')
            const digits = text.replace(/\D/g, '')
            if (!digits) return
            onCentsChange(/[.,]\d{1,2}$/.test(text) ? Number(digits) * (/[.,]\d$/.test(text) ? 10 : 1) : Number(digits) * 100)
          }}
          aria-invalid={tooLow || tooHigh || undefined}
          aria-describedby={`${id}-msg`}
          aria-label={`${label} em ${currency}`}
          className="min-w-0 flex-1 bg-transparent text-3xl font-semibold tracking-tight text-fg tabular-nums caret-primary outline-none"
        />
      </div>
      <p id={`${id}-msg`} aria-live="polite" className={cx('min-h-4 text-xs', tooLow || tooHigh ? 'text-error' : 'text-fg-subtle')}>
        {message}
      </p>
    </div>
  )
}
