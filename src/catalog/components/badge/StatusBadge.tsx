import type { ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type BadgeTone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'
export type BadgeAppearance = 'soft' | 'solid' | 'outline'

const tones: Record<BadgeAppearance, Record<BadgeTone, string>> = {
  soft: {
    neutral: 'bg-muted text-fg-muted',
    primary: 'bg-primary/14 text-primary-emphasis',
    success: 'bg-success/14 text-success',
    warning: 'bg-warning/14 text-warning',
    error: 'bg-error/14 text-error',
    info: 'bg-info/14 text-info',
  },
  solid: {
    neutral: 'bg-fg-muted text-background',
    primary: 'bg-primary text-primary-fg',
    success: 'bg-success text-background',
    warning: 'bg-warning text-background',
    error: 'bg-error text-background',
    info: 'bg-info text-background',
  },
  outline: {
    neutral: 'border border-border-strong text-fg-muted',
    primary: 'border border-primary/45 text-primary-emphasis',
    success: 'border border-success/45 text-success',
    warning: 'border border-warning/45 text-warning',
    error: 'border border-error/45 text-error',
    info: 'border border-info/45 text-info',
  },
}

const dots: Record<BadgeTone, string> = {
  neutral: 'bg-fg-subtle',
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
}

const sizes = {
  sm: 'h-5 gap-1 rounded-md px-1.5 text-xs [&_svg]:size-3',
  md: 'h-6 gap-1.5 rounded-md px-2 text-sm [&_svg]:size-3.5',
}

export interface StatusBadgeProps {
  tone?: BadgeTone
  appearance?: BadgeAppearance
  size?: keyof typeof sizes
  /** Leading status dot. `pulse` animates it for live states (respects reduced motion). */
  dot?: boolean | 'pulse'
  /** Leading icon — decorative, the label carries the meaning. */
  icon?: ReactNode
  className?: string
  children: ReactNode
}

/**
 * Compact status label. Colour is never the only signal: the text names the
 * state, and the dot/icon only reinforce it.
 */
export function StatusBadge({ tone = 'neutral', appearance = 'soft', size = 'sm', dot, icon, className, children }: StatusBadgeProps) {
  return (
    <span className={cx('inline-flex w-fit shrink-0 items-center font-medium whitespace-nowrap', sizes[size], tones[appearance][tone], className)}>
      {dot && (
        <span aria-hidden className="relative grid size-1.5 place-items-center">
          {dot === 'pulse' && (
            <span className={cx('absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping', appearance === 'solid' ? 'bg-current' : dots[tone])} />
          )}
          <span className={cx('relative inline-flex size-1.5 rounded-full', appearance === 'solid' ? 'bg-current' : dots[tone])} />
        </span>
      )}
      {icon && <span aria-hidden className="inline-flex">{icon}</span>}
      {children}
    </span>
  )
}
