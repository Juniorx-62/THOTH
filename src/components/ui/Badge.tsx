import type { ReactNode } from 'react'
import { cn } from '~/lib/utils'

export type BadgeTone = 'neutral' | 'primary' | 'accent' | 'success' | 'warning' | 'error' | 'info' | 'outline'

const tones: Record<BadgeTone, string> = {
  neutral: 'bg-muted text-fg-muted',
  primary: 'bg-primary/14 text-primary-emphasis',
  accent: 'bg-accent/14 text-accent',
  success: 'bg-success/14 text-success',
  warning: 'bg-warning/14 text-warning',
  error: 'bg-error/14 text-error',
  info: 'bg-info/14 text-info',
  outline: 'border border-border-strong text-fg-muted',
}

export function Badge({
  tone = 'neutral',
  mono,
  className,
  children,
}: {
  tone?: BadgeTone
  mono?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <span
      className={cn(
        'inline-flex h-5 shrink-0 items-center gap-1 rounded-md px-1.5 text-xs font-medium whitespace-nowrap [&_svg]:size-3',
        mono && 'font-mono text-[11px] tracking-tight',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  )
}
