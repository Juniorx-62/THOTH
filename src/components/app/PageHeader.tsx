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
    <header className={cn('page-rule flex flex-col gap-4 pb-6', className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 max-w-2xl flex-col gap-1.5">
          {eyebrow && <span className="inscription text-fg-subtle">{eyebrow}</span>}
          <h1 className="text-2xl font-semibold tracking-tight text-fg text-balance">{title}</h1>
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

/**
 * Section title. Sections carry a single heading — the inscription label is
 * reserved for page eyebrows and technical metadata, so it keeps its weight.
 */
export function SectionHeader({ title, action, id, level = 2 }: { title: string; action?: ReactNode; id?: string; level?: 2 | 3 }) {
  // A section inside a larger one (the home page groups) is an h3, so the outline matches the sizes.
  const Heading = level === 3 ? 'h3' : 'h2'
  return (
    <div className="mb-3 flex min-h-control-sm items-center justify-between gap-4">
      <Heading id={id} className="text-md font-medium tracking-tight text-fg">
        {title}
      </Heading>
      {action}
    </div>
  )
}
