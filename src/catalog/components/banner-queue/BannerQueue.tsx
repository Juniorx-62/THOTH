import { useEffect, useMemo, useRef, useState, type FocusEvent, type ReactNode } from 'react'
import { useReducedMotionConfig } from 'motion/react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, AlertCircleIcon, ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, InformationCircleIcon, PauseIcon, PlayIcon, Wrench01Icon } from '@hugeicons/core-free-icons'
import { clampIndex, indexAfterChange, nodeText, readingTime, remainingAfterPause, shouldRotate, sortByUrgency, stepIndex } from './rotation'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type BannerTone = 'critical' | 'warning' | 'info' | 'maintenance'

export interface SystemBanner {
  id: string
  tone: BannerTone
  message: ReactNode
  /** Shorter text for narrow screens. */
  short?: ReactNode
  action?: { label: string; onClick: () => void }
  /** Critical banners usually can’t be dismissed until resolved. */
  dismissible?: boolean
}

export interface BannerQueueProps {
  banners: SystemBanner[]
  onDismiss?: (id: string) => void
  /**
   * Rotates the banners by itself, each one for as long as its text takes to
   * read. It waits while the mouse is over the strip, while focus is inside
   * it, after a tap (until the next tap elsewhere), while the tab is hidden
   * and when the pause button is pressed. With reduced motion, the banners
   * are shown as a list and nothing rotates. Off by default.
   */
  autoRotate?: boolean
  /** Thin line at the bottom of the strip that shows the time left (automatic mode only). */
  showTimer?: boolean
  /** The shortest time a banner stays, in seconds (automatic mode only). */
  minSeconds?: number
  className?: string
}

const priority: Record<BannerTone, number> = { critical: 0, warning: 1, maintenance: 2, info: 3 }

const tones: Record<BannerTone, { bar: string; icon: ReactNode; label: string }> = {
  critical: { bar: 'bg-[color-mix(in_oklab,var(--color-error)_72%,black)] text-white', icon: <HugeiconsIcon icon={AlertCircleIcon} aria-hidden />, label: 'Crítico' },
  warning: { bar: 'bg-warning text-black', icon: <HugeiconsIcon icon={Alert02Icon} aria-hidden />, label: 'Atenção' },
  maintenance: { bar: 'bg-fg text-background', icon: <HugeiconsIcon icon={Wrench01Icon} aria-hidden />, label: 'Manutenção' },
  info: { bar: 'bg-primary text-primary-fg', icon: <HugeiconsIcon icon={InformationCircleIcon} aria-hidden />, label: 'Aviso' },
}

/** What one strip shows besides the message. */
interface BarOptions {
  role?: 'alert' | 'status'
  /** Arrows and the “1 de 3” count. */
  nav?: boolean
  /** Pause button (automatic mode). */
  pause?: boolean
  /** Time-left line (automatic mode, the strip on screen). */
  timer?: boolean
  /** A copy that only holds the space, so the slot keeps its height. */
  ghost?: boolean
  /** The strip fades in when it takes its turn. */
  turn?: boolean
}

/**
 * Account-wide banners in one slot above the app: the most urgent shows
 * first, the rest wait behind “1 of 3” arrows instead of stacking up and
 * pushing the page down. With `autoRotate` they also take turns by
 * themselves, at the pace of reading.
 */
