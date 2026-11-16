import type { ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, AlertCircleIcon, Cancel01Icon, CheckmarkCircle02Icon, InformationCircleIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type AlertTone = 'info' | 'success' | 'warning' | 'error' | 'neutral'
export type AlertAppearance = 'soft' | 'outline' | 'accent'

const toneText: Record<AlertTone, string> = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  error: 'text-error',
  neutral: 'text-fg-muted',
}

const appearances: Record<AlertAppearance, Record<AlertTone, string>> = {
  soft: {
    info: 'border border-info/25 bg-info/8',
    success: 'border border-success/25 bg-success/8',
    warning: 'border border-warning/30 bg-warning/8',
    error: 'border border-error/30 bg-error/8',
    neutral: 'border border-border bg-background-subtle',
  },
  outline: {
    info: 'border border-info/45 bg-surface',
    success: 'border border-success/45 bg-surface',
    warning: 'border border-warning/45 bg-surface',
    error: 'border border-error/45 bg-surface',
    neutral: 'border border-border-strong bg-surface',
  },
  accent: {
    info: 'border border-border border-l-[3px] border-l-info bg-surface',
    success: 'border border-border border-l-[3px] border-l-success bg-surface',
    warning: 'border border-border border-l-[3px] border-l-warning bg-surface',
    error: 'border border-border border-l-[3px] border-l-error bg-surface',
    neutral: 'border border-border border-l-[3px] border-l-fg-subtle bg-surface',
  },
}

const defaultIcons: Record<AlertTone, ReactNode> = {
  info: <HugeiconsIcon icon={InformationCircleIcon} aria-hidden />,
  success: <HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />,
  warning: <HugeiconsIcon icon={Alert02Icon} aria-hidden />,
  error: <HugeiconsIcon icon={AlertCircleIcon} aria-hidden />,
  neutral: <HugeiconsIcon icon={InformationCircleIcon} aria-hidden />,
}

export interface AlertProps {
  tone?: AlertTone
  appearance?: AlertAppearance
  title?: ReactNode
  children?: ReactNode
  /** Replace the tone's icon, or pass `false` to hide it. */
  icon?: ReactNode | false
  /** Buttons or links rendered under the text (or beside it when compact). */
  actions?: ReactNode
  /** Single-line layout for tight spaces, e.g. above a table with data still visible. */
  compact?: boolean
  onDismiss?: () => void
  /**
   * Announce the alert when it appears (role="alert" for errors and warnings,
   * role="status" otherwise). Leave off for alerts present on page load.
   */
  live?: boolean
  className?: string
}

/**
 * Inline message tied to part of a page. Use it only when someone needs to
 * know or do something — at most one per area.
 */
export function Alert({
  tone = 'info',
  appearance = 'soft',
  title,
  children,
  icon,
  actions,
  compact,
  onDismiss,
  live,
  className,
}: AlertProps) {
  const role = live ? (tone === 'error' || tone === 'warning' ? 'alert' : 'status') : undefined
  const glyph = icon === false ? null : (icon ?? defaultIcons[tone])
  return (
    <div
      role={role}
      className={cx(
        'flex w-full gap-3 rounded-lg text-sm',
        compact ? 'items-center px-3 py-2' : 'items-start px-4 py-3',
        appearances[appearance][tone],
        className,
      )}
    >
      {glyph && <span aria-hidden className={cx('inline-flex shrink-0 [&_svg]:size-4', !compact && 'mt-0.5', toneText[tone])}>{glyph}</span>}
      <div className={cx('flex min-w-0 flex-1', compact ? 'flex-wrap items-center gap-x-3 gap-y-1' : 'flex-col gap-1')}>
        {title && <p className="font-medium text-fg">{title}</p>}
        {children && <div className="text-fg-muted [&_a]:font-medium [&_a]:text-fg [&_a]:underline [&_a]:underline-offset-2">{children}</div>}
        {actions && <div className={cx('flex flex-wrap items-center gap-2', !compact && 'pt-1.5', compact && 'ml-auto')}>{actions}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar"
          className={cx(
            '-mr-1 grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring',
            !compact && '-mt-0.5',
          )}
        >
          <HugeiconsIcon icon={Cancel01Icon} className="size-3.5" aria-hidden />
        </button>
      )}
    </div>
  )
}
