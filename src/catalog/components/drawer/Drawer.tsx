import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

export type DrawerSide = 'left' | 'right' | 'bottom'

const panel: Record<DrawerSide, string> = {
  right: 'right-0 inset-y-0 h-dvh w-[min(420px,100vw)] border-l',
  left: 'left-0 inset-y-0 h-dvh w-[min(320px,100vw)] border-r',
  bottom: 'inset-x-0 bottom-0 max-h-[85dvh] w-full rounded-t-2xl border-t',
}

const offscreen: Record<DrawerSide, { x?: string; y?: string }> = {
  right: { x: '100%' },
  left: { x: '-100%' },
  bottom: { y: '100%' },
}

export interface DrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  side?: DrawerSide
  footer?: ReactNode
  hideHeader?: boolean
  className?: string
  children?: ReactNode
}

/** Edge-anchored modal panel, built on <dialog> like Dialog. */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  side = 'right',
  footer,
  hideHeader,
  className,
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()

  useIsoLayoutEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null
      dialog.showModal()
    }
  }, [open])

  const finishClose = () => {
    if (!ref.current?.open) return
    ref.current.close()
    returnFocus.current?.focus?.()
  }

  // Safety net — see Dialog: never leave a modal open waiting on animation frames.
  useEffect(() => {
    if (open) return
    const t = setTimeout(finishClose, 450)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={finishClose}>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden
              className="fixed inset-0 bg-black/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => onOpenChange(false)}
            />
            <motion.div
              key="panel"
              initial={offscreen[side]}
              animate={{ x: 0, y: 0 }}
              exit={offscreen[side]}
              transition={{ type: 'spring', bounce: 0, duration: 0.36 }}
              className={cx(
                'fixed flex flex-col border-border-strong bg-surface-overlay shadow-xl',
                panel[side],
                className,
              )}
            >
              {side === 'bottom' && <span aria-hidden className="mx-auto mt-2 h-1 w-10 rounded-full bg-border-strong" />}
              <header className={cx('flex items-start gap-4 border-b border-border px-5 py-4', hideHeader && 'sr-only')}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h2 id={titleId} className="text-md font-semibold tracking-tight text-fg">
                    {title}
                  </h2>
                  {description && <p className="text-sm text-fg-muted">{description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close panel"
                  className="-mr-1.5 grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </header>
              <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
              {footer && (
                <footer className="flex items-center justify-end gap-2 border-t border-border px-5 py-3">{footer}</footer>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </dialog>
  )
}
