import type { ReactNode } from 'react'
import { cn } from '~/lib/utils'

interface PageHeaderProps {
  /** Inscription label above the title. */
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
  className?: string
  children?: ReactNode
}

export function PageHeader({ eyebrow, title, description, actions, className, children }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-4 pb-6', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 max-w-2xl flex-col gap-1.5">
          {eyebrow && <span className="inscription text-fg-subtle">{eyebrow}</span>}
          <h1 className="text-xl font-semibold tracking-tight text-fg text-balance">{title}</h1>
          {description && <p className="text-base text-fg-muted text-balance">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  )
}

/** Standard page container. */
export function Page({ children, className, wide }: { children: ReactNode; className?: string; wide?: boolean }) {
  return (
    <div className={cn('mx-auto w-full px-4 py-6 sm:px-6 lg:px-8 lg:py-8', wide ? 'max-w-none' : 'max-w-(--layout-content-max)', className)}>
      {children}
    </div>
  )
}

/** Section title with inscription label and optional action. */
export function SectionHeader({ label, title, action }: { label?: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-4">
      <div className="flex flex-col gap-1">
        {label && <span className="inscription text-fg-subtle">{label}</span>}
        <h2 className="text-md font-medium tracking-tight text-fg">{title}</h2>
      </div>
      {action}
    </div>
  )
}
