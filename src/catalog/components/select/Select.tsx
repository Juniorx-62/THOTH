import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronsUpDown } from 'lucide-react'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SelectOption {
  value: string
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
}

export interface SelectProps {
  options: SelectOption[]
  value: string | null
  onValueChange: (value: string) => void
  placeholder?: string
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  invalid?: boolean
  className?: string
  id?: string
  'aria-label'?: string
  'aria-describedby'?: string
}

const heights = { sm: 'h-control-sm text-sm', md: 'h-control-md text-sm', lg: 'h-control-lg text-base' }

/**
 * Single-select listbox (WAI-ARIA "select-only combobox" pattern).
 * Keys: ↑ ↓ Home End to move, Enter/Space to choose, Esc to close, type to jump.
 */
export function Select({
  options,
  value,
  onValueChange,
  placeholder = 'Select…',
  size = 'md',
  disabled,
  invalid,
  className,
  id,
  'aria-label': ariaLabel,
  'aria-describedby': describedBy,
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const listId = useId()
  const { anchorRef, floatingRef, style } = useFloating<HTMLButtonElement, HTMLUListElement>(open, {
    side: 'bottom',
    align: 'start',
    matchWidth: true,
  })
  const typeahead = useRef({ text: '', at: 0 })
  const selected = options.find((o) => o.value === value)

  useDismiss(open, () => setOpen(false), [anchorRef, floatingRef])

  useEffect(() => {
    if (!open) return
    const i = options.findIndex((o) => o.value === value)
    setActive(i >= 0 ? i : options.findIndex((o) => !o.disabled))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (open && active >= 0) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, active, listId])

  const move = (from: number, dir: 1 | -1) => {
    for (let i = 1; i <= options.length; i++) {
      const next = (from + dir * i + options.length) % options.length
      if (!options[next].disabled) return next
    }
    return from
  }

  const choose = (i: number) => {
    const opt = options[i]
    if (!opt || opt.disabled) return
    onValueChange(opt.value)
    setOpen(false)
    anchorRef.current?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (disabled) return
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault()
      setOpen(true)
      return
    }
    if (!open) return
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setActive((a) => move(a, 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setActive((a) => move(a, -1))
        break
      case 'Home':
        e.preventDefault()
        setActive(move(-1, 1))
        break
      case 'End':
        e.preventDefault()
        setActive(move(options.length, -1))
        break
      case 'Enter':
      case ' ':
        e.preventDefault()
        choose(active)
        break
      case 'Tab':
        setOpen(false)
        break
      default:
        if (e.key.length === 1 && /\S/.test(e.key)) {
          const now = Date.now()
          const t = typeahead.current
          t.text = now - t.at > 600 ? e.key.toLowerCase() : t.text + e.key.toLowerCase()
          t.at = now
          const i = options.findIndex((o) => !o.disabled && o.label.toLowerCase().startsWith(t.text))
          if (i >= 0) setActive(i)
        }
    }
  }

  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <>
      <button
        ref={anchorRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={onKeyDown}
        className={cx(
          'flex w-full min-w-0 items-center gap-2 rounded-md border border-border-strong bg-surface px-2.5 text-left text-fg shadow-xs',
          'transition-[border-color,box-shadow] duration-150 hover:border-fg-subtle/60',
          'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none',
          'aria-expanded:border-primary aria-invalid:border-error disabled:cursor-not-allowed disabled:opacity-50',
          heights[size],
          className,
        )}
      >
        {selected?.icon && <span className="shrink-0 text-fg-muted [&_svg]:size-4">{selected.icon}</span>}
        <span className={cx('min-w-0 flex-1 truncate', !selected && 'text-fg-subtle')}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
      </button>
      {open &&
        target &&
        createPortal(
          <ul
            ref={floatingRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            style={style}
            className="surface-overlay z-60 max-h-72 animate-scale-in overflow-y-auto rounded-lg p-1 outline-none"
          >
            {options.map((opt, i) => {
              const isSelected = opt.value === value
              return (
                <li
                  key={opt.value}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  onPointerMove={() => !opt.disabled && setActive(i)}
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={() => choose(i)}
                  className={cx(
                    'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg select-none',
                    i === active && 'bg-muted',
                    opt.disabled && 'opacity-40',
                  )}
                >
                  {opt.icon && <span className="shrink-0 text-fg-muted [&_svg]:size-4">{opt.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate">{opt.label}</span>
                    {opt.description && <span className="truncate text-xs text-fg-subtle">{opt.description}</span>}
                  </span>
                  <Check className={cx('size-3.5 shrink-0 text-primary-emphasis', !isSelected && 'invisible')} aria-hidden />
                </li>
              )
            })}
          </ul>,
          target,
        )}
    </>
  )
}
