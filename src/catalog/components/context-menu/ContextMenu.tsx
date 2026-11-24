import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type ContextMenuEntry =
  | { type?: 'item'; label: string; icon?: ReactNode; shortcut?: string; onSelect: () => void; destructive?: boolean; disabled?: boolean }
  | { type: 'separator' }

export interface ContextMenuProps {
  items: ContextMenuEntry[]
  /** The area that owns the menu. It becomes focusable so the keyboard can open it too. */
  children: ReactNode
  /** Accessible name of the area, e.g. "File: design-review.fig". */
  label: string
  className?: string
}

type Actionable = Extract<ContextMenuEntry, { onSelect: () => void }>
const isItem = (e: ContextMenuEntry): e is Actionable => e.type !== 'separator'

/**
 * Right-click menu for an area. Opens at the pointer, or at the area with
 * Shift+F10 / the Menu key; ↑/↓/Home/End move, letters jump, Enter selects,
 * Escape closes and focus returns to the area.
 */
export function ContextMenu({ items, children, label, className }: ContextMenuProps) {
  const uid = useId()
  const area = useRef<HTMLDivElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  const [active, setActive] = useState(-1)
  const enabled = items.map((e, i) => (isItem(e) && !e.disabled ? i : -1)).filter((i) => i >= 0)

  const open = (x: number, y: number) => {
    setPos({ x, y })
    setActive(enabled[0] ?? -1)
  }
  const close = (refocus = true) => {
    setPos(null)
    if (refocus) area.current?.focus()
  }

  // Keep the menu inside the viewport once its size is known.
  useLayoutEffect(() => {
    const el = menu.current
    if (!pos || !el) return
    const r = el.getBoundingClientRect()
    const x = Math.min(pos.x, window.innerWidth - r.width - 8)
    const y = Math.min(pos.y, window.innerHeight - r.height - 8)
    if (x !== pos.x || y !== pos.y) setPos({ x: Math.max(8, x), y: Math.max(8, y) })
    el.focus()
  }, [pos])

  useEffect(() => {
    if (!pos) return
    const onDown = (e: PointerEvent) => !menu.current?.contains(e.target as Node) && close(false)
    const onScroll = () => close(false)
    document.addEventListener('pointerdown', onDown, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onScroll)
    return () => {
      document.removeEventListener('pointerdown', onDown, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onScroll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!pos])

  const onContextMenu = (e: MouseEvent) => {
    e.preventDefault()
    open(e.clientX, e.clientY)
  }
  const onAreaKey = (e: KeyboardEvent) => {
    if ((e.shiftKey && e.key === 'F10') || e.key === 'ContextMenu') {
      e.preventDefault()
      const r = area.current!.getBoundingClientRect()
      open(r.left + 16, r.top + 16)
    }
  }

  const select = (i: number) => {
    const entry = items[i]
    if (!entry || !isItem(entry) || entry.disabled) return
    close()
    entry.onSelect()
  }

  const onMenuKey = (e: KeyboardEvent) => {
    const at = enabled.indexOf(active)
    if (e.key === 'ArrowDown') setActive(enabled[(at + 1) % enabled.length])
    else if (e.key === 'ArrowUp') setActive(enabled[(at - 1 + enabled.length) % enabled.length])
    else if (e.key === 'Home') setActive(enabled[0])
    else if (e.key === 'End') setActive(enabled[enabled.length - 1])
    else if (e.key === 'Enter' || e.key === ' ') select(active)
    else if (e.key === 'Escape' || e.key === 'Tab') close()
    else if (e.key.length === 1) {
      const hit = enabled.find((i) => (items[i] as Actionable).label.toLowerCase().startsWith(e.key.toLowerCase()))
      if (hit !== undefined) setActive(hit)
      else return
    } else return
    e.preventDefault()
  }

  return (
    <>
      <div
        ref={area}
        tabIndex={0}
        role="group"
        aria-label={label}
        aria-haspopup="menu"
        aria-description="Clique com o botão direito ou pressione Shift+F10 para ver as ações"
        onContextMenu={onContextMenu}
        onKeyDown={onAreaKey}
        className={cx('outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring', className)}
      >
        {children}
      </div>
      {pos &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            aria-label={`Ações para ${label}`}
            tabIndex={-1}
            aria-activedescendant={active >= 0 ? `${uid}-item-${active}` : undefined}
            onKeyDown={onMenuKey}
            style={{ position: 'fixed', left: pos.x, top: pos.y }}
            className="z-50 min-w-48 rounded-lg border border-border-strong bg-surface-overlay p-1 shadow-lg outline-none"
          >
            {items.map((e, i) =>
              !isItem(e) ? (
                <div key={i} role="separator" className="my-1 h-px bg-border" />
              ) : (
                <div
                  key={i}
                  id={`${uid}-item-${i}`}
                  role="menuitem"
                  aria-disabled={e.disabled || undefined}
                  onPointerMove={() => !e.disabled && setActive(i)}
                  onClick={() => select(i)}
                  className={cx(
                    'flex h-8 cursor-pointer items-center gap-2.5 rounded-md px-2 text-sm [&_svg]:size-4',
                    e.disabled && 'cursor-not-allowed opacity-40',
                    i === active && (e.destructive ? 'bg-error/12 text-error' : 'bg-muted text-fg'),
                    i !== active && (e.destructive ? 'text-error' : 'text-fg-muted'),
                  )}
                >
                  {e.icon && <span aria-hidden className="inline-flex">{e.icon}</span>}
                  <span className="flex-1">{e.label}</span>
                  {e.shortcut && <kbd className="font-mono text-2xs text-fg-subtle">{e.shortcut}</kbd>}
                </div>
              ),
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
