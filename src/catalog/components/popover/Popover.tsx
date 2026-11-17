import { cloneElement, useEffect, useId, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { portalTarget, useDismiss, useFloating, type Align, type Side } from '../_shared/floating'
import { initialFocus } from '../_shared/focus'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PopoverProps {
  /** The trigger — a single button element. */
  children: ReactElement<Record<string, unknown>>
  /** Content, or a render function receiving `close`. */
  content: ReactNode | ((close: () => void) => ReactNode)
  side?: Side
  align?: Align
  /** Accessible name for the popover region. */
  label: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Below this viewport width (px) the popover becomes a bottom sheet with a
   * backdrop — small anchored panels are hard to use on phones. 0 keeps it anchored.
   */
  sheetBelow?: number
  className?: string
}

function useNarrow(below: number) {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    if (!below) return
    const mq = window.matchMedia(`(max-width: ${below - 0.02}px)`)
    const sync = () => setNarrow(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [below])
  return below > 0 && narrow
}

/**
 * Non-modal floating panel. Click to toggle; closes on outside click and
 * Escape, returning focus to the trigger. Focus moves into the panel.
 */
export function Popover({
  children,
  content,
  side = 'bottom',
  align = 'center',
  label,
  open: controlled,
  onOpenChange,
  sheetBelow = 0,
  className,
}: PopoverProps) {
  const sheet = useNarrow(sheetBelow)
  const [uncontrolled, setUncontrolled] = useState(false)
  const open = controlled ?? uncontrolled
  const setOpen = (v: boolean) => {
    setUncontrolled(v)
    onOpenChange?.(v)
  }
  const id = useId()
  const { anchorRef, floatingRef, style } = useFloating<HTMLElement>(open, { side, align, offset: 8 })
  const close = () => {
    setOpen(false)
    anchorRef.current?.focus()
  }
  useDismiss(open, close, [anchorRef, floatingRef])

  useEffect(() => {
    if (!open) return
    // useFloating keeps the panel hidden (visibility: hidden) until it has measured it, and
    // focus() on a hidden element does nothing: wait one frame, when the panel is placed.
    const frame = requestAnimationFrame(() => {
      const el = floatingRef.current
      // First control; on a touch screen, the panel itself if that control is a text field (no keyboard on open).
      if (el) initialFocus(el, el).focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [open, floatingRef])

  const childProps = children.props as Record<string, (e: unknown) => void>
  const trigger = cloneElement(children, {
    ref: anchorRef,
    'aria-expanded': open,
    'aria-haspopup': 'dialog',
    'aria-controls': open ? id : undefined,
    onClick: (e: unknown) => {
      childProps.onClick?.(e)
      setOpen(!open)
    },
  })

  const target = open ? portalTarget(anchorRef.current) : null

  return (
    <>
      {trigger}
      {open &&
        target &&
        createPortal(
          <>
            {sheet && <div aria-hidden className="fixed inset-0 z-60 animate-fade-in bg-black/40" />}
            <div
              ref={floatingRef}
              id={id}
              role="dialog"
              aria-label={label}
              aria-modal={sheet || undefined}
              tabIndex={-1}
              style={sheet ? undefined : style}
              className={cx(
                'surface-overlay z-60 outline-none',
                sheet
                  ? 'fixed inset-x-0 bottom-0 max-h-[85dvh] animate-fade-up overflow-y-auto rounded-t-2xl p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]'
                  : 'w-72 animate-scale-in rounded-xl p-4',
                className,
              )}
            >
              {sheet && <span aria-hidden className="mx-auto -mt-2 mb-3 block h-1 w-10 rounded-full bg-border-strong" />}
              {typeof content === 'function' ? content(close) : content}
            </div>
          </>,
          target,
        )}
    </>
  )
}
