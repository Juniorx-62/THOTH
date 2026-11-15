import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { portalTarget, useFloating, type Side } from '../_shared/floating'

export interface HoverCardProps {
  /** The trigger — usually a link that still works on its own. */
  children: ReactElement<Record<string, unknown>>
  content: ReactNode
  side?: Side
  /** Wait before opening, so passing over the trigger does nothing. */
  openDelay?: number
  closeDelay?: number
}

/**
 * Preview card on hover and keyboard focus (never on touch, where the tap
 * just follows the link). The card stays open while the pointer is over it,
 * Escape closes it, and its text describes the trigger for screen readers.
 */
export function HoverCard({ children, content, side = 'bottom', openDelay = 450, closeDelay = 180 }: HoverCardProps) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { anchorRef, floatingRef, style } = useFloating<HTMLElement>(open, { side, align: 'start', offset: 8 })

  const schedule = (next: boolean, ms: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), ms)
  }
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  const props = children.props as Record<string, (e: unknown) => void>
  const trigger = cloneElement(children, {
    ref: anchorRef,
    'aria-describedby': open ? id : undefined,
    onPointerEnter: (e: { pointerType?: string }) => {
      props.onPointerEnter?.(e)
      if (e.pointerType !== 'touch') schedule(true, openDelay)
    },
    onPointerLeave: (e: unknown) => {
      props.onPointerLeave?.(e)
      schedule(false, closeDelay)
    },
    onFocus: (e: unknown) => {
      props.onFocus?.(e)
      schedule(true, 0)
    },
    onBlur: (e: unknown) => {
      props.onBlur?.(e)
      schedule(false, closeDelay)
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
            role="tooltip"
            style={style}
            onPointerEnter={() => clearTimeout(timer.current)}
            onPointerLeave={() => schedule(false, closeDelay)}
            className="z-50 w-72 rounded-xl border border-border-strong bg-surface-overlay p-4 shadow-lg motion-safe:animate-[fade-in_150ms_ease-out]"
          >
            {content}
          </div>,
          target,
        )}
    </>
  )
}
