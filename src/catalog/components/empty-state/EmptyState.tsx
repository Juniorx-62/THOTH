import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface EmptyStateProps {
  title: string
  description?: ReactNode
  /** An icon (e.g. `<HugeiconsIcon icon={InboxIcon} />`) or any small graphic. Defaults to the concentric "disc" motif. */
  icon?: ReactNode
  /** Primary and secondary actions. */
  actions?: ReactNode
  /**
   * How much space the emptiness owns:
   * - inline: one line inside a table row or list ("No invoices yet · Create one")
   * - compact: inside a chart or small card
   * - default / dashed: a section or panel
   * - page: the whole screen, with a larger motif and heading
   */
  variant?: 'inline' | 'compact' | 'default' | 'dashed' | 'page'
  className?: string
}

/** Concentric construction rings — THOTH's empty-state motif. */
function DiscMotif({ children, large }: { children?: ReactNode; large?: boolean }) {
  return (
    <div className={cx('relative grid place-items-center', large ? 'size-32' : 'size-20')} aria-hidden>
      <svg viewBox="0 0 80 80" className="absolute inset-0 size-full text-border-strong">
        <circle cx="40" cy="40" r="39" fill="none" stroke="currentColor" strokeDasharray="2 4" />
        <circle cx="40" cy="40" r="28" fill="none" stroke="currentColor" opacity="0.7" />
        <line x1="0" y1="40" x2="80" y2="40" stroke="currentColor" opacity="0.35" />
      </svg>
      <span
        className={cx(
          'relative grid place-items-center border border-border-strong bg-surface-elevated text-fg-muted shadow-sm',
          large ? 'size-14 rounded-2xl [&_svg]:size-7' : 'size-10 rounded-xl [&_svg]:size-5',
        )}
      >
        {children}
      </span>
    </div>
  )
}

export function EmptyState({ title, description, icon, actions, variant = 'default', className }: EmptyStateProps) {
  const compact = variant === 'compact'
  if (variant === 'inline') {
    return (
      <div role="status" className={cx('flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3 py-4 text-sm', className)}>
        {icon && <span className="text-fg-subtle [&_svg]:size-4" aria-hidden>{icon}</span>}
        <span className="font-medium text-fg">{title}</span>
        {description && <span className="text-fg-muted">{description}</span>}
        {actions && <span className="flex items-center gap-2">{actions}</span>}
      </div>
    )
  }
  const page = variant === 'page'
  const Heading = page ? 'h1' : 'h3'
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 px-4 py-6' : page ? 'min-h-[60vh] gap-6 px-6 py-16' : 'gap-4 px-6 py-12',
        variant === 'dashed' && 'rounded-xl border border-dashed border-border-strong',
        className,
      )}
    >
      {compact ? (
        icon && <span className="text-fg-subtle [&_svg]:size-5">{icon}</span>
      ) : (
        <DiscMotif large={page}>{icon}</DiscMotif>
      )}
      <div className={cx('flex flex-col', page ? 'max-w-md gap-2' : 'max-w-sm gap-1')}>
        <Heading className={cx('font-medium text-fg', compact ? 'text-sm' : page ? 'text-2xl tracking-tight' : 'text-md')}>{title}</Heading>
        {description && <p className={cx('text-fg-muted text-balance', page ? 'text-base' : 'text-sm')}>{description}</p>}
      </div>
      {actions && <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </div>
  )
}
