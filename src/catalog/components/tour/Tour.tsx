import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface TourStep {
  /** CSS selector of the element to highlight. */
  target: string
  title: string
  body: string
}

export interface TourProps {
  steps: TourStep[]
  open: boolean
  onClose: (completed: boolean) => void
  /** Padding around the highlighted element. */
  padding?: number
}

type Rect = { top: number; left: number; width: number; height: number }

/**
 * Guided tour: dims the page except the current target, explains it in a
 * small dialog beside it and steps with Back/Next or ←/→. Escape or Skip
 * ends it; focus returns to where the person was.
 */
export function Tour({ steps, open, onClose, padding = 6 }: TourProps) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState<Rect | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const returnFocus = useRef<HTMLElement | null>(null)
  const step = steps[index]
  const last = index === steps.length - 1

  const measure = useCallback(() => {
    const el = step && document.querySelector<HTMLElement>(step.target)
    if (!el) return setRect(null)
    const r = el.getBoundingClientRect()
    setRect({ top: r.top - padding, left: r.left - padding, width: r.width + padding * 2, height: r.height + padding * 2 })
  }, [step, padding])

  // A layout effect declared before the one that focuses the card, so it
  // records where focus was *before* the tour took it.
  useLayoutEffect(() => {
    if (!open) return
    returnFocus.current = document.activeElement as HTMLElement | null
    setIndex(0)
    return () => returnFocus.current?.focus?.()
  }, [open])

  useLayoutEffect(() => {
    if (!open || !step) return
    document.querySelector(step.target)?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    measure()
    card.current?.focus()
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    return () => {
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
    }
  }, [open, step, measure])

  if (!open || !step || typeof document === 'undefined') return null

  const finish = (completed: boolean) => onClose(completed)
  const next = () => (last ? finish(true) : setIndex((i) => i + 1))
  const back = () => setIndex((i) => Math.max(0, i - 1))

  // Card below the target when there is room, otherwise above; clamped to the viewport.
  const cardW = 300
  const below = rect ? rect.top + rect.height + 180 < window.innerHeight : true
  const top = rect ? (below ? rect.top + rect.height + 10 : Math.max(8, rect.top - 10 - 170)) : window.innerHeight / 2 - 80
  const left = rect ? Math.min(Math.max(8, rect.left), window.innerWidth - cardW - 8) : window.innerWidth / 2 - cardW / 2

  return createPortal(
    <>
      {/* Spotlight: one element whose huge shadow dims everything else. */}
      <div
        aria-hidden
        onClick={() => finish(false)}
        className="fixed z-[60] rounded-lg transition-[top,left,width,height] duration-300 ease-out"
        style={
          rect
            ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height, boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.55)' }
            : { inset: 0, background: 'rgb(0 0 0 / 0.55)' }
        }
      />
      <div
        ref={card}
        role="dialog"
        aria-modal="false"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape') finish(false)
          else if (e.key === 'ArrowRight') next()
          else if (e.key === 'ArrowLeft') back()
        }}
        className="fixed z-[61] flex flex-col gap-3 rounded-xl border border-border-strong bg-surface-overlay p-4 shadow-xl outline-none transition-[top,left] duration-300 ease-out"
        style={{ top, left, width: cardW }}
      >
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase" aria-live="polite">
              Etapa {index + 1} de {steps.length}
            </span>
            <h2 id="tour-title" className="text-sm font-semibold text-fg">
              {step.title}
            </h2>
          </div>
          <button type="button" onClick={() => finish(false)} aria-label="Pular tour" className="-mt-1 -mr-1 grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg pointer-coarse:size-10">
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
          </button>
        </div>
        <p id="tour-body" className="text-sm text-fg-muted">
          {step.body}
        </p>
        <div className="flex items-center gap-2">
          <span aria-hidden className="mr-auto flex gap-1">
            {steps.map((_, i) => (
              <span key={i} className={cx('h-1.5 rounded-full transition-[background-color]', i === index ? 'w-4 bg-primary' : 'w-1.5 bg-border-strong')} />
            ))}
          </span>
          {index > 0 && (
            <button type="button" onClick={back} className="h-7 rounded-md px-2.5 text-sm text-fg-muted hover:bg-muted hover:text-fg pointer-coarse:h-10">
              Voltar
            </button>
          )}
          <button type="button" onClick={next} className="h-7 rounded-md bg-primary px-3 text-sm font-medium text-primary-fg hover:bg-primary-hover pointer-coarse:h-10">
            {last ? 'Concluir' : 'Avançar'}
          </button>
        </div>
      </div>
    </>,
    document.body,
  )
}
