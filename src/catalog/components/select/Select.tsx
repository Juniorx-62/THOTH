import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { Tick02Icon, UnfoldMoreIcon } from '@hugeicons/core-free-icons'
import { portalTarget, useDismiss, useFloating } from '../_shared/floating'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SelectOption {
  value: string
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
  /** Options sharing a group are listed together under its heading. */
  group?: string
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
 * Keys: ↑ ↓ Home End to move, Enter/Space to choose, Esc to close.
 * Typing jumps by label — while open it moves the highlight, while closed it
 * changes the value directly, like a native <select>. Repeating one letter
 * cycles through the options that start with it.
 */
export function Select({
  options,
  value,
  onValueChange,
  placeholder = 'Selecione…',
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

  // Consecutive options with the same group render under one heading.
  const sections: Array<{ group?: string; items: Array<{ opt: SelectOption; i: number }> }> = []
  options.forEach((opt, i) => {
    const last = sections[sections.length - 1]
    if (last && last.group === opt.group) last.items.push({ opt, i })
    else sections.push({ group: opt.group, items: [{ opt, i }] })
  })

  /** Next enabled option whose label starts with the buffered text, searching after `from`. */
  const findByText = (key: string, from: number) => {
    const now = Date.now()
    const t = typeahead.current
    t.text = now - t.at > 600 ? key.toLowerCase() : t.text + key.toLowerCase()
    t.at = now
    // "aaa" means cycle through the "a" options rather than search for "aaa".
    const cycling = t.text.length > 1 && t.text.split('').every((c) => c === t.text[0])
    const needle = cycling ? t.text[0] : t.text
    const start = cycling || t.text.length === 1 ? from + 1 : from
    for (let k = 0; k < options.length; k++) {
      const i = (start + k + options.length) % options.length
      if (!options[i].disabled && options[i].label.toLowerCase().startsWith(needle)) return i
    }
    return -1
  }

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
    const printable = e.key.length === 1 && /\S/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey
    if (e.key.length !== 1) typeahead.current.text = ''
    if (!open && printable) {
      const i = findByText(e.key, options.findIndex((o) => o.value === value))
      if (i >= 0) onValueChange(options[i].value)
      return
    }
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
        if (printable) {
          const i = findByText(e.key, active)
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
        <HugeiconsIcon icon={UnfoldMoreIcon} className="size-3.5 shrink-0 text-fg-subtle" aria-hidden />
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
            {sections.map((section, si) => {
              const rows = section.items.map(({ opt, i }) => {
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
                    <HugeiconsIcon icon={Tick02Icon} className={cx('size-3.5 shrink-0 text-primary-emphasis', !isSelected && 'invisible')} aria-hidden />
                  </li>
                )
              })
              if (!section.group) return <Fragment key={si}>{rows}</Fragment>
              return (
                <li key={si} role="presentation">
                  <ul role="group" aria-labelledby={`${listId}-g${si}`}>
                    <li id={`${listId}-g${si}`} role="presentation" className="px-2 pt-2 pb-1 font-mono text-2xs tracking-inscription text-fg-subtle uppercase">
                      {section.group}
                    </li>
                    {rows}
                  </ul>
                </li>
              )
            })}
          </ul>,
          target,
        )}
    </>
  )
}
