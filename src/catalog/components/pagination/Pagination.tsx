import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Pages shown on each side of the current one. */
  siblings?: number
  variant?: 'numbered' | 'simple'
  size?: 'sm' | 'md'
  className?: string
}

/** Page list with first/last anchors and ellipses: 1 … 4 5 [6] 7 8 … 20 */
export function pageRange(page: number, count: number, siblings: number): Array<number | 'gap'> {
  const total = siblings * 2 + 5
  if (count <= total) return Array.from({ length: count }, (_, i) => i + 1)
  const left = Math.max(page - siblings, 2)
  const right = Math.min(page + siblings, count - 1)
  const out: Array<number | 'gap'> = [1]
  if (left > 2) out.push('gap')
  for (let p = left; p <= right; p++) out.push(p)
  if (right < count - 1) out.push('gap')
  out.push(count)
  return out
}

export function Pagination({
  page,
  pageCount,
  onPageChange,
  siblings = 1,
  variant = 'numbered',
  size = 'md',
  className,
}: PaginationProps) {
  const cell = cx(
    'inline-grid place-items-center rounded-md font-medium tabular-nums transition-colors',
    'outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
    size === 'sm' ? 'h-control-sm min-w-control-sm px-1.5 text-xs' : 'h-control-md min-w-control-md px-2 text-sm',
  )
  const go = (p: number) => onPageChange(Math.min(pageCount, Math.max(1, p)))

  return (
    <nav aria-label="Paginação" className={cx('flex items-center gap-1', className)}>
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="Página anterior"
        className={cx(cell, 'gap-1 text-fg-muted hover:bg-muted hover:text-fg')}
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-4" aria-hidden />
      </button>
      {variant === 'simple' ? (
        <span className="px-2 text-sm text-fg-muted tabular-nums" aria-live="polite">
          Página <span className="text-fg">{page}</span> de {pageCount}
        </span>
      ) : (
        pageRange(page, pageCount, siblings).map((p, i) =>
          p === 'gap' ? (
            <span key={`gap-${i}`} aria-hidden className="w-6 text-center text-fg-subtle">
              …
            </span>
          ) : (
            <button
              key={p}
              type="button"
              onClick={() => go(p)}
              aria-label={`Página ${p}`}
              aria-current={p === page ? 'page' : undefined}
              className={cx(
                cell,
                p === page ? 'border border-border-strong bg-surface-elevated text-fg shadow-xs' : 'text-fg-muted hover:bg-muted hover:text-fg',
              )}
            >
              {p}
            </button>
          ),
        )
      )}
      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= pageCount}
        aria-label="Próxima página"
        className={cx(cell, 'text-fg-muted hover:bg-muted hover:text-fg')}
      >
        <HugeiconsIcon icon={ArrowRight01Icon} className="size-4" aria-hidden />
      </button>
    </nav>
  )
}
