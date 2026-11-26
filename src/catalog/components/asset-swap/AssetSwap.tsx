import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SwapOption {
  id: string
  name: string
}

export interface AssetSwapProps {
  options: SwapOption[]
  from: string
  to: string
  onChange: (next: { from: string; to: string }) => void
  fromLabel?: string
  toLabel?: string
  /** Order changes through the swap button; disable to lock both sides. */
  disabled?: boolean
  className?: string
}

const field =
  'h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 disabled:opacity-50'

/**
 * Two native selects with a button between them that swaps the two choices ("De" and "Para").
 * Choosing the same asset on both sides is prevented: picking the one already on the other
 * side swaps instead, so the pair is never "BRL para BRL". The swap is announced.
 */
export function AssetSwap({ options, from, to, onChange, fromLabel = 'De', toLabel = 'Para', disabled = false, className }: AssetSwapProps) {
  const id = useId()
  const name = (v: string) => options.find((o) => o.id === v)?.name ?? v
  const pick = (side: 'from' | 'to', value: string) => {
    if (side === 'from') onChange(value === to ? { from: value, to: from } : { from: value, to })
    else onChange(value === from ? { from: to, to: value } : { from, to: value })
  }
  return (
    <div className={cx('flex w-full flex-col gap-2', className)}>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-end gap-2">
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-fg-muted">{fromLabel}</span>
          <select id={`${id}-from`} value={from} disabled={disabled} onChange={(e) => pick('from', e.target.value)} className={field}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Trocar: ${name(from)} e ${name(to)}`}
          onClick={() => onChange({ from: to, to: from })}
          className="group grid size-11 place-items-center rounded-full border border-border bg-surface text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
        >
          <svg viewBox="0 0 24 24" className="size-5 transition-transform duration-300 group-active:rotate-180 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M7 4v14m0 0l-3-3m3 3l3-3M17 20V6m0 0l-3 3m3-3l3 3" />
          </svg>
        </button>
        <label className="flex min-w-0 flex-col gap-1">
          <span className="text-xs font-medium text-fg-muted">{toLabel}</span>
          <select id={`${id}-to`} value={to} disabled={disabled} onChange={(e) => pick('to', e.target.value)} className={field}>
            {options.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p aria-live="polite" className="text-xs text-fg-subtle">
        {name(from)} → {name(to)}
      </p>
    </div>
  )
}
