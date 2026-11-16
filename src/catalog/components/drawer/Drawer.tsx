import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useDragControls } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon } from '@hugeicons/core-free-icons'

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
  /**
   * true (default): blocks the page behind a scrim, focus is trapped.
   * false: a side panel next to the page — no scrim, the page stays usable
   * (e.g. a detail panel beside a list). Escape still closes it.
   */
  modal?: boolean
  /** Step through a list without closing — shows ↑/↓ buttons in the header. */
  onPrevious?: () => void
  onNext?: () => void
  /** Where we are in that list, e.g. "3 of 12". */
  position?: ReactNode
  className?: string
  children?: ReactNode
}

/** Edge-anchored panel, built on <dialog> like Dialog. */
export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  side = 'right',
  footer,
  hideHeader,
  modal = true,
  onPrevious,
  onNext,
  position,
  className,
  children,
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const titleId = useId()
  // Bottom sheets close by dragging the handle down past a quarter of their height.
  const dragControls = useDragControls()
  // Non-modal dialogs are not in the top layer: portal them to <body> so no
  // ancestor stacking context or transform can trap them under page chrome.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  useIsoLayoutEffect(() => {
    const dialog = ref.current
    if (open && dialog && !dialog.open) {
      returnFocus.current = document.activeElement as HTMLElement | null
      if (modal) dialog.showModal()
      else {
        dialog.show()
        // show() does not move focus reliably; put it on the panel's first enabled
        // control. preventScroll: the panel is still sliding in from off-screen,
        // and a scrolling focus would shift the dialog's content.
        dialog
          .querySelector<HTMLElement>('[data-autofocus], button:not(:disabled), [href], input:not(:disabled), select, textarea')
          ?.focus({ preventScroll: true })
      }
    }
  }, [open, mounted])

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

  // Non-modal dialogs get no "cancel" event, so Escape is handled here.
  const onKeyDown = (e: KeyboardEvent) => {
    if (!modal && e.key === 'Escape') {
      e.stopPropagation()
      onOpenChange(false)
    }
  }

  const stepButton =
    'grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-35'

  const element = (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onOpenChange(false)
      }}
      onKeyDown={onKeyDown}
      className={cx(
        'fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 backdrop:bg-transparent',
        // A non-modal panel must not swallow clicks meant for the page around it.
        !modal && 'pointer-events-none z-40',
      )}
    >
      <AnimatePresence onExitComplete={finishClose}>
        {open && (
          <>
            {modal && (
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
            )}
            <motion.div
              key="panel"
              initial={offscreen[side]}
              animate={{ x: 0, y: 0 }}
              exit={offscreen[side]}
              transition={{ type: 'spring', bounce: 0, duration: 0.36 }}
              drag={side === 'bottom' ? 'y' : false}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.9 }}
              onDragEnd={(e, info) => {
                const height = (e.target as HTMLElement | null)?.closest?.('[data-sheet]')?.getBoundingClientRect().height ?? 400
                if (info.offset.y > height * 0.25 || info.velocity.y > 600) onOpenChange(false)
              }}
              data-sheet
              className={cx(
                'pointer-events-auto fixed flex flex-col border-border-strong bg-surface-overlay shadow-xl',
                panel[side],
                className,
              )}
            >
              {side === 'bottom' && (
                <span
                  aria-hidden
                  onPointerDown={(e) => dragControls.start(e)}
                  className="flex h-5 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing"
                >
                  <span className="h-1 w-10 rounded-full bg-border-strong" />
                </span>
              )}
              <header className={cx('flex items-start gap-3 border-b border-border px-5 py-4', hideHeader && 'sr-only')}>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <h2 id={titleId} className="text-md font-semibold tracking-tight text-fg">
                    {title}
                  </h2>
                  {description && <p className="text-sm text-fg-muted">{description}</p>}
                </div>
                {(onPrevious || onNext) && (
                  <div className="-my-0.5 flex shrink-0 items-center gap-0.5">
                    {position && <span className="mr-1 font-mono text-2xs text-fg-subtle tabular-nums">{position}</span>}
                    <button type="button" aria-label="Item anterior" disabled={!onPrevious} onClick={onPrevious} className={stepButton}>
                      <HugeiconsIcon icon={ArrowUp01Icon} className="size-4" aria-hidden />
                    </button>
                    <button type="button" aria-label="Próximo item" disabled={!onNext} onClick={onNext} className={stepButton}>
                      <HugeiconsIcon icon={ArrowDown01Icon} className="size-4" aria-hidden />
                    </button>
                    <span aria-hidden className="mx-1 h-4 w-px bg-border" />
                  </div>
                )}
                {!hideHeader && (
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Fechar"
                  className="-mr-1.5 grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
                </button>
                )}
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

  if (modal) return element
  return mounted ? createPortal(element, document.body) : null
}
