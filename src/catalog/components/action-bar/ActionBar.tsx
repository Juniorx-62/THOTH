import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export interface BulkAction {
  id: string
  label: string
  icon?: ReactNode
  onSelect: () => void
  destructive?: boolean
  disabled?: boolean
}

export interface ActionBarProps {
  /** Number of selected items. The bar shows while it is above zero. */
  count: number
  /** Items in the list: shows “3 de 12” and the select-all button. */
  total?: number
  onSelectAll?: () => void
  onClear: () => void
  actions: BulkAction[]
  /** Text for the count. Default: “1 selecionado”, “3 selecionados”. */
  formatCount?: (count: number) => string
  /** floating: fixed to the bottom of the window. sticky: at the bottom of the scrolling list it belongs to. */
  placement?: 'floating' | 'sticky'
  /** Esc clears the selection, unless a menu, dialog or field used the key first. */
  escapeToClear?: boolean
  /** Where focus goes if the bar closes while it holds focus (e.g. after Excluir). */
  returnFocusRef?: RefObject<HTMLElement | null>
  /** Show action names; off leaves icons with tooltips. Names that do not fit turn into icons anyway. */
  showLabels?: boolean
  className?: string
}

const defaultCount = (n: number) => `${n} ${n === 1 ? 'selecionado' : 'selecionados'}`

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

/**
 * Bar for actions on several items at once. It appears when items are
 * selected in a list, shows how many, offers the actions and clears the
 * selection with the X or with Esc. It is a toolbar: one Tab stop, and the
 * arrow keys move between its buttons.
 */
