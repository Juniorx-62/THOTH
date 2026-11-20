import { useMemo, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown02Icon, ArrowUp02Icon, MoreHorizontalIcon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { DropdownMenu } from '../dropdown-menu/DropdownMenu'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface Column<T> {
  key: keyof T & string
  header: string
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  width?: string
  render?: (row: T) => ReactNode
  /** Card layout: show this column as the card title (first line, no label). */
  primary?: boolean
}

export interface RowAction {
  label: string
  icon?: ReactNode
  onSelect: () => void
  destructive?: boolean
  /** Show as an icon button in the row; the rest go into the "…" menu. */
  inline?: boolean
  disabled?: boolean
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
  /** Actions per row — rendered in a column pinned to the right edge. */
  rowActions?: (row: T) => RowAction[]
  /**
   * scroll (default): the table scrolls sideways when it does not fit.
   * cards: below a 36rem container width each row becomes a labelled card.
   */
  layout?: 'scroll' | 'cards'
  className?: string
}

type Sort = { key: string; dir: 'asc' | 'desc' } | null

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

function compare(a: unknown, b: unknown) {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return collator.compare(String(a ?? ''), String(b ?? ''))
}

function HeaderCheckbox({ checked, mixed, onChange }: { checked: boolean; mixed: boolean; onChange: () => void }) {
  // The label around the 16 px box makes a 24 px target (WCAG 2.5.8) without changing the row height.
  return (
    <label className="-m-1 inline-grid size-6 cursor-pointer place-items-center align-middle">
      <input
        type="checkbox"
        aria-label="Selecionar todas as linhas"
        checked={checked}
        ref={(el) => {
          if (el) el.indeterminate = mixed
        }}
        onChange={onChange}
        className="size-4 cursor-pointer rounded-[5px] accent-primary"
      />
    </label>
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
  emptyMessage = 'Nada encontrado.',
  rowActions,
  layout = 'scroll',
  className,
}: DataTableProps<T>) {
  const cards = layout === 'cards'
  // Explicit roles keep table semantics when card mode changes the display type.
  const role = (r: string) => (cards ? r : undefined)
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
  const colCount = columns.length + (selectable ? 1 : 0) + (rowActions ? 1 : 0)
  // Pinned actions column: stays visible while the table scrolls sideways.
  const pinned = 'sticky right-0 shadow-[-1px_0_0_var(--color-border)]'
  // Opaque versions of the row tints, so scrolled cells never show through.
  const pinnedBg = (selected: boolean, stripe: boolean) =>
    selected
      ? 'bg-[color-mix(in_oklab,var(--color-primary)_8%,var(--color-surface))]'
      : cx('group-hover/row:bg-[color-mix(in_oklab,var(--color-muted)_50%,var(--color-surface))]', stripe ? 'bg-[color-mix(in_oklab,var(--color-background-subtle)_60%,var(--color-surface))]' : 'bg-surface')

  return (
    <div className={cx('overflow-auto rounded-xl border border-border bg-surface', cards && '@container', className)}>
      <table role={role('table')} className={cx('w-full border-collapse text-sm', cards && '@max-xl:block')}>
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead role={role('rowgroup')} className={cx('bg-background-subtle', stickyHeader && 'sticky top-0 z-10', cards && '@max-xl:sr-only')}>
          <tr role={role('row')} className="border-b border-border">
            {selectable && (
              <th role={role('columnheader')} scope="col" className={cx(pad, 'w-10')}>
                <HeaderCheckbox checked={allSelected} mixed={someSelected} onChange={toggleAll} />
              </th>
            )}
            {columns.map((col) => {
              const active = sort?.key === col.key
              const ariaSort = active ? (sort?.dir === 'asc' ? 'ascending' : 'descending') : col.sortable ? 'none' : undefined
              const Icon = !active ? UnfoldMoreIcon : sort?.dir === 'asc' ? ArrowUp02Icon : ArrowDown02Icon
              return (
                <th
                  key={col.key}
                  role={role('columnheader')}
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
                        '-my-1 inline-flex min-h-6 items-center gap-1 rounded-sm uppercase hover:text-fg focus-visible:outline-2 focus-visible:outline-ring',
                        active && 'text-fg',
                        col.align === 'right' && 'flex-row-reverse',
                      )}
                    >
                      {col.header}
                      <HugeiconsIcon icon={Icon} className={cx('size-3', !active && 'opacity-50')} aria-hidden />
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              )
            })}
            {rowActions && (
              <th role={role('columnheader')} scope="col" className={cx(pad, 'w-px bg-background-subtle', pinned)}>
                <span className="sr-only">Ações</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody role={role('rowgroup')} className={cx(cards && '@max-xl:flex @max-xl:flex-col @max-xl:gap-2 @max-xl:p-2')}>
          {sorted.length === 0 && (
            <tr role={role('row')} className={cx(cards && '@max-xl:block')}>
              <td role={role('cell')} colSpan={colCount} className={cx('px-3 py-10 text-center text-fg-muted', cards && '@max-xl:block')}>
                {emptyMessage}
              </td>
            </tr>
          )}
          {sorted.map((row, i) => {
            const isSel = selected.includes(row.id)
            return (
              <tr
                key={row.id}
                role={role('row')}
                aria-selected={selectable ? isSel : undefined}
                className={cx(
                  'group/row border-b border-border transition-colors last:border-0',
                  isSel ? 'bg-primary/8' : 'hover:bg-muted/50',
                  striped && !isSel && i % 2 === 1 && 'bg-background-subtle/60',
                  cards && '@max-xl:relative @max-xl:flex @max-xl:flex-col @max-xl:rounded-lg @max-xl:border @max-xl:py-1.5 @max-xl:last:border',
                )}
              >
                {selectable && (
                  <td
                    role={role('cell')}
                    className={cx(pad, cards && '@max-xl:absolute @max-xl:top-1.5 @max-xl:py-2.5', cards && (rowActions ? '@max-xl:right-16' : '@max-xl:right-1'))}
                  >
                    <label className="-m-1 inline-grid size-6 cursor-pointer place-items-center align-middle">
                      <input
                        type="checkbox"
                        aria-label={`Selecionar linha ${i + 1}`}
                        checked={isSel}
                        onChange={() => toggleRow(row.id)}
                        className="size-4 cursor-pointer accent-primary"
                      />
                    </label>
                  </td>
                )}
                {columns.map((col) => (
                  <td
                    key={col.key}
                    role={role('cell')}
                    data-label={col.header}
                    className={cx(
                      pad,
                      'text-fg',
                      col.align === 'right' ? 'text-right tabular-nums' : col.align === 'center' ? 'text-center' : 'text-left',
                      cards &&
                        (col.primary
                          ? '@max-xl:order-first @max-xl:pr-28 @max-xl:text-left'
                          : '@max-xl:flex @max-xl:items-center @max-xl:justify-between @max-xl:gap-4 @max-xl:py-1 @max-xl:text-right @max-xl:before:shrink-0 @max-xl:before:text-xs @max-xl:before:text-fg-subtle @max-xl:before:content-[attr(data-label)]'),
                    )}
                  >
                    {col.render ? col.render(row) : String(row[col.key] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td
                    role={role('cell')}
                    className={cx(
                      pad,
                      'py-0 whitespace-nowrap',
                      pinned,
                      pinnedBg(isSel, !!striped && i % 2 === 1),
                      cards && '@max-xl:absolute @max-xl:top-1.5 @max-xl:right-1 @max-xl:bg-transparent @max-xl:py-1.5 @max-xl:shadow-none',
                    )}
                  >
                    <RowActions actions={rowActions(row)} label={String(row[(columns.find((c) => c.primary) ?? columns[0]).key] ?? row.id)} />
                  </td>
                )}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function RowActions({ actions, label }: { actions: RowAction[]; label: string }) {
  const inline = actions.filter((a) => a.inline)
  const menu = actions.filter((a) => !a.inline)
  const iconButton =
    'grid size-7 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 [&_svg]:size-3.5'
  return (
    <div className="flex items-center justify-end gap-0.5">
      {inline.map((a) => (
        <button
          key={a.label}
          type="button"
          title={a.label}
          aria-label={`${a.label}: ${label}`}
          disabled={a.disabled}
          onClick={a.onSelect}
          className={cx(iconButton, a.destructive && 'hover:bg-error/12 hover:text-error')}
        >
          {a.icon}
        </button>
      ))}
      {menu.length > 0 && (
        <DropdownMenu
          align="end"
          items={menu.map((a) => ({ label: a.label, icon: a.icon, onSelect: a.onSelect, destructive: a.destructive, disabled: a.disabled }))}
        >
          <button type="button" aria-label={`Mais ações: ${label}`} className={iconButton}>
            <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
          </button>
        </DropdownMenu>
      )}
    </div>
  )
}
