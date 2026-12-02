import {
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, Cancel01Icon, Menu01Icon, PanelLeftCloseIcon, PanelLeftOpenIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Container width (px) from which the sidebar sits beside the content: @xl, 36rem. */
const WIDE = 576

export interface SidebarItem {
  id: string
  label: string
  icon?: ReactNode
  /** Renders a link. Without it the item is a button and you navigate in onValueChange. */
  href?: string
  /** Count or short tag at the end of the row, e.g. 4 or "Novo". */
  badge?: number | string
  /** What the badge means, for screen readers, e.g. "4 mensagens não lidas". */
  badgeLabel?: string
  /** Sub-items: the row becomes a button that opens and closes them (one level). */
  items?: SidebarItem[]
  disabled?: boolean
}

export interface SidebarGroup {
  id: string
  /** Small title above the group. With icons only it is kept for screen readers. */
  label?: string
  items: SidebarItem[]
}

type Slot = ReactNode | ((collapsed: boolean) => ReactNode)

export interface SidebarProps {
  groups: SidebarGroup[]
  /** Id of the current page. Its parent opens on its own. */
  value: string
  onValueChange: (id: string) => void
  /** Icons only; the names show as tooltips on hover and keyboard focus. */
  collapsed?: boolean
  /** Shows the collapse button at the bottom. */
  onCollapsedChange?: (collapsed: boolean) => void
  /** Narrow layouts: whether the drawer is open (open it with <SidebarTrigger>). */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** Top slot (logo, workspace). A function receives `collapsed`. */
  header?: Slot
  /** Bottom slot (signed-in person). A function receives `collapsed`. */
  footer?: Slot
  'aria-label'?: string
  className?: string
}

const render = (slot: Slot | undefined, collapsed: boolean) => (typeof slot === 'function' ? slot(collapsed) : slot)
const formatBadge = (b: number | string) => (typeof b === 'number' && b > 999 ? '999+' : String(b))
const hasBadge = (item: SidebarItem) => item.badge !== undefined && item.badge !== ''

/**
 * Wraps the sidebar and the page. Below 36rem of width the sidebar turns
 * into a drawer. It is a container query, so it follows the space the
 * layout gets, not the size of the window.
 */
export function SidebarLayout({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('@container/app relative flex min-h-0', className)}>{children}</div>
}

/** Menu button for narrow layouts. Hidden when the sidebar fits beside the content. */
export function SidebarTrigger({
  open,
  onOpenChange,
  label = 'Abrir menu',
  className,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  label?: string
  className?: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={open}
      aria-haspopup="dialog"
      data-sidebar-trigger
      onClick={() => onOpenChange(true)}
      className={cx(
        'grid size-8 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg @xl/app:hidden',
        'focus-visible:outline-2 focus-visible:outline-ring',
        className,
      )}
    >
      <HugeiconsIcon icon={Menu01Icon} className="size-4" aria-hidden />
    </button>
  )
}

/**
 * Application sidebar: groups with titles, icons, the current page, counters
 * and sub-items that open and close. It collapses to an icon rail (names
 * become tooltips) and turns into an off-canvas drawer on narrow layouts.
 * Place it inside <SidebarLayout>.
 */
export function Sidebar({
  groups,
  value,
  onValueChange,
  collapsed = false,
  onCollapsedChange,
  open = false,
  onOpenChange,
  header,
  footer,
  'aria-label': ariaLabel = 'Menu principal',
  className,
}: SidebarProps) {
  const base = useId()
  const reduce = useReducedMotion()
  const railRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)

  const parentOf = (id: string) => groups.flatMap((g) => g.items).find((i) => i.items?.some((s) => s.id === id))?.id

  // Sections with sub-items. The one that holds the current page starts open.
  const [sections, setSections] = useState<string[]>(() => {
    const p = parentOf(value)
    return p ? [p] : []
  })
  useEffect(() => {
    const p = parentOf(value)
    if (p) setSections((s) => (s.includes(p) ? s : [...s, p]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])
  const toggleSection = (id: string) => setSections((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  /* ------------------------------------------------------------------ */
  /* Tooltips for the icon rail. One shared label, positioned next to   */
  /* the hovered or focused row, outside the scrolling list.            */
  /* ------------------------------------------------------------------ */
  const [tip, setTip] = useState<{ label: string; top: number } | null>(null)
  const tipTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const tipOpen = useRef(false)
  const warmUntil = useRef(0)
  useEffect(() => () => clearTimeout(tipTimer.current), [])
  useEffect(() => {
    if (!collapsed) {
      tipOpen.current = false
      setTip(null)
    }
  }, [collapsed])

  const placeTip = (el: HTMLElement, label: string) => {
    const rail = railRef.current
    if (!rail) return
    const a = rail.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    // A scaled frame (transform) reports scaled rects: measure in the rail's own pixels.
    const scale = a.height / rail.offsetHeight || 1
    tipOpen.current = true
    setTip({ label, top: (r.top - a.top + r.height / 2) / scale })
  }
  const showTip = (el: HTMLElement, label: string, immediate: boolean) => {
    clearTimeout(tipTimer.current)
    if (immediate || Date.now() < warmUntil.current) placeTip(el, label)
    else tipTimer.current = setTimeout(() => placeTip(el, label), 300)
  }
  const hideTip = () => {
    clearTimeout(tipTimer.current)
    // Moving along the rail right after a tooltip closes shows the next one at once.
    if (tipOpen.current) warmUntil.current = Date.now() + 300
    tipOpen.current = false
    setTip(null)
  }
  const tipProps = (label: string) =>
    collapsed
      ? {
          onPointerEnter: (e: ReactPointerEvent<HTMLElement>) => {
            if (e.pointerType === 'mouse') showTip(e.currentTarget, label, false)
          },
          onPointerLeave: hideTip,
          onFocus: (e: FocusEvent<HTMLElement>) => {
            if (e.currentTarget.matches(':focus-visible')) showTip(e.currentTarget, label, true)
          },
          onBlur: hideTip,
        }
      : {}

  /* ------------------------------------------------------------------ */
  /* Drawer: focus on open, trap Tab, Esc closes, focus goes back.       */
  /* ------------------------------------------------------------------ */
  useEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    const frame = requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('[data-close]')?.focus())
    return () => cancelAnimationFrame(frame)
  }, [open])

  const wasOpen = useRef(open)
  useEffect(() => {
    if (wasOpen.current && !open) {
      const active = document.activeElement
      if (!active || active === document.body || panelRef.current?.contains(active)) {
        // Back to whatever opened the drawer. Safari does not focus clicked
        // buttons, so fall back to the menu button of this layout.
        const before = returnFocus.current
        const target =
          before && before !== document.body && before.isConnected
            ? before
            : railRef.current?.parentElement?.querySelector<HTMLElement>('[data-sidebar-trigger]')
        target?.focus()
      }
    }
    wasOpen.current = open
  }, [open])

  // The layout grew past the breakpoint while the drawer was open: close it.
  useEffect(() => {
    if (!open || !onOpenChange) return
    const layout = railRef.current?.parentElement
    if (!layout) return
    const ro = new ResizeObserver(() => {
      if (layout.offsetWidth >= WIDE) onOpenChange(false)
    })
    ro.observe(layout)
    return () => ro.disconnect()
  }, [open, onOpenChange])

  const onDrawerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onOpenChange?.(false)
      return
    }
    if (e.key !== 'Tab') return
    const focusable = [
      ...e.currentTarget.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input, select, textarea, [tabindex]:not([tabindex="-1"])'),
    ].filter((el) => el.getClientRects().length > 0)
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (!first || !last) return
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  /* ------------------------------------------------------------------ */
  /* Rows                                                                */
  /* ------------------------------------------------------------------ */
  const rowClass = (active: boolean, sub: boolean) =>
    cx(
      'relative flex w-full items-center gap-2.5 rounded-md text-left text-sm whitespace-nowrap transition-colors duration-150',
      'focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
      'disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45',
      sub ? 'h-7 px-2.5' : 'h-8 px-3',
      active ? 'bg-muted font-medium text-fg' : 'text-fg-muted hover:bg-muted/60 hover:text-fg',
      // Current page marker at the inner edge, like a bookmark.
      active && !sub && 'before:absolute before:inset-y-1.5 before:-left-2 before:w-0.5 before:rounded-full before:bg-primary',
    )

  const icon = (node: ReactNode, sub: boolean) =>
    node ? (
      <span aria-hidden className={cx('grid shrink-0 place-items-center', sub ? 'size-3.5 [&>svg]:size-3.5' : 'size-4 [&>svg]:size-4')}>
        {node}
      </span>
    ) : null

  const badge = (item: SidebarItem, rail: boolean) => {
    if (!hasBadge(item)) return null
    const text = formatBadge(item.badge!)
    const isCount = typeof item.badge === 'number'
    return (
      <>
        {rail ? (
          <span aria-hidden className="absolute top-1.5 right-2 size-1.5 rounded-full bg-primary ring-2 ring-background-subtle" />
        ) : (
          <span
            aria-hidden
            className={cx(
              'ml-auto shrink-0 rounded-md px-1.5 text-2xs leading-5 font-medium',
              isCount ? 'bg-background text-fg-muted tabular-nums ring-1 ring-border' : 'bg-primary/14 text-primary-emphasis',
            )}
          >
            {text}
          </span>
        )}
        <span className="sr-only">, {item.badgeLabel ?? text}</span>
      </>
    )
  }

  const renderItem = (item: SidebarItem, mode: 'side' | 'drawer', rail: boolean, sub: boolean) => {
    const active = item.id === value
    const children = !sub ? item.items : undefined
    const go = () => {
      if (item.disabled) return
      onValueChange(item.id)
      if (mode === 'drawer') onOpenChange?.(false)
    }

    if (children?.length) {
      const childActive = children.some((s) => s.id === value)
      const isOpen = !rail && sections.includes(item.id)
      const subId = `${base}-${mode}-${item.id}`
      return (
        <li key={item.id}>
          <button
            type="button"
            disabled={item.disabled}
            aria-expanded={rail ? undefined : isOpen}
            aria-controls={isOpen ? subId : undefined}
            onClick={() => {
              if (rail) {
                // Sub-items need room: expand the sidebar and open this section.
                setSections((s) => (s.includes(item.id) ? s : [...s, item.id]))
                hideTip()
                onCollapsedChange?.(false)
              } else toggleSection(item.id)
            }}
            className={cx(rowClass(rail && childActive, false), childActive && 'text-fg')}
            {...tipProps(item.label)}
          >
            {icon(item.icon, false)}
            <span title={item.label} className={cx('min-w-0 flex-1 truncate', rail && 'sr-only')}>{item.label}</span>
            {badge(item, rail)}
            {!rail && (
              <HugeiconsIcon icon={ArrowRight01Icon}
                aria-hidden
                className={cx(
                  'size-3.5 shrink-0 text-fg-subtle transition-transform duration-200 motion-reduce:transition-none',
                  !hasBadge(item) && 'ml-auto',
                  isOpen && 'rotate-90',
                )}
              />
            )}
          </button>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                key="sub"
                // Same values on the server and in the browser; reduced motion only changes the timing.
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={reduce ? { duration: 0 } : { duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <ul id={subId} aria-label={item.label} className="my-0.5 ml-[1.3rem] flex flex-col gap-0.5 border-l border-border pl-2">
                  {children.map((s) => renderItem(s, mode, rail, true))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </li>
      )
    }

    const content = (
      <>
        {icon(item.icon, sub)}
        <span className={cx('min-w-0 flex-1 truncate', rail && 'sr-only')}>{item.label}</span>
        {badge(item, rail)}
      </>
    )
    return (
      <li key={item.id}>
        {item.href ? (
          <a
            href={item.disabled ? undefined : item.href}
            aria-current={active ? 'page' : undefined}
            aria-disabled={item.disabled || undefined}
            onClick={go}
            className={rowClass(active, sub)}
            {...tipProps(item.label)}
          >
            {content}
          </a>
        ) : (
          <button
            type="button"
            disabled={item.disabled}
            aria-current={active ? 'page' : undefined}
            onClick={go}
            className={rowClass(active, sub)}
            {...tipProps(item.label)}
          >
            {content}
          </button>
        )}
      </li>
    )
  }

  const nav = (mode: 'side' | 'drawer', rail: boolean) => (
    <nav
      aria-label={ariaLabel}
      onScroll={hideTip}
      className="flex min-h-0 flex-1 flex-col gap-4 overflow-x-hidden overflow-y-auto px-2 py-3 [scrollbar-width:thin]"
    >
      {groups.map((group, gi) => {
        const labelId = `${base}-${mode}-${group.id}-label`
        return (
          <div key={group.id} className="flex flex-col gap-1">
            {group.label && (
              <span
                id={labelId}
                className={cx('px-3 font-mono text-2xs tracking-inscription whitespace-nowrap text-fg-subtle uppercase', rail && 'sr-only')}
              >
                {group.label}
              </span>
            )}
            {rail && gi > 0 && <span aria-hidden className="mx-3 mb-1 h-px bg-border" />}
            <ul aria-labelledby={group.label ? labelId : undefined} className="flex flex-col gap-0.5">
              {group.items.map((item) => renderItem(item, mode, rail, false))}
            </ul>
          </div>
        )
      })}
    </nav>
  )

  const collapseLabel = collapsed ? 'Expandir menu' : 'Recolher menu'

  return (
    <>
      {/* Wide layouts: a column beside the content that collapses to an icon rail. */}
      <div
        ref={railRef}
        data-collapsed={collapsed || undefined}
        onKeyDown={(e) => e.key === 'Escape' && hideTip()}
        className={cx(
          'relative z-10 hidden shrink-0 transition-[width] duration-200 ease-out motion-reduce:transition-none @xl/app:block',
          collapsed ? 'w-14' : 'w-60',
          className,
        )}
      >
        <div className="flex h-full flex-col overflow-hidden border-r border-border bg-background-subtle">
          {header !== undefined && <div className="flex h-12 shrink-0 items-center border-b border-border px-2">{render(header, collapsed)}</div>}
          {nav('side', collapsed)}
          {(footer !== undefined || onCollapsedChange) && (
            <div className="flex shrink-0 flex-col gap-1 border-t border-border p-2">
              {render(footer, collapsed)}
              {onCollapsedChange && (
                <button
                  type="button"
                  aria-expanded={!collapsed}
                  onClick={() => {
                    hideTip()
                    onCollapsedChange(!collapsed)
                  }}
                  className={cx(rowClass(false, false), 'text-fg-subtle')}
                  {...tipProps(collapseLabel)}
                >
                  {/* Hugeicons names these by the panel's state: PanelLeftClose draws "›" (expand), PanelLeftOpen draws "‹" (collapse). */}
                  {icon(<HugeiconsIcon icon={collapsed ? PanelLeftCloseIcon : PanelLeftOpenIcon} aria-hidden />, false)}
                  <span className={cx('truncate', collapsed && 'sr-only')}>{collapseLabel}</span>
                </button>
              )}
            </div>
          )}
        </div>
        {tip && (
          <span
            aria-hidden
            style={{ top: tip.top }}
            className="pointer-events-none absolute left-full z-50 ml-2 -translate-y-1/2 motion-safe:animate-[fade-in_120ms_ease-out] rounded-md border border-border-strong bg-surface-overlay px-2 py-1 text-xs whitespace-nowrap text-fg shadow-md"
          >
            {tip.label}
          </span>
        )}
      </div>

      {/* Narrow layouts: the same navigation in a drawer over the content. */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="scrim"
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onOpenChange?.(false)}
              className="absolute inset-0 z-40 bg-black/50 @xl/app:hidden"
            />
            <motion.div
              key="drawer"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel}
              onKeyDown={onDrawerKeyDown}
              // Reduced motion: no slide, only a short fade (the position changes at once).
              initial={{ x: '-100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={
                reduce
                  ? { x: '-100%', opacity: 0, transition: { x: { duration: 0, delay: 0.15 }, opacity: { duration: 0.15 } } }
                  : { x: '-100%', opacity: 1 }
              }
              transition={reduce ? { x: { duration: 0 }, opacity: { duration: 0.15 } } : { type: 'spring', bounce: 0, duration: 0.32 }}
              className="absolute inset-y-0 left-0 z-50 flex w-[min(18rem,85%)] flex-col border-r border-border-strong bg-background-subtle shadow-xl @xl/app:hidden"
            >
              <div className="flex h-12 shrink-0 items-center gap-1 border-b border-border pr-2 pl-2">
                <div className="min-w-0 flex-1">{render(header, false)}</div>
                <button
                  type="button"
                  data-close
                  aria-label="Fechar menu"
                  onClick={() => onOpenChange?.(false)}
                  className="grid size-8 shrink-0 place-items-center rounded-md text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
                </button>
              </div>
              {nav('drawer', false)}
              {footer !== undefined && <div className="shrink-0 border-t border-border p-2">{render(footer, false)}</div>}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