export function ActionBar({
  count,
  total,
  onSelectAll,
  onClear,
  actions,
  formatCount = defaultCount,
  placement = 'floating',
  escapeToClear = true,
  returnFocusRef,
  showLabels = true,
  className,
}: ActionBarProps) {
  const reduce = useReducedMotion()
  const wrapRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  const [current, setCurrent] = useState(0)
  const open = count > 0
  const label = formatCount(count)

  // Esc anywhere clears the selection. Keys already used by a menu or dialog
  // (defaultPrevented) and keys typed in a field are left alone.
  const clearRef = useRef(onClear)
  clearRef.current = onClear
  useEffect(() => {
    if (!open || !escapeToClear) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || isTyping(e.target)) return
      // A copy of the page shown as a thumbnail (inert) must not react.
      if (wrapRef.current?.closest('[inert]')) return
      clearRef.current()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, escapeToClear])

  // The bar is closing with focus inside it: put focus back where the person was.
  useEffect(() => {
    if (open) return
    const bar = barRef.current
    if (!bar || !bar.contains(document.activeElement)) return
    const back = cameFrom.current?.isConnected ? cameFrom.current : returnFocusRef?.current
    back?.focus()
  }, [open, returnFocusRef])

  const onFocusIn = (e: FocusEvent<HTMLDivElement>) => {
    const from = e.relatedTarget as HTMLElement | null
    if (from && !e.currentTarget.contains(from)) cameFrom.current = from
    const buttons = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-bar-item]')]
    const i = buttons.indexOf(e.target as HTMLElement)
    if (i >= 0) setCurrent(i)
  }

  // Toolbar keys: ← → move between the buttons, Home and End go to the ends.
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = [...e.currentTarget.querySelectorAll<HTMLElement>('[data-bar-item]:not(:disabled)')]
    const i = buttons.indexOf(document.activeElement as HTMLElement)
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % buttons.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + buttons.length) % buttons.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = buttons.length - 1
    else return
    e.preventDefault()
    buttons[next]?.focus()
  }

  // Only one button is a Tab stop (roving tabindex).
  let index = -1
  const item = (disabled?: boolean) => {
    index += 1
    return { 'data-bar-item': '', tabIndex: index === current && !disabled ? 0 : -1 }
  }
  const allItems = (onSelectAll && total !== undefined && count < total ? 1 : 0) + actions.length + 1
  // The remembered stop may be gone (an action got disabled): fall back to the first enabled one.
  useEffect(() => {
    const buttons = [...(barRef.current?.querySelectorAll<HTMLButtonElement>('[data-bar-item]') ?? [])]
    if (buttons.length && (buttons[current]?.disabled || current >= buttons.length)) setCurrent(Math.max(0, buttons.findIndex((b) => !b.disabled)))
  }, [current, allItems, actions])

  // Action names show while they fit; when they would not, the actions become
  // icons (names stay for screen readers and as tooltips). Measured, so it
  // works for any labels and any width.
  const actionsRef = useRef<HTMLDivElement>(null)
  const [iconsOnly, setIconsOnly] = useState(false)
  const needed = useRef(0)
  const compact = !showLabels || iconsOnly
  useIsoLayoutEffect(() => {
    const el = actionsRef.current
    if (!el || !showLabels) return
    const check = () => {
      if (!iconsOnly) {
        needed.current = el.scrollWidth
        if (el.scrollWidth > el.clientWidth + 1) setIconsOnly(true)
      } else if (el.clientWidth >= needed.current) setIconsOnly(false)
    }
    check()
    const ro = new ResizeObserver(check)
    ro.observe(el)
    return () => ro.disconnect()
  }, [open, showLabels, iconsOnly, actions.length])

  const button = (danger?: boolean) =>
    cx(
      'inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors duration-150',
      'focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
      '[&_svg]:size-4 [&_svg]:shrink-0',
      danger ? 'text-[color-mix(in_oklab,var(--color-error)_82%,var(--color-fg))] hover:bg-error/12' : 'text-fg hover:bg-muted',
    )

  return (
    <div
      ref={wrapRef}
      className={cx(
        'pointer-events-none z-40 flex justify-center',
        placement === 'floating' ? 'fixed inset-x-0 bottom-4 px-4' : 'sticky bottom-3 px-3',
        className,
      )}
    >
      {/* Announces the count without moving focus. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {open ? label : ''}
      </p>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={barRef}
            key="bar"
            role="toolbar"
            aria-label="Ações para os itens selecionados"
            onFocus={onFocusIn}
            onKeyDown={onKeyDown}
            // The values never depend on the motion preference (they are rendered on
            // the server too); reduced motion turns the rise into a plain fade.
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={
              reduce
                ? { y: { duration: 0 }, scale: { duration: 0 }, opacity: { duration: 0.12 } }
                : { type: 'spring', bounce: 0.18, duration: 0.36 }
            }
            // Very narrow bars use two rows: count, select all and close on top, actions below.
            className="@container/bar pointer-events-auto flex w-full max-w-4xl flex-wrap items-center gap-1 rounded-xl border border-border-strong bg-surface-overlay p-1.5 shadow-lg"
          >
            <span className="flex min-w-0 shrink items-center gap-2 pr-1 pl-2 text-sm font-medium text-fg">
              <span className="grid h-6 min-w-6 place-items-center overflow-hidden rounded-md bg-primary px-1.5 text-xs font-semibold text-primary-fg tabular-nums">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={count}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 10, opacity: 0 }}
                    transition={reduce ? { y: { duration: 0 }, opacity: { duration: 0.1 } } : { duration: 0.18, ease: [0.2, 0, 0, 1] }}
                  >
                    {count}
                  </motion.span>
                </AnimatePresence>
              </span>
              {/* “3” sits in the badge; the text after it reads “de 12 selecionados”. */}
              <span className="truncate @max-md/bar:sr-only @max-sm/bar:not-sr-only">
                {total !== undefined && <span className="text-fg-subtle">de {total} </span>}
                {label.replace(/^\d+\s*/, '')}
              </span>
            </span>

            {onSelectAll && total !== undefined && count < total && (
              <button type="button" onClick={onSelectAll} className={cx(button(), 'text-primary-emphasis')} {...item()}>
                <span className="@max-md/bar:hidden">Selecionar todos ({total})</span>
                <span className="@md/bar:hidden">Todos</span>
              </button>
            )}

            <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-border-strong @max-sm/bar:hidden" />

            <div
              ref={actionsRef}
              className="flex min-w-0 flex-1 items-center gap-0.5 overflow-hidden @max-sm/bar:order-last @max-sm/bar:basis-full @max-sm/bar:border-t @max-sm/bar:border-border @max-sm/bar:pt-1"
            >
              {actions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  disabled={a.disabled}
                  onClick={a.onSelect}
                  title={compact ? a.label : undefined}
                  className={cx(button(a.destructive), compact && 'w-8 px-0')}
                  {...item(a.disabled)}
                >
                  {a.icon}
                  <span className={cx(compact && 'sr-only')}>{a.label}</span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClear}
              aria-keyshortcuts={escapeToClear ? 'Escape' : undefined}
              title={escapeToClear ? 'Limpar seleção (Esc)' : 'Limpar seleção'}
              className={cx(button(), 'ml-auto gap-1 px-2 text-fg-muted hover:text-fg')}
              {...item()}
            >
              {/* The name comes from this text; "Esc" is a key hint (aria-keyshortcuts says it), not part of the name. */}
              <span className="sr-only">Limpar seleção</span>
              {escapeToClear && (
                <kbd aria-hidden className="rounded border border-border px-1 font-mono text-3xs leading-4 text-fg-subtle @max-md/bar:hidden">
                  Esc
                </kbd>
              )}
              <HugeiconsIcon icon={Cancel01Icon} aria-hidden />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
