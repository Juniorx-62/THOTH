import { cloneElement, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check } from 'lucide-react'
import { portalTarget, useDismiss, useFloating, type Align, type Side } from '../_shared/floating'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type MenuEntry =
  | {
      type?: 'item'
      label: string
      icon?: ReactNode
      shortcut?: string
      onSelect: () => void
      disabled?: boolean
      destructive?: boolean
    }
  | { type: 'checkbox'; label: string; checked: boolean; onCheckedChange: (v: boolean) => void; disabled?: boolean }
  | { type: 'separator' }
  | { type: 'label'; label: string }

export interface DropdownMenuProps {
  /** A single button element. */
  children: ReactElement<Record<string, unknown>>
  items: MenuEntry[]
  side?: Side
  align?: Align
  className?: string
}

type Actionable = Exclude<MenuEntry, { type: 'separator' } | { type: 'label' }>
const isActionable = (e: MenuEntry): e is Actionable => e.type !== 'separator' && e.type !== 'label'

/**
 * Action menu (WAI-ARIA menu button). ↑ ↓ Home End move, Enter/Space
 * select, Esc closes and restores focus, letters jump by first character.
 */
export function DropdownMenu({ children, items, side = 'bottom', align = 'start', className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const menuId = useId()
  const openedByKey = useRef(false)
  const { anchorRef, floatingRef, style } = useFloating<HTMLElement>(open, { side, align, offset: 6 })

  const close = (refocus = true) => {
    setOpen(false)
    setActive(-1)
    if (refocus) anchorRef.current?.focus()
  }
  useDismiss(open, () => close(false), [anchorRef, floatingRef])

  const actionable = items.map((e, i) => (isActionable(e) && !e.disabled ? i : -1)).filter((i) => i >= 0)

  useEffect(() => {
    if (!open) return
    floatingRef.current?.focus()
    if (openedByKey.current) setActive(actionable[0] ?? -1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  const step = (dir: 1 | -1) => {
    const pos = actionable.indexOf(active)
    const next = pos === -1 ? (dir === 1 ? 0 : actionable.length - 1) : (pos + dir + actionable.length) % actionable.length
    setActive(actionable[next] ?? -1)
  }

  const select = (i: number) => {
    const entry = items[i]
    if (!entry || !isActionable(entry) || entry.disabled) return
    if (entry.type === 'checkbox') {
      entry.onCheckedChange(!entry.checked)
      return
    }
    close()
    entry.onSelect()
  }

  const onMenuKey = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        step(1)
        break
      case 'ArrowUp':
        step(-1)
        break
      case 'Home':
        setActive(actionable[0] ?? -1)
        break
      case 'End':
        setActive(actionable[actionable.length - 1] ?? -1)
        break
      case 'Enter':
      case ' ':
        select(active)
        break
      case 'Tab':
        close(false)
        return
      default:
        if (e.key.length === 1) {
          const k = e.key.toLowerCase()
          const hit = actionable.find((i) => (items[i] as Actionable).label.toLowerCase().startsWith(k))
          if (hit !== undefined) setActive(hit)
        }
        return
    }
    e.preventDefault()
  }

  const childProps = children.props as Record<string, (e: unknown) => void>
  const trigger = cloneElement(children, {
    ref: anchorRef,
    'aria-haspopup': 'menu',
    'aria-expanded': open,
    'aria-controls': open ? menuId : undefined,
    onClick: (e: unknown) => {
      childProps.onClick?.(e)
      openedByKey.current = (e as MouseEvent).detail === 0
      setOpen(!open)
    },
    onKeyDown: (e: KeyboardEvent) => {
      childProps.onKeyDown?.(e)
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        openedByKey.current = true
        setOpen(true)
      }
    },
  })

  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <>
      {trigger}
      {open &&
        target &&
        createPortal(
          <div
            ref={floatingRef}
            id={menuId}
            role="menu"
            tabIndex={-1}
            aria-activedescendant={active >= 0 ? `${menuId}-${active}` : undefined}
            onKeyDown={onMenuKey}
            style={style}
            className={cx('surface-overlay z-60 min-w-48 animate-scale-in rounded-lg p-1 outline-none', className)}
          >
            {items.map((entry, i) => {
              if (entry.type === 'separator') return <div key={i} role="separator" className="-mx-1 my-1 h-px bg-border" />
              if (entry.type === 'label')
                return (
                  <div key={i} className="px-2 pt-1.5 pb-1 font-mono text-[10px] tracking-[0.1em] text-fg-subtle uppercase">
                    {entry.label}
                  </div>
                )
              const isCheck = entry.type === 'checkbox'
              return (
                <div
                  key={i}
                  id={`${menuId}-${i}`}
                  role={isCheck ? 'menuitemcheckbox' : 'menuitem'}
                  aria-checked={isCheck ? entry.checked : undefined}
                  aria-disabled={entry.disabled || undefined}
                  onPointerMove={() => !entry.disabled && setActive(i)}
                  onPointerLeave={() => setActive(-1)}
                  onClick={() => select(i)}
                  className={cx(
                    'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm select-none',
                    !isCheck && entry.destructive ? 'text-error' : 'text-fg',
                    i === active && (!isCheck && entry.destructive ? 'bg-error/12' : 'bg-muted'),
                    entry.disabled && 'opacity-40',
                    '[&_svg]:size-4 [&_svg]:shrink-0',
                  )}
                >
                  {isCheck ? (
                    <Check className={cx('text-primary-emphasis', !entry.checked && 'invisible')} aria-hidden />
                  ) : (
                    entry.icon && <span className={entry.destructive ? '' : 'text-fg-muted'}>{entry.icon}</span>
                  )}
                  <span className="flex-1 truncate">{entry.label}</span>
                  {!isCheck && entry.shortcut && (
                    <kbd className="font-mono text-[11px] tracking-wide text-fg-subtle">{entry.shortcut}</kbd>
                  )}
                </div>
              )
            })}
          </div>,
          target,
        )}
    </>
  )
}
