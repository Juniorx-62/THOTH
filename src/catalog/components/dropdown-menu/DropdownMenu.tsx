import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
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
  | { type: 'submenu'; label: string; icon?: ReactNode; items: MenuEntry[]; disabled?: boolean }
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
 * select, → opens a submenu and ← closes it, Esc closes one level and
 * restores focus, typing jumps by label (repeat a letter to cycle).
 */
export function DropdownMenu({ children, items, side = 'bottom', align = 'start', className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false)
  const menuId = useId()
  const openedByKey = useRef(false)
  // Open submenus register a "close me" callback, so Escape closes one level at a time.
  const backStack = useRef<Array<() => void>>([])
  const { anchorRef, floatingRef, style } = useFloating<HTMLElement>(open, { side, align, offset: 6 })

  const close = (refocus = true) => {
    setOpen(false)
    backStack.current = []
    if (refocus) anchorRef.current?.focus()
  }
  useDismiss(
    open,
    (reason) => {
      const back = backStack.current[backStack.current.length - 1]
      if (reason === 'escape' && back) back()
      else close(reason === 'escape')
    },
    [anchorRef, floatingRef],
  )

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
          <MenuPanel
            id={menuId}
            items={items}
            panelRef={floatingRef as Ref<HTMLDivElement>}
            style={style}
            className={className}
            autoActivate={openedByKey.current}
            onDone={() => close()}
            onTab={() => close(false)}
            backStack={backStack}
          />,
          target,
        )}
    </>
  )
}

interface MenuPanelProps {
  id: string
  items: MenuEntry[]
  panelRef?: Ref<HTMLDivElement>
  style?: CSSProperties
  className?: string
  /** Highlight the first item on open (keyboard opening). */
  autoActivate: boolean
  /** Take focus when mounted. Submenus opened by hover leave focus in the parent. */
  autoFocus?: boolean
  /** An item was chosen: close the whole menu. */
  onDone: () => void
  onTab: () => void
  /** Submenus only: close this level and give focus back to the parent. */
  onBack?: () => void
  onPointerEnter?: () => void
  backStack: MutableRefObject<Array<() => void>>
  label?: string
}

