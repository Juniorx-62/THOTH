import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, Cancel01Icon, FilterIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'
import { isTouchOnly } from '../_shared/focus'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** A facet with more options than this gets its own search box. */
const SEARCH_FROM = 7

export interface FilterOption {
  value: string
  label: string
  /** How many results have this value (shown next to it). */
  count?: number
}

export interface FilterFacet {
  id: string
  label: string
  options: FilterOption[]
  /** Several values at once (default) or just one. */
  multiple?: boolean
  /** Force the search box on or off; by default it appears from 7 options on. */
  searchable?: boolean
}

/** Selected values per facet id: `{ status: ['paid'], city: [] }`. */
export type FilterValue = Record<string, string[]>

export interface FilterBarLabels {
  group: string
  search: string
  clearAll: string
  clearFacet: string
  applied: string
  empty: string
  /** "2 selecionados" on a facet button. */
  selected: (n: number) => string
  /** Name of a chip's remove button. */
  remove: (facet: string, option: string) => string
  /** Text of the live result count. */
  results: (n: number) => string
}

const defaultLabels: FilterBarLabels = {
  group: 'Filtros',
  search: 'Buscar',
  clearAll: 'Limpar filtros',
  clearFacet: 'Limpar seleção',
  applied: 'Filtros aplicados',
  empty: 'Nada encontrado',
  selected: (n) => (n === 1 ? '1 selecionado' : `${n} selecionados`),
  remove: (facet, option) => `Remover filtro ${facet}: ${option}`,
  results: (n) => (n === 0 ? 'Nenhum resultado' : n === 1 ? '1 resultado' : `${n.toLocaleString('pt-BR')} resultados`),
}

export type FilterBarSize = 'sm' | 'md'

export interface FilterBarProps {
  facets: FilterFacet[]
  value?: FilterValue
  defaultValue?: FilterValue
  onValueChange?: (value: FilterValue) => void
  /** Text search shown before the facets. */
  showSearch?: boolean
  search?: string
  defaultSearch?: string
  onSearchChange?: (search: string) => void
  searchPlaceholder?: string
  /** Number of results after filtering; announced politely when it changes. */
  resultCount?: number
  /** Chips with each applied value, each one removable. */
  showChips?: boolean
  size?: FilterBarSize
  disabled?: boolean
  labels?: Partial<FilterBarLabels>
  className?: string
}

const HEIGHT: Record<FilterBarSize, string> = { sm: 'h-control-sm', md: 'h-control-md' }
const TEXT: Record<FilterBarSize, string> = { sm: 'text-xs', md: 'text-sm' }
const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/**
 * Filter bar for lists and tables: a text search, one button per facet
 * (status, city, owner…) that opens a list with counts, chips for what is
 * applied and a "clear all". Results update on every choice.
 */
