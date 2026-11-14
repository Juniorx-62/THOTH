import { useMemo, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown } from 'lucide-react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface Column<T> {
  key: keyof T & string
  header: string
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  width?: string
  render?: (row: T) => ReactNode
}

export interface DataTableProps<T extends { id: string }> {
  columns: Column<T>[]
  rows: T[]
  caption?: string
  selectable?: boolean
  selected?: string[]
  onSelectedChange?: (ids: string[]) => void
  density?: 'compact' | 'comfortable'
  striped?: boolean
  stickyHeader?: boolean
  emptyMessage?: ReactNode
  className?: string
}

type Sort = { key: string; dir: 'asc' | 'desc' } | null

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

function compare(a: unknown, b: unknown) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return collator.compare(String(a ?? ''), String(b ?? ''))
}

function HeaderCheckbox({ checked, mixed, onChange }: { checked: boolean; mixed: boolean; onChange: () => void }) {
  return (
    <input
      type="checkbox"
      aria-label="Select all rows"
      checked={checked}
      ref={(el) => {
        if (el) el.indeterminate = mixed
      }}
      onChange={onChange}
      className="size-4 cursor-pointer rounded-[5px] accent-primary"
    />
  )
}

export function DataTable<T extends { id: string }>({
  columns,
  rows,
  caption,
  selectable,
  selected = [],
  onSelectedChange,
  density = 'comfortable',
  striped,
  stickyHeader,
  emptyMessage = 'No results.',
  className,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<Sort>(null)

  const sorted = useMemo(() => {
    if (!sort) return rows
    const out = [...rows].sort((a, b) => compare(a[sort.key as keyof T], b[sort.key as keyof T]))
    return sort.dir === 'desc' ? out.reverse() : out
  }, [rows, sort])

  const cycleSort = (key: string) =>
    setSort((s) => (s?.key !== key ? { key, dir: 'asc' } : s.dir === 'asc' ? { key, dir: 'desc' } : null))

  const allSelected = rows.length > 0 && rows.every((r) => selected.includes(r.id))
  const someSelected = !allSelected && rows.some((r) => selected.includes(r.id))
  const toggleAll = () => onSelectedChange?.(allSelected ? [] : rows.map((r) => r.id))
  const toggleRow = (id: string) =>
    onSelectedChange?.(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])

  const pad = density === 'compact' ? 'px-3 py-1.5' : 'px-3 py-2.5'

  return (
    <div className={cx('overflow-auto rounded-xl border border-border bg-surface', className)}>
      <table className="w-full border-collapse text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className={cx('bg-background-subtle', stickyHeader && 'sticky top-0 z-10')}>
          <tr className="border-b border-border">
            {selectable && (
              <th scope="col" className={cx(pad, 'w-10')}>
                <HeaderCheckbox checked={allSelected} mixed={someSelected} onChange={toggleAll} />
              </th>
            )}
            {columns.map((col) => {
              const active = sort?.key === col.key
              const ariaSort = active ? (sort?.dir === 'asc' ? 'ascending' : 'descending') : col.sortable ? 'none' : undefined
              const Icon = !active ? ChevronsUpDown : sort?.dir === 'asc' ? ArrowUp : ArrowDown
              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  style={{ width: col.width }}
                  className={cx(
                    pad,
                    'font-mono text-2xs font-medium tracking-inscription whitespace-nowrap text-fg-subtle uppercase',
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left',
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => cycleSort(col.key)}
                      className={cx(
                        'inline-flex items-center gap-1 rounded-sm uppercase hover:text-fg focus-visible:outline-2 focus-visible:outline-ring',
                        active && 'text-fg',
                        col.align === 'right' && 'flex-row-reverse',
                      )}
                    >
                      {col.header}
                      <Icon className={cx('size-3', !active && 'opacity-50')} aria-hidden />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 && (
            <tr>
              <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-3 py-10 text-center text-fg-muted">
                {emptyMessage}
              </td>
            </tr>
          )}
          {sorted.map((row, i) => {
            const isSel = selected.includes(row.id)
            return (
              <tr
                key={row.id}
                aria-selected={selectable ? isSel : undefined}
                className={cx(
                  'border-b border-border transition-colors last:border-0',
                  isSel ? 'bg-primary/8' : 'hover:bg-muted/50',
                  striped && !isSel && i % 2 === 1 && 'bg-background-subtle/60',
                )}
              >
                {selectable && (
                  <td className={pad}>
                    <input
                      type="checkbox"
                      aria-label={`Select row ${i + 1}`}
                      checked={isSel}
                      onChange={() => toggleRow(row.id)}
                      className="size-4 cursor-pointer accent-primary"
                    />
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cx(
                      pad,
                      'text-fg',
                      col.align === 'right' ? 'text-right tabular-nums' : col.align === 'center' ? 'text-center' : 'text-left',
                    )}
                  >
                    {col.render ? col.render(row) : String(row[col.key] ?? '')}
                  </td>
                ))}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