function MenuPanel({
  id,
  items,
  panelRef,
  style,
  className,
  autoActivate,
  autoFocus = true,
  onDone,
  onTab,
  onBack,
  onPointerEnter,
  backStack,
  label,
}: MenuPanelProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [active, setActive] = useState(-1)
  const [sub, setSub] = useState<{ index: number; byKey: boolean } | null>(null)
  const [flip, setFlip] = useState<CSSProperties>({})
  const typeahead = useRef({ text: '', at: 0 })
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const actionable = items.map((e, i) => (isActionable(e) && !e.disabled ? i : -1)).filter((i) => i >= 0)

  useEffect(() => {
    // The root panel starts hidden until it is positioned, and hidden elements cannot take focus: wait a frame.
    const frame = autoFocus ? requestAnimationFrame(() => ref.current?.focus({ preventScroll: true })) : 0
    if (autoActivate) setActive(actionable[0] ?? -1)
    const back = onBack
    if (back) backStack.current.push(back)
    return () => {
      cancelAnimationFrame(frame)
      if (back) backStack.current = backStack.current.filter((b) => b !== back)
      clearTimeout(hoverTimer.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Submenus open to the right and flip left when there is no room; they also stay inside the viewport vertically.
  useLayoutEffect(() => {
    if (!onBack || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const next: CSSProperties = {}
    if (r.right > window.innerWidth - 8) Object.assign(next, { left: 'auto', right: 'calc(100% + 4px)' })
    if (r.bottom > window.innerHeight - 8) next.top = -(r.bottom - window.innerHeight + 8)
    setFlip(next)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const closeSub = (refocus: boolean) => {
    setSub(null)
    if (refocus) ref.current?.focus({ preventScroll: true })
  }

  const step = (dir: 1 | -1) => {
    const pos = actionable.indexOf(active)
    const next = pos === -1 ? (dir === 1 ? 0 : actionable.length - 1) : (pos + dir + actionable.length) % actionable.length
    setActive(actionable[next] ?? -1)
  }

  const select = (i: number, byKey: boolean) => {
    const entry = items[i]
    if (!entry || !isActionable(entry) || entry.disabled) return
    if (entry.type === 'submenu') {
      setSub({ index: i, byKey })
      return
    }
    if (entry.type === 'checkbox') {
      entry.onCheckedChange(!entry.checked)
      return
    }
    onDone()
    entry.onSelect()
  }

  const findByText = (key: string) => {
    const now = Date.now()
    const t = typeahead.current
    t.text = now - t.at > 600 ? key.toLowerCase() : t.text + key.toLowerCase()
    t.at = now
    const cycling = t.text.length > 1 && t.text.split('').every((c) => c === t.text[0])
    const needle = cycling ? t.text[0] : t.text
    const from = actionable.indexOf(active)
    const start = cycling || t.text.length === 1 ? from + 1 : Math.max(0, from)
    for (let k = 0; k < actionable.length; k++) {
      const i = actionable[(start + k) % actionable.length]
      if ((items[i] as Actionable).label.toLowerCase().startsWith(needle)) return i
    }
    return undefined
  }

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    // Keys pressed inside an open submenu bubble here; that panel handles its own.
    if (e.target !== e.currentTarget) return
    // Any navigation key ends the typed word, so "m", ↓, "s" searches for "s", not "ms".
    if (e.key.length !== 1) typeahead.current.text = ''
    const entry = items[active]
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
      case 'ArrowRight':
        if (entry?.type === 'submenu' && !entry.disabled) setSub({ index: active, byKey: true })
        break
      case 'ArrowLeft':
        if (!onBack) return
        onBack()
        break
      case 'Enter':
      case ' ':
        select(active, true)
        break
      case 'Tab':
        onTab()
        return
      default:
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          const hit = findByText(e.key)
          if (hit !== undefined) setActive(hit)
        }
        return
    }
    e.preventDefault()
  }

  const hover = (i: number, entry: Actionable) => {
    setActive(i)
    clearTimeout(hoverTimer.current)
    // A short delay lets the pointer cross other items on its way into an open submenu.
    if (entry.type === 'submenu') {
      if (sub?.index !== i) hoverTimer.current = setTimeout(() => setSub({ index: i, byKey: false }), 120)
    } else if (sub) hoverTimer.current = setTimeout(() => closeSub(false), 200)
  }

  return (
    <div
      ref={(el) => {
        ref.current = el
        if (typeof panelRef === 'function') panelRef(el)
        else if (panelRef) (panelRef as MutableRefObject<HTMLDivElement | null>).current = el
      }}
      id={id}
      role="menu"
      aria-label={label}
      tabIndex={-1}
      aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
      onKeyDown={onKey}
      onPointerEnter={onPointerEnter}
      style={{ ...style, ...flip }}
      className={cx(
        'surface-overlay min-w-48 animate-scale-in rounded-lg p-1 outline-none',
        onBack ? 'absolute top-[-5px] left-[calc(100%+4px)] z-10' : 'z-60',
        className,
      )}
    >
      {items.map((entry, i) => {
        if (entry.type === 'separator') return <div key={i} role="separator" className="-mx-1 my-1 h-px bg-border" />
        if (entry.type === 'label')
          return (
            <div key={i} role="presentation" className="px-2 pt-1.5 pb-1 font-mono text-3xs tracking-inscription text-fg-subtle uppercase">
              {entry.label}
            </div>
          )
        const isCheck = entry.type === 'checkbox'
        const isSub = entry.type === 'submenu'
        const destructive = entry.type !== 'checkbox' && entry.type !== 'submenu' && entry.destructive
        const item = (
          <div
            id={`${id}-${i}`}
            role={isCheck ? 'menuitemcheckbox' : 'menuitem'}
            aria-checked={isCheck ? entry.checked : undefined}
            aria-haspopup={isSub ? 'menu' : undefined}
            aria-expanded={isSub ? sub?.index === i : undefined}
            aria-controls={isSub && sub?.index === i ? `${id}-${i}-menu` : undefined}
            aria-disabled={entry.disabled || undefined}
            onPointerMove={() => !entry.disabled && active !== i && hover(i, entry)}
            onPointerLeave={() => sub?.index !== i && setActive(-1)}
            onClick={() => select(i, false)}
            className={cx(
              'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm select-none',
              destructive ? 'text-error' : 'text-fg',
              (i === active || sub?.index === i) && (destructive ? 'bg-error/12' : 'bg-muted'),
              entry.disabled && 'opacity-40',
              '[&_svg]:size-4 [&_svg]:shrink-0',
            )}
          >
            {isCheck ? (
              <HugeiconsIcon icon={Tick02Icon} className={cx('text-primary-emphasis', !entry.checked && 'invisible')} aria-hidden />
            ) : (
              entry.icon && <span className={destructive ? '' : 'text-fg-muted'}>{entry.icon}</span>
            )}
            <span className="flex-1 truncate">{entry.label}</span>
            {entry.type !== 'checkbox' && entry.type !== 'submenu' && entry.shortcut && (
              <kbd className="font-mono text-2xs tracking-wide text-fg-subtle">{entry.shortcut}</kbd>
            )}
            {isSub && <HugeiconsIcon icon={ArrowRight01Icon} className="text-fg-subtle" aria-hidden />}
          </div>
        )
        if (!isSub) return <div key={i} role="none">{item}</div>
        return (
          <div key={i} role="none" className="relative">
            {item}
            {sub?.index === i && (
              <MenuPanel
                // Remount when a hover-opened submenu is entered by keyboard, so it takes focus.
                key={sub.byKey ? 'keyboard' : 'pointer'}
                id={`${id}-${i}-menu`}
                label={entry.label}
                items={entry.items}
                autoActivate={sub.byKey}
                autoFocus={sub.byKey}
                onDone={onDone}
                onTab={onTab}
                onBack={() => closeSub(true)}
                onPointerEnter={() => {
                  clearTimeout(hoverTimer.current)
                  setActive(i)
                }}
                backStack={backStack}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
