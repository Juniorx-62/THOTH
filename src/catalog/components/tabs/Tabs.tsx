import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'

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

  // Edge arrows appear only while tabs overflow in that direction.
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

  const scrollBy = (dir: 1 | -1) => listRef.current?.scrollBy({ left: dir * listRef.current.clientWidth * 0.6, behavior: 'smooth' })
  const edgeButton =
    'absolute top-1/2 z-10 grid size-6 -translate-y-1/2 place-items-center rounded-md border border-border-strong bg-surface-elevated text-fg-muted shadow-sm transition-colors hover:text-fg'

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
      className={cx(
        'relative flex items-center',
        variant === 'underline' && 'gap-1 border-b border-border',
        variant === 'pills' && 'gap-1',
        variant === 'segmented' && 'gap-0.5 rounded-lg border border-border bg-background-subtle p-0.5',
        fullWidth ? 'w-full' : 'w-fit max-w-full',
        'overflow-x-auto scrollbar-none',
        className,
      )}
    >
      {overflow.start && (
        // Zero-width sticky slot pinned to the left edge of the scrolling list.
        <span aria-hidden className="sticky left-0 z-10 -mr-1 w-0 shrink-0 self-stretch">
          <button type="button" tabIndex={-1} onClick={() => scrollBy(-1)} className={cx(edgeButton, 'left-0.5')}>
            <HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden className="size-3.5" />
          </button>
        </span>
      )}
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
            aria-controls={`${base}-panel-${tab.id}`}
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
      {overflow.end && (
        <span aria-hidden className="sticky right-0 z-10 -ml-1 w-0 shrink-0 self-stretch">
          <button type="button" tabIndex={-1} onClick={() => scrollBy(1)} className={cx(edgeButton, 'right-0.5')}>
            <HugeiconsIcon icon={ArrowRight01Icon} aria-hidden className="size-3.5" />
          </button>
        </span>
      )}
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
      className={cx('outline-none', className)}
    >
      {children}
    </div>
  )
}
