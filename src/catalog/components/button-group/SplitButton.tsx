import { useId, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SplitButtonAction {
  label: string
  icon?: ReactNode
  /** Short line under the label. */
  description?: string
  onSelect: () => void
  disabled?: boolean
  destructive?: boolean
}

export interface SplitButtonProps {
  /** Text of the main action. */
  label: string
  icon?: ReactNode
  onClick: () => void
  /** Other actions, listed in the menu. Use null for a separator line. */
  actions: Array<SplitButtonAction | null>
  /** Name of the arrow button, read by screen readers. */
  menuLabel?: string
  variant?: 'primary' | 'secondary' | 'outline'
  size?: 'sm' | 'md'
  /** Which edge of the button the menu lines up with. */
  align?: 'start' | 'end'
  disabled?: boolean
  className?: string
}

const variants = {
  primary: { part: 'bg-primary text-primary-fg hover:bg-primary-hover', arrow: 'border-l border-primary-fg/25' },
  secondary: { part: 'border border-border-strong bg-secondary text-secondary-fg shadow-highlight hover:bg-secondary-hover', arrow: '-ml-px' },
  outline: { part: 'border border-border-strong bg-surface text-fg hover:bg-muted', arrow: '-ml-px' },
}

const sizes = {
  sm: { main: 'h-control-sm gap-1.5 px-2.5 text-xs [&_svg]:size-3.5', arrow: 'h-control-sm w-7 [&_svg]:size-3.5' },
  md: { main: 'h-control-md gap-2 px-3 text-sm [&_svg]:size-4', arrow: 'h-control-md w-8 [&_svg]:size-4' },
}

const enabledItems = (menu: HTMLElement | null) =>
  Array.from(menu?.querySelectorAll<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])') ?? [])

/** Lowercase without accents, so typing "e" finds "Exportar" and "Édito". */
const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/**
 * A main action with an arrow beside it that opens related actions (WAI-ARIA
 * menu button). The menu opens in the browser's top layer, so containers with
 * overflow hidden never cut it; it flips up when there is no room below.
 * ↑ ↓ Home End move, letters jump to an action, Enter runs it, Esc closes.
 */
