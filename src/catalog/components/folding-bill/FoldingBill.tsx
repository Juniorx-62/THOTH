import { useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface BillLine {
  label: string
  /** Amount in cents (BRL), so sums never drift. */
  cents: number
  /** Small text under the label. */
  note?: string
}

export interface FoldingBillProps {
  title: string
  lines: BillLine[]
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Text of the total row. */
  totalLabel?: string
  className?: string
}

const brl = (cents: number) => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/**
 * A bill that folds: the total is always visible and the line items unfold on demand. The header is a
 * disclosure button (aria-expanded) tied to the region it opens. The total is the sum of the lines, never a
 * separate number, so it cannot disagree with them. Reduced motion skips the unfolding animation.
 */
export function FoldingBill({ title, lines, open, onOpenChange, totalLabel = 'Total', className }: FoldingBillProps) {
  const id = useId()
  const total = lines.reduce((s, l) => s + l.cents, 0)
  return (
    <section aria-label={title} className={cx('w-full overflow-hidden rounded-xl border border-border bg-surface', className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-lines`}
        onClick={() => onOpenChange(!open)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring pointer-coarse:min-h-11"
      >
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium text-fg">{title}</span>
          <span className="block text-xs text-fg-subtle">
            {lines.length} {lines.length === 1 ? 'item' : 'itens'} · {open ? 'Esconder detalhes' : 'Ver detalhes'}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span className="text-base font-semibold tabular-nums text-fg">{brl(total)}</span>
          <svg viewBox="0 0 24 24" className={cx('size-4 text-fg-subtle transition-transform duration-300 motion-reduce:transition-none', open && 'rotate-180')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 9l6 6 6-6" />
          </svg>
        </span>
      </button>
      <div id={`${id}-lines`} role="region" aria-label={`Itens de ${title}`} className={cx('grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden" inert={!open}>
          <ul className="flex flex-col border-t border-border">
            {lines.map((l) => (
              <li key={l.label} className="flex items-start justify-between gap-3 border-b border-border px-4 py-2.5 last:border-b-0">
                <span className="min-w-0">
                  <span className="block text-sm text-fg">{l.label}</span>
                  {l.note && <span className="block text-xs text-fg-subtle">{l.note}</span>}
                </span>
                <span className={cx('shrink-0 text-sm tabular-nums', l.cents < 0 ? 'text-success' : 'text-fg-muted')}>{brl(l.cents)}</span>
              </li>
            ))}
            <li className="flex justify-between bg-muted/50 px-4 py-2.5 text-sm font-semibold text-fg">
              <span>{totalLabel}</span>
              <span className="tabular-nums">{brl(total)}</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  )
}
