import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { LoaderCircleIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface SaveBarProps {
  /** Show the bar — usually `dirty` from useDirty(). */
  open: boolean
  onSave: () => void
  onDiscard: () => void
  saving?: boolean
  /** Number of changed fields, shown next to the message. */
  changes?: number
  message?: ReactNode
  saveLabel?: string
  discardLabel?: string
  /**
   * sticky: pinned to the bottom of the scrolling section (default).
   * floating: fixed to the bottom of the viewport, centred.
   */
  placement?: 'sticky' | 'floating'
  /** Ctrl/⌘ + S saves while the bar is open. */
  saveShortcut?: boolean
  className?: string
}

/**
 * "You have unsaved changes" bar. It appears only while the form differs
 * from what was last saved, so Save is never a dead button.
 */
export function SaveBar({
  open,
  onSave,
  onDiscard,
  saving,
  changes,
  message = 'Você tem alterações não salvas',
  saveLabel = 'Salvar alterações',
  discardLabel = 'Descartar',
  placement = 'sticky',
  saveShortcut = true,
  className,
}: SaveBarProps) {
  useEffect(() => {
    if (!open || !saveShortcut) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        if (!saving) onSave()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, saveShortcut, saving, onSave])

  return (
    <div
      className={cx(
        'pointer-events-none z-30',
        placement === 'sticky' ? 'sticky bottom-0 pt-3 pb-3' : 'fixed inset-x-0 bottom-4 flex justify-center px-4',
        className,
      )}
    >
      {/* Announce appearance once; the region itself stays quiet afterwards. */}
      <p className="sr-only" aria-live="polite">
        {open ? `${typeof message === 'string' ? message : 'Alterações não salvas'}${changes ? ` (${changes})` : ''}` : ''}
      </p>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            role="region"
            aria-label="Alterações não salvas"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={cx(
              'pointer-events-auto flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border-strong bg-surface-overlay px-4 py-2.5 shadow-lg',
              placement === 'floating' ? 'w-full max-w-xl' : 'w-full',
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-2.5 text-sm text-fg">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-warning" />
              <span className="truncate">{message}</span>
              {changes ? (
                <span className="shrink-0 rounded-md bg-muted px-1.5 font-mono text-2xs leading-5 text-fg-muted tabular-nums">{changes}</span>
              ) : null}
            </span>
            <span className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={onDiscard}
                disabled={saving}
                className="h-control-sm rounded-md px-2.5 text-sm font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50"
              >
                {discardLabel}
              </button>
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                aria-busy={saving || undefined}
                className="inline-flex h-control-sm items-center gap-1.5 rounded-md bg-primary px-3 text-sm font-medium text-primary-fg shadow-xs transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait"
              >
                {saving && <HugeiconsIcon icon={LoaderCircleIcon} className="size-3.5 animate-spin" aria-hidden />}
                {saveLabel}
              </button>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
