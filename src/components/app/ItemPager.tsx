import { useId, type ReactNode } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft02Icon, ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { Kbd } from '~/components/ui'
import { useHotkeys } from '~/lib/hotkeys'
import { cn } from '~/lib/utils'
import { SectionHeader } from './PageHeader'

export interface PagerTarget {
  /** Resolved path, e.g. /components/button. */
  href: string
  name: string
  /** Category or group of the neighbour. Shown only when it differs from the current item's. */
  context?: string
}

interface ItemPagerProps {
  /** Accessible name of the navigation, e.g. "Componentes vizinhos". */
  label: string
  prev?: PagerTarget
  next?: PagerTarget
  /** Category or group of the current item. */
  context?: string
  /** Where the item sits, e.g. "3 de 12 em Campos". */
  position?: string
  className?: string
}

/**
 * Previous / next item at the end of a detail page, in the same order as the
 * catalogue grid. K and J move between items from anywhere on the page.
 */
export function ItemPager({ label, prev, next, context, position, className }: ItemPagerProps) {
  const router = useRouter()
  useHotkeys({
    j: () => next && router.history.push(next.href),
    k: () => prev && router.history.push(prev.href),
  })

  if (!prev && !next) return null
  return (
    <nav aria-label={label} className={cn('mt-12 border-t border-border pt-6', className)}>
      <div className="grid gap-3 sm:grid-cols-2">
        {prev && <PagerCard dir="prev" target={prev} context={context} />}
        {next && <PagerCard dir="next" target={next} context={context} />}
      </div>
      {position && (
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-fg-subtle">
          <span className="tabular-nums">{position}</span>
          <span aria-hidden className="hidden items-center gap-1 pointer-fine:inline-flex">
            · <Kbd keys="k" /> anterior <Kbd keys="j" /> próximo
          </span>
        </p>
      )}
    </nav>
  )
}

function PagerCard({ dir, target, context }: { dir: 'prev' | 'next'; target: PagerTarget; context?: string }) {
  const next = dir === 'next'
  const other = target.context && target.context !== context ? target.context : undefined
  return (
    <Link
      to={target.href}
      rel={next ? 'next' : 'prev'}
      aria-keyshortcuts={next ? 'J' : 'K'}
      className={cn(
        'group flex min-w-0 flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-border-strong hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-ring',
        next && 'items-end text-right sm:col-start-2',
      )}
    >
      <span className="inscription inline-flex max-w-full items-center gap-1 text-fg-subtle">
        {!next && <HugeiconsIcon icon={ArrowLeft02Icon} className="size-3 shrink-0 transition-transform group-hover:-translate-x-0.5" aria-hidden />}
        <span className="truncate">
          {next ? 'Próximo' : 'Anterior'}
          {other && ` · ${other}`}
        </span>
        {next && <HugeiconsIcon icon={ArrowRight02Icon} className="size-3 shrink-0 transition-transform group-hover:translate-x-0.5" aria-hidden />}
      </span>
      <span className="max-w-full truncate text-sm font-medium text-fg">{target.name}</span>
    </Link>
  )
}

/** Links to the other items of the same category (or the parts a page uses). */
export function RelatedItems({
  title,
  items,
  action,
  className,
}: {
  title: string
  items: Array<{ href: string; name: string }>
  action?: ReactNode
  className?: string
}) {
  const id = useId()
  if (!items.length) return null
  return (
    <section aria-labelledby={id} className={cn('mt-12', className)}>
      <SectionHeader id={id} title={title} action={action} />
      <ul className="flex flex-wrap gap-2">
        {items.map((item) => (
          <li key={item.href}>
            <Link
              to={item.href}
              className="inline-flex h-control-sm items-center rounded-md border border-border bg-surface px-2.5 text-sm text-fg-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** "Ver a categoria" style link for the RelatedItems header. */
export const relatedActionClass = 'inline-flex min-h-6 items-center gap-1 text-sm text-fg-subtle transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-ring rounded-sm'