export function BannerQueue({ banners, onDismiss, autoRotate = false, showTimer = true, minSeconds = 6, className }: BannerQueueProps) {
  const sorted = useMemo(() => sortByUrgency(banners, priority), [banners])
  const count = sorted.length
  const [index, setIndex] = useState(0)
  const [hovering, setHovering] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const [touched, setTouched] = useState(false)
  const [tabHidden, setTabHidden] = useState(false)
  const [paused, setPaused] = useState(false)
  /** What the screen reader says after a change made by the person (never after an automatic one). */
  const [announce, setAnnounce] = useState('')
  const reduced = useReducedMotionConfig() ?? false
  const root = useRef<HTMLElement | null>(null)

  const idsKey = sorted.map((b) => b.id).join('\u0000')
  const previousIds = useRef<string[] | null>(null)

  useEffect(() => setIndex((i) => clampIndex(i, count)), [count])

  // A banner arrived: back to the first one. Some left: stay on the one on screen.
  useEffect(() => {
    const ids = idsKey ? idsKey.split('\u0000') : []
    const before = previousIds.current ?? ids
    previousIds.current = ids
    if (autoRotate) setIndex((i) => indexAfterChange(before, i, ids))
  }, [idsKey, autoRotate])

  useEffect(() => {
    if (!autoRotate) return
    const update = () => setTabHidden(document.visibilityState === 'hidden')
    update()
    document.addEventListener('visibilitychange', update)
    return () => document.removeEventListener('visibilitychange', update)
  }, [autoRotate])

  // A touch has no “mouse over”: tapping the strip holds the rotation until the next tap elsewhere.
  useEffect(() => {
    if (!touched) return
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setTouched(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [touched])

  const at = clampIndex(index, count)
  const shown = sorted[at]
  const shownId = shown?.id ?? ''
  const ms = useMemo(() => readingTime(nodeText(shown?.message), Math.max(1, minSeconds) * 1000), [shown, minSeconds])
  const running = shouldRotate({ count, auto: autoRotate, reducedMotion: reduced, hovering, focusWithin, touched, tabHidden, paused })

  // Time still owed to the banner on screen: a pause keeps what was left instead of starting over.
  const left = useRef(ms)
  useEffect(() => {
    left.current = ms
  }, [shownId, ms])
  useEffect(() => {
    if (!running) return
    const started = performance.now()
    const timer = window.setTimeout(() => {
      setAnnounce('')
      setIndex((i) => stepIndex(i, count))
    }, left.current)
    return () => {
      window.clearTimeout(timer)
      left.current = remainingAfterPause(left.current, started, performance.now())
    }
  }, [running, shownId, count])

  if (count === 0) return null

  const rotating = autoRotate && count > 1 && !reduced
  const asList = autoRotate && count > 1 && reduced

  const go = (dir: 1 | -1) => {
    const next = stepIndex(at, count, dir)
    setIndex(next)
    const b = sorted[next]
    // Only a change the person made is announced; the automatic ones stay silent.
    if (rotating && b) setAnnounce(`${tones[b.tone].label}: ${nodeText(b.message)}`)
  }

  const bar = (b: SystemBanner, o: BarOptions) => {
    const t = tones[b.tone]
    return (
      <div
        key={b.id}
        role={o.role}
        aria-hidden={o.ghost || undefined}
        inert={o.ghost || undefined}
        className={cx('relative flex min-h-10 items-center gap-2 px-3 text-sm @max-sm:flex-wrap', t.bar, o.ghost && 'invisible', o.turn && 'animate-fade-in', rotating && 'col-start-1 row-start-1')}
      >
        <span aria-hidden className="inline-flex [&_svg]:size-4">
          {t.icon}
        </span>
        <span className="sr-only">{t.label}: </span>
        <span className="min-w-0 flex-1 py-2 @max-sm:basis-[calc(100%-2rem)]">
          {b.short ? (
            <>
              <span className="@max-lg:hidden">{b.message}</span>
              <span className="@lg:hidden">{b.short}</span>
            </>
          ) : (
            b.message
          )}
        </span>
        {b.action && (
          <button type="button" onClick={b.action.onClick} className="shrink-0 rounded-md bg-black/15 px-2.5 py-1 text-xs font-medium outline-offset-[-2px] hover:bg-black/25 pointer-coarse:py-2">
            {b.action.label}
          </button>
        )}
        {o.nav && (
          <span className="flex shrink-0 items-center">
            <button type="button" aria-label="Mensagem anterior" onClick={() => go(-1)} className="grid size-6 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
              <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" aria-hidden />
            </button>
            <span className={cx('px-1 font-mono text-2xs tabular-nums opacity-80', rotating && '@max-sm:sr-only')}>
              {sorted.indexOf(b) + 1} de {count}
            </span>
            <button type="button" aria-label="Próxima mensagem" onClick={() => go(1)} className="grid size-6 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
              <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5" aria-hidden />
            </button>
          </span>
        )}
        {o.pause && (
          <button
            type="button"
            aria-label={paused ? 'Retomar a troca automática' : 'Pausar a troca automática'}
            onClick={() => setPaused((p) => !p)}
            className="grid size-6 shrink-0 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9"
          >
            <HugeiconsIcon icon={paused ? PlayIcon : PauseIcon} className="size-3.5" aria-hidden />
          </button>
        )}
        {b.dismissible && onDismiss && (
          <button type="button" aria-label="Fechar mensagem" onClick={() => {
              // The focused button goes away with the banner, and no blur is sent: free the rotation by hand.
              setFocusWithin(false)
              onDismiss(b.id)
            }}
            className="grid size-6 shrink-0 place-items-center rounded outline-offset-[-2px] hover:bg-black/15 pointer-coarse:size-9">
            <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
          </button>
        )}
        {o.timer && (
          <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-current/15">
            <span className="block h-full origin-left animate-banner-timer bg-current/60" style={{ animationDuration: `${ms}ms`, animationPlayState: running ? 'running' : 'paused' }} />
          </span>
        )}
      </div>
    )
  }

  // One strip at a time, with arrows: the original behavior.
  if (!rotating && !asList) {
    return (
      <section aria-label="Mensagens do sistema" className={cx('@container', className)}>
        {bar(shown, { role: shown.tone === 'critical' ? 'alert' : 'status', nav: count > 1 })}
      </section>
    )
  }

  // Reduced motion: all the banners at once, one under the other, nothing moves.
  if (asList) {
    return (
      <section aria-label="Mensagens do sistema" className={cx('@container', className)}>
        {sorted.map((b) => bar(b, { role: b.tone === 'critical' ? 'alert' : 'status' }))}
      </section>
    )
  }

  const leave = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusWithin(false)
  }

  // Automatic: every strip shares one cell, so the slot has the height of the tallest and the page does not jump.
  return (
    <section
      ref={root}
      aria-label="Mensagens do sistema"
      className={cx('@container', className)}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') setHovering(true)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') setHovering(false)
      }}
      onPointerDown={(e) => {
        if (e.pointerType === 'touch') setTouched(true)
      }}
      onFocus={() => setFocusWithin(true)}
      onBlur={leave}
    >
      {/* No live region on the strips: an automatic change must not interrupt the screen reader. */}
      <div className="grid">
        {sorted.map((b) => {
          const here = b.id === shownId
          // The copies carry the same buttons (hidden, out of reach) so each strip wraps its text the way it will when it takes its turn.
          return bar(b, { nav: true, pause: true, timer: here && showTimer, ghost: !here, turn: here })
        })}
      </div>
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announce}
      </div>
    </section>
  )
}
