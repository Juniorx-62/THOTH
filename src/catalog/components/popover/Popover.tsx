import { cloneElement, useEffect, useId, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { portalTarget, useDismiss, useFloating, type Align, type Side } from '../_shared/floating'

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
  className?: string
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
  className,
}: PopoverProps) {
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
    const el = floatingRef.current
    const first = el?.querySelector<HTMLElement>(
      'input, textarea, select, button, [href], [tabindex]:not([tabindex="-1"])',
    )
    ;(first ?? el)?.focus()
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
          <div
            ref={floatingRef}
            id={id}
            role="dialog"
            aria-label={label}
            tabIndex={-1}
            style={style}
            className={cx('surface-overlay z-60 w-72 animate-scale-in rounded-xl p-4 outline-none', className)}
          >
            {typeof content === 'function' ? content(close) : content}
          </div>,
          target,
        )}
    </>
  )
}
