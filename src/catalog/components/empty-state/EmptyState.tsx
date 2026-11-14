import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface EmptyStateProps {
  title: string
  description?: ReactNode
  /** Lucide icon or any small graphic. Defaults to the concentric "disc" motif. */
  icon?: ReactNode
  /** Primary and secondary actions. */
  actions?: ReactNode
  variant?: 'default' | 'dashed' | 'compact'
  className?: string
}

/** Concentric construction rings — THOTH's empty-state motif. */
function DiscMotif({ children }: { children?: ReactNode }) {
  return (
    <div className="relative grid size-20 place-items-center" aria-hidden>
      <svg viewBox="0 0 80 80" className="absolute inset-0 size-full text-border-strong">
        <circle cx="40" cy="40" r="39" fill="none" stroke="currentColor" strokeDasharray="2 4" />
        <circle cx="40" cy="40" r="28" fill="none" stroke="currentColor" opacity="0.7" />
        <line x1="0" y1="40" x2="80" y2="40" stroke="currentColor" opacity="0.35" />
      </svg>
      <span className="relative grid size-10 place-items-center rounded-xl border border-border-strong bg-surface-elevated text-fg-muted shadow-sm [&_svg]:size-5">
        {children}
      </span>
    </div>
  )
}

export function EmptyState({ title, description, icon, actions, variant = 'default', className }: EmptyStateProps) {
  const compact = variant === 'compact'
  return (
    <div
      className={cx(
        'flex flex-col items-center justify-center text-center',
        compact ? 'gap-2 px-4 py-6' : 'gap-4 px-6 py-12',
        variant === 'dashed' && 'rounded-xl border border-dashed border-border-strong',
        className,
      )}
    >
      {compact ? (
        icon && <span className="text-fg-subtle [&_svg]:size-5">{icon}</span>
      ) : (
        <DiscMotif>{icon}</DiscMotif>
      )}
      <div className="flex max-w-sm flex-col gap-1">
        <h3 className={cx('font-medium text-fg', compact ? 'text-sm' : 'text-md')}>{title}</h3>
        {description && <p className="text-sm text-fg-muted text-balance">{description}</p>}
      </div>
      {actions && <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
    </div>
  )
}
