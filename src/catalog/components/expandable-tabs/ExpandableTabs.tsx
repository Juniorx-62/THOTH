import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotionConfig, type Transition } from 'motion/react'

export interface ExpandableTab {
  id: string
  title: string
  icon: ReactNode
  /** Content shown under the bar while the tab is selected. */
  panel?: ReactNode
}

/** A thin line between groups of tabs. */
export interface TabSeparator {
  type: 'separator'
}

export type ExpandableTabsItem = ExpandableTab | TabSeparator

export interface ExpandableTabsProps {
  tabs: ExpandableTabsItem[]
  /** Accessible name of the tab bar. */
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** A click outside the bar hides the name of the selected tab (it stays selected). */
  collapseOnClickOutside?: boolean
  /** Colour of the selected tab. */
  tone?: 'primary' | 'accent' | 'info' | 'success' | 'warning'
  className?: string
}

const tones = {
  primary: 'text-primary',
  accent: 'text-accent',
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
} as const

/** Reduced motion from the OS or from a surrounding <MotionConfig reducedMotion="always">. */
function usePrefersReducedMotion() {
  const config = useReducedMotionConfig()
  const [os, setOs] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setOs(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return os || Boolean(config)
}

const isTab = (item: ExpandableTabsItem): item is ExpandableTab => !('type' in item)

/** The name grows out of the icon a beat after the click, with no bounce. */
const spring: Transition = { delay: 0.1, type: 'spring', bounce: 0, duration: 0.6 }

/**
 * Tabs drawn as icons in a rounded bar: the selected one widens and shows its
 * name. A click outside the bar folds the name back (the tab stays selected
 * and its panel stays open). Keyboard: Tab enters on the selected tab, the
 * arrows move and select, Home and End jump to the ends.
 */
export function ExpandableTabs({
  tabs,
  label,
  value,
  defaultValue,
  onValueChange,
  collapseOnClickOutside = true,
  tone = 'primary',
  className = '',
}: ExpandableTabsProps) {
  const still = usePrefersReducedMotion()
  const uid = useId()
  const bar = useRef<HTMLDivElement>(null)
  const list = tabs.filter(isTab)
  const [inner, setInner] = useState(defaultValue ?? list[0]?.id)
  const selected = value ?? inner
  const [open, setOpen] = useState(true)
  const transition = still ? { duration: 0 } : spring

  useEffect(() => {
    if (!collapseOnClickOutside) return
    const onDown = (e: PointerEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [collapseOnClickOutside])

  const select = (id: string) => {
    setOpen(true)
    if (id === selected) return
    if (value === undefined) setInner(id)
    onValueChange?.(id)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const at = list.findIndex((t) => t.id === selected)
    const to =
      e.key === 'ArrowRight' ? (at + 1) % list.length
      : e.key === 'ArrowLeft' ? (at - 1 + list.length) % list.length
      : e.key === 'Home' ? 0
      : e.key === 'End' ? list.length - 1
      : -1
    if (to < 0) return
    e.preventDefault()
    select(list[to].id)
    bar.current?.querySelector<HTMLElement>(`[data-tab="${list[to].id}"]`)?.focus()
  }

  const current = list.find((t) => t.id === selected)

  return (
    <div className={`flex flex-col items-start gap-4 ${className}`}>
      <div
        ref={bar}
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className="flex flex-wrap items-center gap-2 rounded-2xl border border-border bg-background p-1 shadow-sm"
      >
        {tabs.map((item, i) => {
          if (!isTab(item)) return <div key={`separator-${i}`} aria-hidden className="mx-1 h-6 w-px bg-border" />
          const on = item.id === selected
          const shown = on && open
          return (
            <motion.button
              key={item.id}
              type="button"
              role="tab"
              id={`${uid}-tab-${item.id}`}
              data-tab={item.id}
              aria-selected={on}
              aria-controls={on && item.panel !== undefined ? `${uid}-panel` : undefined}
              // The name is always the accessible name, even while only the icon shows.
              aria-label={item.title}
              tabIndex={on ? 0 : -1}
              initial={false}
              animate={{ gap: shown ? '0.5rem' : '0rem', paddingLeft: shown ? '1rem' : '0.5rem', paddingRight: shown ? '1rem' : '0.5rem' }}
              transition={transition}
              onClick={() => select(item.id)}
              className={`relative flex items-center rounded-xl py-2 text-sm font-medium transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-5 ${
                on ? `bg-muted ${tones[tone]}` : 'text-fg-muted hover:bg-muted hover:text-fg'
              }`}
            >
              {item.icon}
              <AnimatePresence initial={false}>
                {shown && (
                  <motion.span
                    aria-hidden
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: 'auto', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    transition={transition}
                    className="overflow-hidden whitespace-nowrap"
                  >
                    {item.title}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
      </div>
      {current?.panel !== undefined && (
        <div key={current.id} id={`${uid}-panel`} role="tabpanel" aria-labelledby={`${uid}-tab-${current.id}`} tabIndex={0} className="w-full rounded-lg outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring">
          {current.panel}
        </div>
      )}
    </div>
  )
}
