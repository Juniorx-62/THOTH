const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface HuddleParticipant {
  id: string
  name: string
  /** Is talking right now. */
  speaking?: boolean
  muted?: boolean
}

export interface HuddleBarProps {
  /** Name of the call, e.g. "Revisão do lançamento". */
  title: string
  participants: HuddleParticipant[]
  /** Is the current person muted. */
  muted: boolean
  onMutedChange: (muted: boolean) => void
  onLeave: () => void
  /** How many avatars to draw before "+N". */
  maxVisible?: number
  className?: string
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')

const tones = ['bg-primary/20 text-primary-emphasis', 'bg-chart-3/25 text-fg', 'bg-accent/25 text-fg', 'bg-muted text-fg']

/**
 * Compact bar for a voice call: stacked avatars (a ring marks who is speaking), a mute
 * toggle and a leave button. Who is talking is also written as text for screen readers, so the
 * ring is never the only signal.
 */
export function HuddleBar({ title, participants, muted, onMutedChange, onLeave, maxVisible = 4, className }: HuddleBarProps) {
  const shown = participants.slice(0, maxVisible)
  const extra = participants.length - shown.length
  const talking = participants.filter((p) => p.speaking).map((p) => p.name)
  const btn = 'grid size-9 place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring pointer-coarse:size-11'
  return (
    <section aria-label={`Chamada: ${title}`} className={cx('flex w-full items-center gap-3 rounded-2xl border border-border bg-surface p-2.5 pl-3', className)}>
      <div className="flex shrink-0 -space-x-2" aria-hidden>
        {shown.map((p, i) => (
          <span
            key={p.id}
            title={p.name}
            className={cx(
              'relative grid size-9 place-items-center rounded-full border-2 border-surface text-xs font-semibold',
              tones[i % tones.length],
              p.speaking && 'ring-2 ring-primary ring-offset-1 ring-offset-surface',
            )}
          >
            {initials(p.name)}
          </span>
        ))}
        {extra > 0 && <span className="relative grid size-9 place-items-center rounded-full border-2 border-surface bg-muted text-xs font-semibold text-fg-muted">+{extra}</span>}
      </div>
      <div className="min-w-0 flex-1">
        <p title={title} className="truncate text-sm font-medium text-fg">{title}</p>
        <p className="truncate text-xs text-fg-subtle" aria-live="polite">
          {talking.length ? `${talking.join(', ')} ${talking.length === 1 ? 'está falando' : 'estão falando'}` : `${participants.length} ${participants.length === 1 ? 'pessoa' : 'pessoas'} na chamada`}
        </p>
      </div>
      <button
        type="button"
        aria-pressed={muted}
        aria-label={muted ? 'Ativar o microfone' : 'Silenciar o microfone'}
        onClick={() => onMutedChange(!muted)}
        className={cx(btn, muted ? 'bg-error/15 text-error' : 'bg-muted text-fg hover:bg-border')}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          {muted && <path d="M4 4l16 16" />}
        </svg>
      </button>
      <button type="button" aria-label="Sair da chamada" onClick={onLeave} className={cx(btn, 'bg-error text-primary-fg hover:opacity-90')}>
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 8l-4 4 4 4M6 12h10" />
        </svg>
      </button>
    </section>
  )
}
