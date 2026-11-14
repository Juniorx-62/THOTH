import { useId, useMemo, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { Check, Search, X } from 'lucide-react'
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
  placeholder = 'Search…',
  emptyMessage = 'No matches',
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
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden />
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
          'h-control-md w-full rounded-md border border-border-strong bg-surface pr-8 pl-8 text-sm text-fg shadow-xs placeholder:text-fg-subtle',
          'transition-[border-color,box-shadow] duration-150 focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
      />
      {selected && !disabled && (
        <button
          type="button"
          aria-label="Clear selection"
          onClick={() => {
            onValueChange(null)
            setQuery('')
          }}
          className="absolute top-1/2 right-1.5 grid size-5 -translate-y-1/2 place-items-center rounded text-fg-subtle hover:bg-muted hover:text-fg"
        >
          <X className="size-3.5" aria-hidden />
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
                <Check className={cx('size-3.5 text-primary-emphasis', opt.value !== value && 'invisible')} aria-hidden />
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
                Create “<span className="text-fg">{query.trim()}</span>”
              </li>
            )}
            {count === 0 && <li className="px-2 py-6 text-center text-sm text-fg-subtle">{emptyMessage}</li>}
          </ul>,
          target,
        )}
    </div>
  )
}