export function FilterBar({
  facets,
  value,
  defaultValue = {},
  onValueChange,
  showSearch = true,
  search,
  defaultSearch = '',
  onSearchChange,
  searchPlaceholder,
  resultCount,
  showChips = true,
  size = 'md',
  disabled,
  labels: labelsProp,
  className,
}: FilterBarProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const rootRef = useRef<HTMLDivElement>(null)
  const searchId = useId()
  const [ownValue, setOwnValue] = useState<FilterValue>(defaultValue)
  const [ownSearch, setOwnSearch] = useState(defaultSearch)
  const current = value ?? ownValue
  const text = search ?? ownSearch

  const setValue = (next: FilterValue) => {
    if (value === undefined) setOwnValue(next)
    onValueChange?.(next)
  }
  const setText = (next: string) => {
    if (search === undefined) setOwnSearch(next)
    onSearchChange?.(next)
  }

  const applied = facets.flatMap((f) =>
    (current[f.id] ?? []).map((v) => ({ facet: f, option: f.options.find((o) => o.value === v) ?? { value: v, label: v } })),
  )
  const active = applied.length > 0 || text.trim() !== ''

  /** After a chip goes away, focus the chip that took its place (or the facet button). */
  const removeChip = (index: number) => {
    const { facet, option } = applied[index]
    setValue({ ...current, [facet.id]: (current[facet.id] ?? []).filter((v) => v !== option.value) })
    requestAnimationFrame(() => {
      const root = rootRef.current
      if (!root) return
      const chips = root.querySelectorAll<HTMLButtonElement>('[data-chip-remove]')
      const next = chips[Math.min(index, chips.length - 1)] ?? root.querySelector<HTMLButtonElement>(`[data-facet="${facet.id}"]`)
      next?.focus()
    })
  }

  const clearAll = () => {
    setValue(Object.fromEntries(facets.map((f) => [f.id, []])))
    setText('')
    requestAnimationFrame(() => {
      const root = rootRef.current
      ;(root?.querySelector<HTMLElement>('input[type="search"]') ?? root?.querySelector<HTMLElement>('[data-facet]'))?.focus()
    })
  }

  return (
    <div ref={rootRef} role="group" aria-label={labels.group} className={cx('@container flex w-full min-w-0 flex-col gap-2', className)}>
      <div className="flex flex-wrap items-center gap-2">
        {showSearch && (
          <div className="relative w-full @lg:w-56">
            <label htmlFor={searchId} className="sr-only">
              {labels.search}
            </label>
            <HugeiconsIcon icon={Search01Icon} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-subtle" />
            <input
              id={searchId}
              type="search"
              value={text}
              disabled={disabled}
              onChange={(e) => setText(e.target.value)}
              placeholder={searchPlaceholder ?? `${labels.search}…`}
              className={cx(
                'w-full min-w-0 rounded-md border border-border-strong bg-surface pr-2.5 pl-8 text-fg shadow-xs placeholder:text-fg-subtle pointer-coarse:text-base',
                'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
                'disabled:cursor-not-allowed disabled:opacity-50',
                HEIGHT[size],
                TEXT[size],
              )}
            />
          </div>
        )}
        {facets.map((f) => (
          <FacetMenu
            key={f.id}
            facet={f}
            selected={current[f.id] ?? []}
            onChange={(next) => setValue({ ...current, [f.id]: next })}
            size={size}
            disabled={disabled}
            labels={labels}
          />
        ))}
        {active && (
          <button
            type="button"
            disabled={disabled}
            onClick={clearAll}
            className={cx(
              'inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 font-medium text-fg-muted hover:bg-muted hover:text-fg disabled:opacity-50',
              'focus-visible:outline-2 focus-visible:outline-ring',
              HEIGHT[size],
              TEXT[size],
            )}
          >
            <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3.5" />
            {labels.clearAll}
          </button>
        )}
        {resultCount !== undefined && (
          <p aria-live="polite" aria-atomic="true" className="ml-auto shrink-0 text-xs text-fg-muted tabular-nums">
            {labels.results(resultCount)}
          </p>
        )}
      </div>
      {showChips && applied.length > 0 && (
        <ul aria-label={labels.applied} className="flex flex-wrap gap-1.5">
          {applied.map(({ facet, option }, i) => (
            <li
              key={`${facet.id}:${option.value}`}
              className="inline-flex max-w-full min-w-0 items-center gap-1 rounded-full border border-border bg-muted py-0.5 pr-0.5 pl-2.5 text-xs text-fg"
            >
              <span className="min-w-0 truncate">
                <span className="text-fg-muted">{facet.label}:</span> {option.label}
              </span>
              <button
                type="button"
                data-chip-remove
                disabled={disabled}
                aria-label={labels.remove(facet.label, option.label)}
                onClick={() => removeChip(i)}
                className="grid size-5 shrink-0 place-items-center rounded-full text-fg-subtle hover:bg-surface hover:text-fg focus-visible:outline-2 focus-visible:outline-ring pointer-coarse:size-7"
              >
                <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface FacetMenuProps {
  facet: FilterFacet
  selected: string[]
  onChange: (next: string[]) => void
  size: FilterBarSize
  disabled?: boolean
  labels: FilterBarLabels
}

function FacetMenu({ facet, selected, onChange, size, disabled, labels }: FacetMenuProps) {
  const multiple = facet.multiple !== false
  const searchable = facet.searchable ?? facet.options.length >= SEARCH_FROM
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const { anchorRef, floatingRef, style } = useFloating<HTMLButtonElement, HTMLDivElement>(open, { side: 'bottom', align: 'start', offset: 4 })

  const filtered = useMemo(() => {
    const q = normalize(query.trim())
    return q ? facet.options.filter((o) => normalize(o.label).includes(q)) : facet.options
  }, [facet.options, query])

  const close = (focusTrigger: boolean) => {
    setOpen(false)
    setQuery('')
    if (focusTrigger) triggerRef.current?.focus()
  }
  useDismiss(open, (reason) => close(reason === 'escape'), [anchorRef, floatingRef])

  useEffect(() => {
    if (!open) return
    const first = facet.options.findIndex((o) => selected.includes(o.value))
    setActive(Math.max(0, first))
    // No search box focus on touch screens: the on-screen keyboard would cover the list.
    // The panel starts hidden until it is positioned, and hidden elements cannot take focus: wait a frame.
    const frame = requestAnimationFrame(() => {
      if (searchable && !isTouchOnly()) searchRef.current?.focus({ preventScroll: true })
      else listRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open, listId])

  const toggle = (v: string) => {
    if (!multiple) {
      onChange(selected[0] === v ? [] : [v])
      close(true)
      return
    }
    onChange(selected.includes(v) ? selected.filter((x) => x !== v) : [...selected, v])
  }

  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const n = filtered.length
    const inSearch = e.currentTarget === searchRef.current
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => (n ? (a + 1) % n : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (n ? (a - 1 + n) % n : 0))
    } else if (e.key === 'Home' && !inSearch) {
      e.preventDefault()
      setActive(0)
    } else if (e.key === 'End' && !inSearch) {
      e.preventDefault()
      setActive(Math.max(0, n - 1))
    } else if ((e.key === 'Enter' || (e.key === ' ' && !inSearch)) && filtered[active]) {
      e.preventDefault()
      toggle(filtered[active].value)
    } else if (e.key === 'Tab') {
      // Focus back on the facet button before the default Tab (the panel is in a portal), so Tab and
      // Shift+Tab move on from the button and the panel closes instead of leaving focus on the body.
      close(true)
    }
  }

  const first = facet.options.find((o) => o.value === selected[0])
  const summary: ReactNode =
    selected.length === 0 ? null : selected.length === 1 || !multiple ? (first?.label ?? selected[0]) : labels.selected(selected.length)
  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <>
      <button
        ref={(el) => {
          triggerRef.current = el
          anchorRef.current = el
        }}
        type="button"
        data-facet={facet.id}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            setOpen(true)
          }
        }}
        className={cx(
          'inline-flex max-w-full min-w-0 shrink-0 items-center gap-1.5 rounded-md border px-2.5 font-medium shadow-xs transition-colors duration-150',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50',
          selected.length > 0 ? 'border-primary/40 bg-primary/10 text-fg hover:bg-primary/15' : 'border-border-strong bg-surface text-fg hover:bg-muted',
          HEIGHT[size],
          TEXT[size],
        )}
      >
        <HugeiconsIcon icon={FilterIcon} aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
        <span className="shrink-0">{facet.label}</span>
        {summary && (
          <>
            <span aria-hidden className="h-3.5 w-px shrink-0 bg-border-strong" />
            <span className="min-w-0 truncate font-normal text-fg-muted">{summary}</span>
          </>
        )}
        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('size-3.5 shrink-0 text-fg-subtle transition-transform duration-150', open && 'rotate-180')} />
      </button>
      {open &&
        target &&
        createPortal(
          <div
            ref={floatingRef}
            style={style}
            onBlur={(e) => {
              const next = e.relatedTarget as Node | null
              if (next && !floatingRef.current?.contains(next) && next !== triggerRef.current) close(false)
            }}
            className="surface-overlay z-60 flex w-60 max-w-[calc(100vw-1rem)] flex-col rounded-lg motion-safe:animate-scale-in reduced:animate-none"
          >
            {searchable && (
              <div className="relative border-b border-border p-1">
                <HugeiconsIcon icon={Search01Icon} aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-fg-subtle" />
                <input
                  ref={searchRef}
                  role="combobox"
                  aria-label={`${labels.search}: ${facet.label}`}
                  aria-expanded="true"
                  aria-controls={listId}
                  aria-autocomplete="list"
                  aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setActive(0)
                  }}
                  onKeyDown={onKey}
                  placeholder={`${labels.search} ${facet.label.toLowerCase()}`}
                  className="h-control-sm w-full rounded-md bg-transparent pr-2 pl-7 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none pointer-coarse:text-base"
                />
              </div>
            )}
            <ul
              ref={listRef}
              id={listId}
              role="listbox"
              tabIndex={searchable ? -1 : 0}
              aria-label={facet.label}
              aria-multiselectable={multiple || undefined}
              aria-activedescendant={!searchable && filtered[active] ? `${listId}-${active}` : undefined}
              onKeyDown={onKey}
              className="max-h-64 overflow-y-auto overscroll-contain p-1 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
            >
              {filtered.map((o, i) => {
                const on = selected.includes(o.value)
                return (
                  <li
                    key={o.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={on}
                    onPointerDown={(e) => e.preventDefault()}
                    onPointerMove={() => setActive(i)}
                    onClick={() => toggle(o.value)}
                    className={cx(
                      'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm pointer-coarse:py-2.5',
                      i === active && 'bg-muted',
                      o.count === 0 && !on ? 'text-fg-subtle' : 'text-fg',
                    )}
                  >
                    <span
                      aria-hidden
                      className={cx(
                        'grid size-4 shrink-0 place-items-center border transition-colors duration-150',
                        multiple ? 'rounded' : 'rounded-full',
                        on ? 'border-primary bg-primary text-primary-fg' : 'border-border-strong bg-surface',
                      )}
                    >
                      {on && (multiple ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3" strokeWidth={3} /> : <span className="size-1.5 rounded-full bg-current" />)}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{o.label}</span>
                    {o.count !== undefined && <span className="font-mono text-2xs text-fg-subtle tabular-nums">{o.count}</span>}
                  </li>
                )
              })}
              {filtered.length === 0 && <li className="px-2 py-6 text-center text-sm text-fg-subtle">{labels.empty}</li>}
            </ul>
            <div className="flex items-center justify-between gap-2 border-t border-border px-2 py-1.5">
              <span className="text-xs text-fg-muted tabular-nums">{selected.length > 0 ? labels.selected(selected.length) : ''}</span>
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={() => {
                  onChange([])
                  ;(searchable ? searchRef.current : listRef.current)?.focus()
                }}
                className="rounded px-1.5 py-0.5 text-xs font-medium text-fg hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40"
              >
                {labels.clearFacet}
              </button>
            </div>
          </div>,
          target,
        )}
    </>
  )
}
