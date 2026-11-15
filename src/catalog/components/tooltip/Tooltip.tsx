import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { portalTarget, useFloating, type Side } from '../_shared/floating'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TooltipProps {
  content: ReactNode
  /** Keyboard shortcut shown next to the label. */
  shortcut?: string
  side?: Side
  /** Hover delay in ms. Focus shows immediately. */
  delay?: number
  /**
   * Warm-up window in ms: after a tooltip closes, the next one opens without
   * the hover delay, so scanning a toolbar reads label after label. 0 turns it off.
   */
  skipDelay?: number
  disabled?: boolean
  /** A single focusable element (button, link). */
  children: ReactElement<Record<string, unknown>>
}

/** Shared by every tooltip: until this time, hovering opens instantly. */
let warmUntil = 0

/**
 * Hover/focus label for an existing control. Dismiss with Escape.
 * The trigger keeps its own accessible name; the tooltip is a description.
 */
export function Tooltip({ content, shortcut, side = 'top', delay = 350, skipDelay = 400, disabled, children }: TooltipProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { anchorRef, floatingRef, style, side: placed } = useFloating<HTMLElement>(open, { side, offset: 8 })

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const show = (immediate: boolean) => {
    if (disabled) return
    clearTimeout(timer.current)
    if (immediate || Date.now() < warmUntil) setOpen(true)
    else timer.current = setTimeout(() => setOpen(true), delay)
  }
  const hide = () => {
    clearTimeout(timer.current)
    if (open && skipDelay > 0) warmUntil = Date.now() + skipDelay
    setOpen(false)
  }

  const childProps = children.props as Record<string, (e: unknown) => void>
  const trigger = cloneElement(children, {
    ref: anchorRef,
    'aria-describedby': open ? id : undefined,
    onPointerEnter: (e: unknown) => {
      childProps.onPointerEnter?.(e)
      show(false)
    },
    onPointerLeave: (e: unknown) => {
      childProps.onPointerLeave?.(e)
      hide()
    },
    onFocus: (e: unknown) => {
      childProps.onFocus?.(e)
      const el = (e as FocusEvent).target as HTMLElement | null
      if (el?.matches?.(':focus-visible')) show(true)
    },
    onBlur: (e: unknown) => {
      childProps.onBlur?.(e)
      hide()
    },
    onPointerDown: (e: unknown) => {
      childProps.onPointerDown?.(e)
      hide()
    },
  })

  const target = open ? portalTarget(anchorRef.current) : null
  const origin = { top: 'origin-bottom', bottom: 'origin-top', left: 'origin-right', right: 'origin-left' }[placed]

  return (
    <>
      {trigger}
      {open &&
        target &&
        createPortal(
          <div
            ref={floatingRef}
            id={id}
            role="tooltip"
            style={style}
            className={cx(
              'pointer-events-none z-80 flex max-w-64 animate-scale-in items-center gap-2 rounded-md border border-border-strong bg-surface-overlay px-2 py-1 text-xs text-fg shadow-md',
              origin,
            )}
          >
            <span>{content}</span>
            {shortcut && (
              <kbd className="rounded border border-border bg-muted px-1 font-mono text-3xs leading-4 text-fg-muted">
                {shortcut}
              </kbd>
            )}
          </div>,
          target,
        )}
    </>
  )
}
