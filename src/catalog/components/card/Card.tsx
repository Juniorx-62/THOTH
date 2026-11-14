import type { HTMLAttributes, ReactNode } from 'react'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export type CardVariant = 'default' | 'elevated' | 'outline' | 'interactive' | 'ghost'
export type CardPadding = 'none' | 'sm' | 'md' | 'lg'

const variants: Record<CardVariant, string> = {
  default: 'border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)]',
  elevated: 'border border-border bg-surface-elevated shadow-[var(--shadow-highlight),var(--shadow-md)]',
  outline: 'border border-border-strong bg-transparent',
  interactive:
    'border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-[border-color,background-color,transform] duration-200 hover:border-border-strong hover:bg-surface-elevated has-[a:focus-visible,button:focus-visible]:outline-2 has-[a:focus-visible,button:focus-visible]:outline-ring',
  ghost: 'bg-muted/50',
}

const paddings: Record<CardPadding, string> = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' }

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant
  padding?: CardPadding
}

export function Card({ variant = 'default', padding = 'md', className, ...props }: CardProps) {
  return <div className={cx('relative rounded-xl', variants[variant], paddings[padding], className)} {...props} />
}

export function CardHeader({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cx('flex items-start justify-between gap-4', className)}>
      <div className="flex min-w-0 flex-col gap-1">
        <h3 className="text-md font-medium tracking-tight text-fg">{title}</h3>
        {description && <p className="text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('mt-4 flex items-center gap-2 border-t border-border pt-4', className)} {...props} />
}
