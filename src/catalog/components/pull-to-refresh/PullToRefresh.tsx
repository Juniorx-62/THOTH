import { useRef, useState, type PointerEvent, type ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PullToRefreshProps {
  /** Runs when the person pulls past the threshold or presses "Atualizar". Resolve when done. */
  onRefresh: () => Promise<unknown> | void
  children: ReactNode
  /** How far (px) to pull before releasing refreshes. */
  threshold?: number
  /** Height (px) of the scrolling area; the content scrolls inside it. */
  height?: number
  /** Hide the visible "Atualizar" button (keep it only if gestures are the whole interface). */
  showButton?: boolean
  className?: string
}

/**
 * Pull-down refresh for a scrolling area. The gesture is a shortcut, never the only way:
 * a real "Atualizar" button does the same job for keyboard, mouse and screen reader users,
 * and the result is announced in a polite live region.
 */
export function PullToRefresh({ onRefresh, children, threshold = 64, height = 280, showButton = true, className }: PullToRefreshProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const start = useRef<number | null>(null)
  const [pull, setPull] = useState(0)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  const run = async () => {
    if (busy) return
    setBusy(true)
    setMessage('Atualizando…')
    try {
      await onRefresh()
      setMessage('Atualizado.')
    } catch {
      setMessage('Não foi possível atualizar.')
    } finally {
      setBusy(false)
      setPull(0)
    }
  }

  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (busy || (scroller.current?.scrollTop ?? 0) > 0) return
    start.current = e.clientY
  }
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (start.current === null) return
    const dy = e.clientY - start.current
    if (dy <= 0) return setPull(0)
    setPull(Math.min(threshold * 1.6, dy * 0.5))
  }
  const up = () => {
    if (start.current === null) return
    start.current = null
    if (pull >= threshold) void run()
    else setPull(0)
  }

  const shown = busy ? threshold * 0.75 : pull
  const ready = pull >= threshold
  return (
    <div className={cx('flex w-full flex-col gap-2', className)}>
      {showButton && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => void run()}
            disabled={busy}
            className="rounded-md px-2 py-1 text-xs font-medium text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-50 pointer-coarse:min-h-11"
          >
            {busy ? 'Atualizando…' : 'Atualizar'}
          </button>
        </div>
      )}
      <div className="relative overflow-hidden rounded-xl border border-border bg-surface" style={{ height }}>
        <div aria-hidden className="absolute inset-x-0 top-0 grid place-items-center text-xs text-fg-subtle" style={{ height: threshold * 0.75, opacity: shown > 8 ? 1 : 0 }}>
          <span className="inline-flex items-center gap-2">
            <svg viewBox="0 0 24 24" className={cx('size-4', busy && 'animate-spin motion-reduce:animate-none')} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ rotate: busy ? undefined : `${ready ? 180 : 0}deg` }}>
              {busy ? <path d="M21 12a9 9 0 1 1-6.2-8.55" /> : <path d="M12 5v14m0 0l-5-5m5 5l5-5" />}
            </svg>
            {busy ? 'Atualizando…' : ready ? 'Solte para atualizar' : 'Puxe para atualizar'}
          </span>
        </div>
        <div
          ref={scroller}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          tabIndex={0}
          aria-label="Conteúdo que pode ser atualizado"
          className="size-full overflow-y-auto overscroll-contain focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          style={{ transform: `translateY(${shown}px)`, transition: start.current === null ? 'transform 200ms ease' : undefined, touchAction: pull > 0 ? 'none' : 'pan-y' }}
        >
          {children}
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        {message}
      </p>
    </div>
  )
}