export function SplitButton({
  label,
  icon,
  onClick,
  actions,
  menuLabel = 'Mais opções',
  variant = 'primary',
  size = 'md',
  align = 'end',
  disabled,
  className,
}: SplitButtonProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const arrowRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const startAt = useRef<'first' | 'last'>('first')
  const v = variants[variant]
  const s = sizes[size]

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) arrowRef.current?.focus()
  }

  useLayoutEffect(() => {
    if (!open) return
    const menu = menuRef.current
    const anchor = rootRef.current
    if (!menu || !anchor) return
    // Top layer where supported (all current browsers); otherwise it stays a fixed layer.
    try {
      menu.showPopover?.()
    } catch {
      /* already shown */
    }
    const place = () => {
      const a = anchor.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const vh = window.innerHeight
      const w = menu.offsetWidth
      const h = menu.offsetHeight
      const below = a.bottom + 4 + h <= vh - 8 || a.top - 4 - h < 8
      const left = Math.min(Math.max(8, align === 'end' ? a.right - w : a.left), Math.max(8, vw - w - 8))
      menu.style.top = `${below ? a.bottom + 4 : a.top - 4 - h}px`
      menu.style.left = `${left}px`
    }
    place()
    const items = enabledItems(menu)
    ;(startAt.current === 'last' ? items[items.length - 1] : items[0])?.focus({ preventScroll: true })

    const onPointerDown = (e: PointerEvent) => {
      if (!anchor.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    document.addEventListener('pointerdown', onPointerDown, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
      document.removeEventListener('pointerdown', onPointerDown, true)
    }
  }, [open, align])

  const openAt = (where: 'first' | 'last') => {
    startAt.current = where
    if (!open) return setOpen(true)
    const items = enabledItems(menuRef.current)
    ;(where === 'last' ? items[items.length - 1] : items[0])?.focus()
  }

  const run = (action: SplitButtonAction) => {
    if (action.disabled) return
    close(true)
    action.onSelect()
  }

  const onMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = enabledItems(e.currentTarget)
    const i = items.indexOf(document.activeElement as HTMLElement)
    const go = (n: number) => items[(n + items.length) % items.length]?.focus()
    if (e.key === 'ArrowDown') go(i + 1)
    else if (e.key === 'ArrowUp') go(i < 0 ? items.length - 1 : i - 1)
    else if (e.key === 'Home') go(0)
    else if (e.key === 'End') go(items.length - 1)
    else if (e.key === 'Escape') close(true)
    else if (e.key === 'Tab') {
      // Leave from the arrow button, so Tab lands on whatever comes after the split button.
      arrowRef.current?.focus()
      setOpen(false)
      return
    } else if (e.key.length === 1 && e.key !== ' ' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const key = plain(e.key)
      const order = [...items.slice(i + 1), ...items.slice(0, i + 1)]
      order.find((el) => plain(el.textContent ?? '').startsWith(key))?.focus()
    } else return
    e.preventDefault()
  }

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (open && !e.currentTarget.contains(e.relatedTarget as Node | null) && e.relatedTarget) setOpen(false)
  }

  const part = cx(
    'relative inline-flex shrink-0 items-center justify-center font-medium whitespace-nowrap transition-colors duration-150',
    'outline-offset-2 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
    v.part,
  )

  return (
    <div ref={rootRef} onBlur={onBlur} className={cx('relative isolate inline-flex max-w-full', className)}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setOpen(false)
          onClick()
        }}
        className={cx(part, s.main, 'min-w-0 rounded-l-md')}
      >
        {icon && (
          <span aria-hidden className="inline-flex">
            {icon}
          </span>
        )}
        <span className="truncate">{label}</span>
      </button>
      <button
        ref={arrowRef}
        type="button"
        disabled={disabled}
        aria-label={menuLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => (open ? close(false) : openAt('first'))}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
          e.preventDefault()
          openAt(e.key === 'ArrowUp' ? 'last' : 'first')
        }}
        className={cx(part, s.arrow, v.arrow, 'rounded-r-md')}
      >
        <HugeiconsIcon icon={ArrowDown01Icon} aria-hidden className={cx('transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={menuLabel}
          popover="manual"
          tabIndex={-1}
          onKeyDown={onMenuKeyDown}
          className="fixed inset-auto m-0 flex max-w-[calc(100vw-16px)] min-w-52 animate-scale-in flex-col rounded-lg border border-border-strong bg-surface-overlay p-1 text-fg shadow-lg outline-none"
        >
          {actions.map((action, i) =>
            action === null ? (
              <div key={`sep-${i}`} role="separator" className="-mx-1 my-1 h-px bg-border" />
            ) : (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={action.disabled || undefined}
                onClick={() => run(action)}
                onPointerMove={(e) => !action.disabled && e.currentTarget.focus({ preventScroll: true })}
                className={cx(
                  'flex w-full items-start gap-2.5 rounded-md px-2 py-1.5 text-left text-sm outline-none select-none',
                  action.destructive ? 'text-error focus:bg-error/12' : 'text-fg focus:bg-muted',
                  action.disabled ? 'cursor-not-allowed opacity-40' : 'cursor-default',
                  '[&_svg]:size-4 [&_svg]:shrink-0',
                )}
              >
                {action.icon && (
                  <span aria-hidden className={cx('mt-0.5 inline-flex', !action.destructive && 'text-fg-muted')}>
                    {action.icon}
                  </span>
                )}
                <span className="flex min-w-0 flex-col">
                  <span>{action.label}</span>
                  {action.description && <span className="text-xs text-fg-subtle">{action.description}</span>}
                </span>
              </button>
            ),
          )}
        </div>
      )}
    </div>
  )
}
