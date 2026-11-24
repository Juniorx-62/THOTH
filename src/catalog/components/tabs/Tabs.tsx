import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { motion } from 'motion/react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TabItem {
  id: string
  label: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
}

export type TabsVariant = 'underline' | 'pills' | 'segmented'

export interface TabsProps {
  items: TabItem[]
  value: string
  onValueChange: (id: string) => void
  variant?: TabsVariant
  size?: 'sm' | 'md'
  /** Stretch tabs to fill the row. */
  fullWidth?: boolean
  'aria-label': string
  /** Prefix for tab/panel ids so panels can reference their tab. */
  idBase?: string
  className?: string
}

/**
 * Tab list with roving focus (← → Home End) and an animated indicator.
 * Render panels with <TabPanel> using the same idBase.
 */
export function Tabs({
  items,
  value,
  onValueChange,
  variant = 'underline',
  size = 'md',
  fullWidth,
  idBase,
  className,
  'aria-label': ariaLabel,
}: TabsProps) {
  const auto = useId()
  const base = idBase ?? auto
  const listRef = useRef<HTMLDivElement>(null)
  const indicatorId = `${base}-indicator`
  const [overflow, setOverflow] = useState({ start: false, end: false })

  // While tabs overflow, the edge they run off fades out: a hint that the row
  // scrolls. It is scrolled by dragging — a swipe on touch screens, a drag with
  // the mouse — with no arrow buttons in the way.
  useEffect(() => {
    const el = listRef.current
    if (!el) return
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth
      // A few px of slack: zoomed or high-DPI screens stop scrolling at fractional offsets.
      const start = el.scrollLeft > 4
      const end = el.scrollLeft < max - 4
      setOverflow((o) => (o.start === start && o.end === end ? o : { start, end }))
    }
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [items.length])

  // Keep the selected tab in view (keyboard, deep links, programmatic changes).
  useEffect(() => {
    const el = listRef.current
    const tab = el?.querySelector<HTMLElement>(`[data-tab="${CSS.escape(value)}"]`)
    if (!el || !tab) return
    const left = tab.offsetLeft - el.offsetLeft
    if (left < el.scrollLeft + 24) el.scrollTo({ left: left - 32, behavior: 'smooth' })
    else if (left + tab.offsetWidth > el.scrollLeft + el.clientWidth - 24)
      el.scrollTo({ left: left + tab.offsetWidth - el.clientWidth + 32, behavior: 'smooth' })
  }, [value])

  // Mouse drag to scroll (touch screens scroll natively). A drag of a few pixels
  // or more is a scroll, not a click: the click that ends it is swallowed.
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const [dragging, setDragging] = useState(false)
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = listRef.current
    if (e.pointerType !== 'mouse' || e.button !== 0 || !el || el.scrollWidth <= el.clientWidth) return
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false }
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = listRef.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 5) return
    if (!d.moved) {
      d.moved = true
      setDragging(true)
      el.setPointerCapture(e.pointerId)
    }
    el.scrollLeft = d.left - dx
  }
  const endDrag = () => {
    if (drag.current?.moved) setDragging(false)
    // Kept until the click that follows pointerup has been swallowed.
    setTimeout(() => (drag.current = null), 0)
  }
  const fade = 'transparent, #000 28px'
  const mask =
    overflow.start || overflow.end
      ? `linear-gradient(to right, ${overflow.start ? fade : '#000, #000'}, ${overflow.end ? '#000 calc(100% - 28px), transparent' : '#000'})`
      : undefined

  const focusTab = (index: number) => {
    const enabled = items.filter((t) => !t.disabled)
    const tab = enabled[(index + enabled.length) % enabled.length]
    if (!tab) return
    onValueChange(tab.id)
    listRef.current?.querySelector<HTMLButtonElement>(`[data-tab="${CSS.escape(tab.id)}"]`)?.focus()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const enabled = items.filter((t) => !t.disabled)
    const current = enabled.findIndex((t) => t.id === value)
    if (e.key === 'ArrowRight') focusTab(current + 1)
    else if (e.key === 'ArrowLeft') focusTab(current - 1)
    else if (e.key === 'Home') focusTab(0)
    else if (e.key === 'End') focusTab(enabled.length - 1)
    else return
    e.preventDefault()
  }

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        if (drag.current?.moved) {
          e.preventDefault()
          e.stopPropagation()
        }
      }}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className={cx(
        'relative flex items-center',
        (overflow.start || overflow.end) && (dragging ? 'cursor-grabbing select-none' : 'cursor-grab'),
        variant === 'underline' && 'gap-1 border-b border-border',
        variant === 'pills' && 'gap-1',
        variant === 'segmented' && 'gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5',
        fullWidth ? 'w-full' : 'w-fit max-w-full',
        'overflow-x-auto scrollbar-none',
        className,
      )}
    >
      {items.map((tab) => {
        const selected = tab.id === value
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            data-tab={tab.id}
            id={`${base}-tab-${tab.id}`}
            aria-selected={selected}
            // Only the selected panel is rendered (and only when panels share idBase):
            // pointing at a panel that is not in the page is an invalid reference.
            aria-controls={idBase && selected ? `${base}-panel-${tab.id}` : undefined}
            tabIndex={selected ? 0 : -1}
            disabled={tab.disabled}
            onClick={() => onValueChange(tab.id)}
            className={cx(
              'relative inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors duration-150',
              'outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40',
              '[&_svg]:size-3.5 [&_svg]:shrink-0',
              fullWidth && 'flex-1',
              size === 'sm' ? 'h-control-sm px-2.5 text-xs' : 'h-control-md px-3 text-sm',
              variant === 'underline' && 'mb-[-1px] rounded-t-md',
              variant !== 'underline' && 'rounded-md',
              selected ? 'text-fg' : 'text-fg-muted hover:text-fg',
            )}
          >
            {selected && variant !== 'underline' && (
              <motion.span
                layoutId={indicatorId}
                aria-hidden
                transition={{ type: 'spring', bounce: 0.12, duration: 0.35 }}
                className={cx(
                  'absolute inset-0 rounded-md',
                  variant === 'pills' && 'bg-muted',
                  variant === 'segmented' && 'border border-border-strong bg-surface-elevated shadow-xs',
                )}
              />
            )}
            {selected && variant === 'underline' && (
              <motion.span
                layoutId={indicatorId}
                aria-hidden
                transition={{ type: 'spring', bounce: 0.12, duration: 0.35 }}
                className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-fg"
              />
            )}
            <span className="relative inline-flex items-center gap-1.5">
              {tab.icon}
              {tab.label}
              {tab.badge != null && (
                <span className="rounded-full bg-muted px-1.5 text-3xs leading-4 text-fg-muted tabular-nums">
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export interface TabPanelProps {
  idBase: string
  tabId: string
  active: boolean
  children: ReactNode
  className?: string
}

export function TabPanel({ idBase, tabId, active, children, className }: TabPanelProps) {
  if (!active) return null
  return (
    <div
      role="tabpanel"
      id={`${idBase}-panel-${tabId}`}
      aria-labelledby={`${idBase}-tab-${tabId}`}
      tabIndex={0}
      className={cx('outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring', className)}
    >
      {children}
    </div>
  )
}
