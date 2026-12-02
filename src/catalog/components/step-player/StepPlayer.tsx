import { useEffect, useId } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface PlayerStep {
  title: string
  description?: string
}

export interface StepPlayerProps {
  steps: PlayerStep[]
  /** Index of the current step (0-based). */
  index: number
  onIndexChange: (index: number) => void
  /** When true, moves to the next step every `interval` ms and stops at the last one. */
  playing?: boolean
  onPlayingChange?: (playing: boolean) => void
  interval?: number
  /** Accessible name of the group. */
  label?: string
  className?: string
}

/**
 * A guided sequence you can walk step by step or let play. The list marks the current
 * step with aria-current="step" and the status line is a polite live region, so playing
 * is announced without taking focus. Playback stops on its own at the last step.
 */
export function StepPlayer({ steps, index, onIndexChange, playing = false, onPlayingChange, interval = 2500, label = 'Passo a passo', className }: StepPlayerProps) {
  const id = useId()
  const last = steps.length - 1
  const current = steps[Math.min(index, last)]

  useEffect(() => {
    if (!playing) return
    if (index >= last) {
      onPlayingChange?.(false)
      return
    }
    const t = window.setTimeout(() => onIndexChange(index + 1), interval)
    return () => window.clearTimeout(t)
  }, [playing, index, last, interval, onIndexChange, onPlayingChange])

  const btn =
    'inline-flex h-8 items-center justify-center rounded-md border border-border bg-surface px-3 text-sm font-medium text-fg-muted hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-40 pointer-coarse:h-11'
  return (
    <section aria-label={label} className={cx('flex w-full flex-col gap-4', className)}>
      <ol className="flex gap-1.5">
        {steps.map((s, i) => (
          <li key={s.title} className="min-w-0 flex-1">
            <button
              type="button"
              aria-current={i === index ? 'step' : undefined}
              aria-label={`Passo ${i + 1} de ${steps.length}: ${s.title}`}
              onClick={() => {
                onPlayingChange?.(false)
                onIndexChange(i)
              }}
              className="group flex w-full flex-col gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span aria-hidden className="relative block h-1 w-full overflow-hidden rounded-full bg-muted">
                <span
                  className={cx('absolute inset-0 origin-left rounded-full bg-primary transition-transform duration-300 motion-reduce:transition-none', i <= index ? 'scale-x-100' : 'scale-x-0')}
                />
              </span>
              <span className={cx('truncate text-xs', i === index ? 'font-medium text-fg' : 'text-fg-subtle group-hover:text-fg-muted')}>{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <div id={`${id}-live`} aria-live="polite" className="min-h-14 rounded-lg border border-border bg-surface p-3">
        <p className="text-sm font-medium text-fg">
          {index + 1}. {current?.title}
        </p>
        {current?.description && <p className="mt-1 text-sm text-fg-muted">{current.description}</p>}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" className={btn} disabled={index <= 0} onClick={() => onIndexChange(index - 1)}>
          Anterior
        </button>
        {onPlayingChange && (
          <button
            type="button"
            className={btn}
            aria-pressed={playing}
            onClick={() => {
              if (!playing && index >= last) onIndexChange(0)
              onPlayingChange(!playing)
            }}
          >
            {playing ? 'Pausar' : 'Reproduzir'}
          </button>
        )}
        <button type="button" className={btn} disabled={index >= last} onClick={() => onIndexChange(index + 1)}>
          Próximo
        </button>
        <span className="ml-auto shrink-0 whitespace-nowrap text-xs tabular-nums text-fg-subtle">
          {index + 1} / {steps.length}
        </span>
      </div>
    </section>
  )
}
