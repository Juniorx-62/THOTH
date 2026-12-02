import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface ComboboxOption {
  value: string
  label: string
  hint?: string
}

export interface ComboboxProps {
  options: ComboboxOption[]
  value: string | null
  onValueChange: (value: string | null) => void
  placeholder?: string
  emptyMessage?: string
  /** Let the user add the typed text as a new option. */
  onCreate?: (label: string) => void
  disabled?: boolean
  className?: string
  'aria-label': string
}

/** Editable combobox with list autocomplete (WAI-ARIA combobox pattern). */
export function Combobox({
  options,
  value,
  onValueChange,
  placeholder = 'Buscar…',
  emptyMessage = 'Nada encontrado',
  onCreate,
  disabled,
  className,
  'aria-label': ariaLabel,
}: ComboboxProps) {
  const selected = options.find((o) => o.value === value) ?? null
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()
  const { anchorRef, floatingRef, style } = useFloating<HTMLDivElement, HTMLUListElement>(open, {
    side: 'bottom',
    align: 'start',
    matchWidth: true,
  })
  useDismiss(open, () => setOpen(false), [anchorRef, floatingRef])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) => o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q))
  }, [options, query])

  const canCreate = !!onCreate && query.trim() !== '' && !options.some((o) => o.label.toLowerCase() === query.trim().toLowerCase())
  const count = filtered.length + (canCreate ? 1 : 0)

  const commit = (i: number) => {
    if (i < filtered.length) {
      onValueChange(filtered[i].value)
    } else if (canCreate) {
      onCreate?.(query.trim())
    }
    setQuery('')
    setOpen(false)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) setOpen(true)
      else setActive((a) => (a + 1) % Math.max(1, count))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + count) % Math.max(1, count))
    } else if (e.key === 'Enter' && open && count > 0) {
      e.preventDefault()
      commit(active)
    } else if (e.key === 'Escape') {
      if (open) setOpen(false)
      else if (query) setQuery('')
    }
  }

  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <div ref={anchorRef} className={cx('relative', className)}>
      <HugeiconsIcon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
      <input
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && count > 0 ? `${listId}-${active}` : undefined}
        disabled={disabled}
        value={open ? query : (selected?.label ?? query)}
        placeholder={selected ? selected.label : placeholder}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={cx(
          'h-control-md w-full rounded-md border border-border-strong bg-surface pr-8 pl-8 text-sm text-fg shadow-xs placeholder:text-fg-subtle pointer-coarse:text-base',
          'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
      />
      {selected && !disabled && (
        <button
          type="button"
          aria-label="Limpar seleção"
          onClick={() => {
            onValueChange(null)
            setQuery('')
          }}
          className="absolute top-1/2 right-1.5 grid size-6 pointer-coarse:size-9 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
        </button>
      )}
      {open &&
        target &&
        createPortal(
          <ul
            ref={floatingRef}
            id={listId}
            role="listbox"
            style={style}
            className="surface-overlay z-60 max-h-64 animate-scale-in overflow-y-auto rounded-lg p-1"
          >
            {filtered.map((opt, i) => (
              <li
                key={opt.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={opt.value === value}
                onPointerDown={(e) => e.preventDefault()}
                onPointerMove={() => setActive(i)}
                onClick={() => commit(i)}
                className={cx(
                  'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg',
                  i === active && 'bg-muted',
                )}
              >
                <span className="flex-1 truncate">{opt.label}</span>
                {opt.hint && <span className="text-xs text-fg-subtle">{opt.hint}</span>}
                <HugeiconsIcon icon={Tick02Icon} className={cx('size-3.5 text-primary-emphasis', opt.value !== value && 'invisible')} aria-hidden />
              </li>
            ))}
            {canCreate && (
              <li
                id={`${listId}-${filtered.length}`}
                role="option"
                aria-selected={false}
                onPointerDown={(e) => e.preventDefault()}
                onPointerMove={() => setActive(filtered.length)}
                onClick={() => commit(filtered.length)}
                className={cx(
                  'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg-muted',
                  active === filtered.length && 'bg-muted',
                )}
              >
                Criar “<span className="text-fg">{query.trim()}</span>”
              </li>
            )}
            {count === 0 && <li className="px-2 py-6 text-center text-sm text-fg-subtle">{emptyMessage}</li>}
          </ul>,
          target,
        )}
    </div>
  )
}

export interface MultiComboboxProps {
  options: ComboboxOption[]
  values: string[]
  onValuesChange: (values: string[]) => void
  placeholder?: string
  emptyMessage?: string
  disabled?: boolean
  className?: string
  'aria-label': string
}

/**
 * Multi-select combobox: type to filter, Enter or click toggles an option and
 * keeps the list open, so several can be picked in one pass. The field shows
 * how many are chosen; "Clear" empties the selection.
 */
export function MultiCombobox({
  options,
  values,
  onValuesChange,
  placeholder = 'Filtrar…',
  emptyMessage = 'Nada encontrado',
  disabled,
  className,
  'aria-label': ariaLabel,
}: MultiComboboxProps) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listId = useId()
  const { anchorRef, floatingRef, style } = useFloating<HTMLDivElement, HTMLDivElement>(open, {
    side: 'bottom',
    align: 'start',
    matchWidth: true,
  })
  useDismiss(open, () => setOpen(false), [anchorRef, floatingRef])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter((o) => o.label.toLowerCase().includes(q) || o.hint?.toLowerCase().includes(q)) : options
  }, [options, query])

  const toggle = (v: string) => onValuesChange(values.includes(v) ? values.filter((x) => x !== v) : [...values, v])
  const summary =
    values.length === 0
      ? ''
      : values.length === 1
        ? (options.find((o) => o.value === values[0])?.label ?? values[0])
        : `${values.length} selecionados`

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!open) setOpen(true)
      else setActive((a) => (a + 1) % Math.max(1, filtered.length))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => (a - 1 + filtered.length) % Math.max(1, filtered.length))
    } else if (e.key === 'Enter' && open && filtered[active]) {
      e.preventDefault()
      toggle(filtered[active].value)
    } else if (e.key === 'Escape') {
      if (open) setOpen(false)
      else if (query) setQuery('')
    }
  }

  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <div ref={anchorRef} className={cx('relative', className)}>
      <HugeiconsIcon icon={Search01Icon} className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
      <input
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && filtered.length ? `${listId}-${active}` : undefined}
        aria-describedby={`${listId}-count`}
        disabled={disabled}
        value={open ? query : query || summary}
        placeholder={summary || placeholder}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onKeyDown={onKeyDown}
        className={cx(
          'h-control-md w-full rounded-md border border-border-strong bg-surface pr-12 pl-8 text-sm text-fg shadow-xs placeholder:text-fg-subtle pointer-coarse:text-base',
          'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
          !open && values.length > 0 && 'placeholder:text-fg',
        )}
      />
      <span id={`${listId}-count`} className="sr-only">
        {values.length} {values.length === 1 ? 'selecionado' : 'selecionados'}
      </span>
      {values.length > 0 && (
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded-full bg-primary px-1.5 font-mono text-3xs leading-4 text-primary-fg tabular-nums">
          {values.length}
        </span>
      )}
      {open &&
        target &&
        createPortal(
          <div ref={floatingRef} style={style} className="surface-overlay z-60 flex animate-scale-in flex-col rounded-lg">
            <ul id={listId} role="listbox" aria-multiselectable="true" aria-label={ariaLabel} className="max-h-60 overflow-y-auto p-1">
              {filtered.map((opt, i) => {
                const on = values.includes(opt.value)
                return (
                  <li
                    key={opt.value}
                    id={`${listId}-${i}`}
                    role="option"
                    aria-selected={on}
                    onPointerDown={(e) => e.preventDefault()}
                    onPointerMove={() => setActive(i)}
                    onClick={() => toggle(opt.value)}
                    className={cx('flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg', i === active && 'bg-muted')}
                  >
                    <span
                      aria-hidden
                      className={cx(
                        'grid size-4 shrink-0 place-items-center rounded border transition-colors',
                        on ? 'border-primary bg-primary text-primary-fg' : 'border-border-strong bg-surface',
                      )}
                    >
                      {on && <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3" strokeWidth={3} />}
                    </span>
                    <span className="flex-1 truncate">{opt.label}</span>
                    {opt.hint && <span className="text-xs text-fg-subtle tabular-nums">{opt.hint}</span>}
                  </li>
                )
              })}
              {filtered.length === 0 && <li className="px-2 py-6 text-center text-sm text-fg-subtle">{emptyMessage}</li>}
            </ul>
            <div className="flex items-center justify-between gap-2 border-t border-border px-2 py-1.5 text-xs text-fg-muted">
              <span className="tabular-nums">{values.length} {values.length === 1 ? 'selecionado' : 'selecionados'}</span>
              <button
                type="button"
                disabled={values.length === 0}
                onPointerDown={(e) => e.preventDefault()}
                onClick={() => onValuesChange([])}
                className="rounded px-1.5 py-0.5 font-medium text-fg hover:bg-muted disabled:opacity-40"
              >
                Limpar
              </button>
            </div>
          </div>,
          target,
        )}
    </div>
  )
}
