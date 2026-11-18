import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion, useAnimate } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'
import { openDialog } from '../_shared/focus'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl'

const widths: Record<DialogSize, string> = {
  sm: 'max-w-sm',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export interface DialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Action row, right-aligned at the bottom. */
  footer?: ReactNode
  size?: DialogSize
  /**
   * Close when clicking the backdrop. Escape always closes. When false (e.g.
   * a form with unsaved edits) a backdrop click nudges the panel instead,
   * so the click visibly did something without losing work.
   */
  dismissible?: boolean
  /**
   * An action is running and cannot be stopped: Escape, the backdrop and the
   * close button nudge the panel instead of closing, and the close button
   * reads as unavailable.
   */
  busy?: boolean
  /** 'alertdialog' for dialogs that interrupt to confirm or warn (WAI-ARIA alert dialog pattern). */
  role?: 'dialog' | 'alertdialog'
  /** Hide the visible header (title is still announced). The close button goes too: render a visible one of your own. */
  hideHeader?: boolean
  className?: string
  children?: ReactNode
}

/**
 * Modal dialog on the native <dialog> element: focus trapping, inert
 * background and Escape handling come from the platform. The element stays
 * open until the exit animation finishes.
 */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  footer,
  size = 'md',
  dismissible = true,
  busy = false,
  role = 'dialog',
  hideHeader,
  className,
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()
  const descId = useId()
  const [panelRef, animate] = useAnimate<HTMLDivElement>()
  const nudge = () => {
    if (panelRef.current) animate(panelRef.current, { scale: [1, 1.018, 1] }, { duration: 0.26, ease: 'easeOut' })
  }

  useIsoLayoutEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null
      // First control, or the panel itself on a touch screen when that control is
      // a text field: focusing it would pop the keyboard over the dialog.
      openDialog(dialog, () => dialog.showModal())
    }
  }, [open])

  const finishClose = () => {
    if (!ref.current?.open) return
    ref.current.close()
    returnFocus.current?.focus?.()
  }

  // Safety net: the dialog normally closes when the exit animation ends, but
  // animation frames can be throttled (background tabs, low-power mode). A
  // modal left open makes the whole page inert, so never wait longer than this.
  useEffect(() => {
    if (open) return
    const t = setTimeout(finishClose, 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <dialog
      ref={ref}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-busy={busy || undefined}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault()
        if (busy) nudge()
        else onOpenChange(false)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none place-items-center open:grid overflow-y-auto bg-transparent p-4 outline-none backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={finishClose}>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden
              className="fixed inset-0 bg-black/55 backdrop-blur-[2px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => (dismissible && !busy ? onOpenChange(false) : nudge())}
            />
            <motion.div
              key="panel"
              ref={panelRef}
              initial={{ opacity: 0, scale: 0.97, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className={cx(
                'relative flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-hidden rounded-xl border border-border-strong bg-surface-overlay shadow-xl',
                widths[size],
                className,
              )}
            >
              <header className={cx('flex items-start gap-4 px-5 pt-5', hideHeader && 'sr-only')}>
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <h2 id={titleId} className="text-md font-semibold tracking-tight text-fg">
                    {title}
                  </h2>
                  {description && (
                    <p id={descId} className="text-sm text-fg-muted">
                      {description}
                    </p>
                  )}
                </div>
                {!hideHeader && (
                <button
                  type="button"
                  onClick={() => (busy ? nudge() : onOpenChange(false))}
                  aria-label="Fechar"
                  aria-disabled={busy || undefined}
                  className="-mt-0.5 -mr-1.5 grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:hover:bg-transparent"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
                </button>
                )}
              </header>
              {children && <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>}
              {footer && (
                <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-background-subtle/60 px-5 py-3">
                  {footer}
                </footer>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </dialog>
  )
}
