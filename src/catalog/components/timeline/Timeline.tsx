import type { ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, CircleIcon, Tick02Icon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type TimelineState = 'done' | 'current' | 'failed' | 'upcoming'

export interface TimelineEvent {
  id: string
  title: ReactNode
  description?: ReactNode
  /** Shown as written; pass a <time> for machine-readable dates. */
  time?: ReactNode
  state?: TimelineState
  /** Replaces the state marker, e.g. an avatar for activity feeds. */
  marker?: ReactNode
}

export interface TimelineProps {
  events: TimelineEvent[]
  /** Accessible name of the list. */
  label: string
  /** Progress timelines colour the rail up to the current event. */
  variant?: 'activity' | 'progress'
  className?: string
}

const markers: Record<TimelineState, { icon: ReactNode; style: string; spoken: string }> = {
  done: { icon: <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-3" strokeWidth={3} />, style: 'border-success bg-success text-white', spoken: 'concluído' },
  current: { icon: <span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" />, style: 'border-primary bg-primary/14', spoken: 'em andamento' },
  failed: { icon: <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" strokeWidth={3} />, style: 'border-error bg-error text-white', spoken: 'falhou' },
  upcoming: { icon: <HugeiconsIcon icon={CircleIcon} aria-hidden className="size-2 fill-current" />, style: 'border-border-strong bg-surface text-fg-subtle', spoken: 'não iniciado' },
}

/**
 * Vertical sequence of events — an activity feed or the stages of a process
 * (order, deploy, onboarding). Each event states its status in words too.
 */
export function Timeline({ events, label, variant = 'activity', className }: TimelineProps) {
  const reached = events.findIndex((e) => e.state === 'current' || e.state === 'failed')
  return (
    <ol aria-label={label} className={cx('flex flex-col', className)}>
      {events.map((e, i) => {
        const state = e.state ?? 'done'
        const m = markers[state]
        const last = i === events.length - 1
        const railDone = variant === 'progress' && (reached < 0 ? state === 'done' : i < reached)
        return (
          <li key={e.id} aria-current={state === 'current' ? 'step' : undefined} className="relative flex gap-3 pb-6 last:pb-0">
            {!last && (
              <span aria-hidden className={cx('absolute top-7 bottom-1 left-3 w-px -translate-x-1/2', railDone ? 'bg-success' : 'bg-border-strong')} />
            )}
            {e.marker ? (
              <span className="relative z-10 flex size-6 shrink-0 items-center justify-center">{e.marker}</span>
            ) : (
              <span aria-hidden className={cx('relative z-10 grid size-6 shrink-0 place-items-center rounded-full border', m.style)}>
                {m.icon}
              </span>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className={cx('text-sm font-medium', state === 'upcoming' ? 'text-fg-muted' : state === 'failed' ? 'text-error' : 'text-fg')}>
                  {e.title}
                  <span className="sr-only">, {m.spoken}</span>
                </span>
                {e.time && <span className="shrink-0 font-mono text-2xs text-fg-subtle">{e.time}</span>}
              </div>
              {e.description && <div className="text-sm text-fg-muted">{e.description}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
