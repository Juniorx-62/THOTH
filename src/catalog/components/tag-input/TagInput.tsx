import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TagOption {
  value: string
  label: string
  description?: string
  /** Leading visual, e.g. an avatar. */
  media?: ReactNode
}

export interface TagInputProps {
  label: string
  value: string[]
  onValueChange: (value: string[]) => void
  /** Suggestions shown while typing. */
  options?: TagOption[]
  /** Accept values that are not in the options (free tags). */
  allowCustom?: boolean
  max?: number
  placeholder?: string
  hint?: string
  className?: string
}

/**
 * Multi-value input with chips: type to filter suggestions (↑/↓, Enter),
 * Enter or comma adds a free tag, Backspace on an empty field removes the
 * last chip, and every chip has its own remove button.
 */
export function TagInput({ label, value, onValueChange, options = [], allowCustom = true, max, placeholder = 'Adicionar…', hint, className }: TagInputProps) {
  const id = useId()
  const listId = `${id}-list`
  const inputRef = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const full = max !== undefined && value.length >= max

  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options])
  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    return options.filter((o) => !value.includes(o.value) && (!q || `${o.label} ${o.description ?? ''}`.toLowerCase().includes(q))).slice(0, 6)
  }, [options, value, query])

  const add = (v: string) => {
    const tag = v.trim()
    if (!tag || value.includes(tag) || full) return
    onValueChange([...value, tag])
    setQuery('')
    setActive(0)
  }
  const remove = (v: string) => {
    onValueChange(value.filter((x) => x !== v))
    inputRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    const showing = open && suggestions.length > 0
    if (e.key === 'ArrowDown' && suggestions.length) {
      e.preventDefault()
      setOpen(true)
      setActive((a) => (a + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp' && suggestions.length) {
      e.preventDefault()
      setActive((a) => (a - 1 + suggestions.length) % suggestions.length)
    } else if (e.key === 'Enter' || (e.key === ',' && allowCustom)) {
      if (showing && e.key === 'Enter') {
        e.preventDefault()
        add(suggestions[active].value)
      } else if (allowCustom && query.trim()) {
        e.preventDefault()
        add(query)
      }
    } else if (e.key === 'Backspace' && !query && value.length) {
      onValueChange(value.slice(0, -1))
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showList = open && !full && suggestions.length > 0

  return (
    <div className={cx('relative flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-fg">
        {label}
      </label>
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-control-md flex-wrap items-center gap-1.5 rounded-md border border-border-strong bg-background px-1.5 py-1 focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30"
      >
        <ul aria-label={`${label}: ${value.length} ${value.length === 1 ? 'selecionado' : 'selecionados'}`} className="contents">
          {value.map((v) => {
            const o = byValue.get(v)
            return (
              <li key={v} className="flex h-6 pointer-coarse:h-9 items-center gap-1 rounded-md bg-muted pr-0.5 pl-1.5 text-xs text-fg">
                {o?.media && <span aria-hidden className="-ml-1 flex [&>*]:size-4">{o.media}</span>}
                {o?.label ?? v}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    remove(v)
                  }}
                  aria-label={`Remover ${o?.label ?? v}`}
                  className="grid size-6 pointer-coarse:size-9 place-items-center rounded text-fg-subtle hover:bg-border-strong hover:text-fg"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3" aria-hidden />
                </button>
              </li>
            )
          })}
        </ul>
        <input
          ref={inputRef}
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showList ? `${listId}-${active}` : undefined}
          aria-describedby={hint || max ? `${id}-hint` : undefined}
          value={query}
          disabled={full}
          placeholder={full ? `Limite de ${max} atingido` : value.length ? '' : placeholder}
          onChange={(e) => {
            setQuery(e.target.value.replace(/,/g, allowCustom ? '' : ','))
            setOpen(true)
            setActive(0)
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={onKeyDown}
          className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm text-fg outline-none placeholder:text-fg-subtle disabled:cursor-not-allowed pointer-coarse:text-base"
        />
      </div>
      {showList && (
        <ul
          id={listId}
          role="listbox"
          aria-label={`Sugestões para ${label}`}
          className="absolute top-full right-0 left-0 z-20 mt-1 flex flex-col gap-0.5 rounded-lg border border-border-strong bg-surface-overlay p-1 shadow-lg"
        >
          {suggestions.map((o, i) => (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => add(o.value)}
              onPointerMove={() => setActive(i)}
              className={cx('flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm', i === active ? 'bg-muted text-fg' : 'text-fg-muted')}
            >
              {o.media && <span aria-hidden className="flex">{o.media}</span>}
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-fg">{o.label}</span>
                {o.description && <span className="truncate text-xs text-fg-subtle">{o.description}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {(hint || max) && (
        <p id={`${id}-hint`} className="text-xs text-fg-subtle">
          {hint}
          {hint && max ? ' · ' : ''}
          {max ? `${value.length} de ${max}` : ''}
        </p>
      )}
    </div>
  )
}
