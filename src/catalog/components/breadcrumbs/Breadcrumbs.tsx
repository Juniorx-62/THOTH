import { Fragment, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight01Icon, MoreHorizontalIcon } from '@hugeicons/core-free-icons'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

export interface Crumb {
  label: string
  href?: string
  icon?: ReactNode
}

export interface BreadcrumbsProps {
  items: Crumb[]
  separator?: 'chevron' | 'slash' | 'dot'
  /** Collapse middle items into "…" beyond this count. 0 disables. */
  maxItems?: number
  /** Custom link renderer (router links). Defaults to <a>. */
  renderLink?: (crumb: Crumb, className: string) => ReactNode
  className?: string
}

const linkClass =
  'inline-flex min-h-6 min-w-6 items-center justify-center gap-1.5 rounded-sm text-fg-muted transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-ring [&_svg]:size-3.5'

export function Breadcrumbs({ items, separator = 'chevron', maxItems = 0, renderLink, className }: BreadcrumbsProps) {
  const [expanded, setExpanded] = useState(false)
  const collapse = maxItems > 0 && items.length > maxItems && !expanded
  const visible: Array<Crumb | 'ellipsis'> = collapse ? [items[0], 'ellipsis', ...items.slice(-(maxItems - 1))] : items

  const sep =
    separator === 'chevron' ? (
      <HugeiconsIcon icon={ArrowRight01Icon} className="size-3.5 text-fg-subtle/70" aria-hidden />
    ) : (
      <span aria-hidden className="text-fg-subtle/70">
        {separator === 'slash' ? '/' : '·'}
      </span>
    )

  return (
    <nav aria-label="Trilha de navegação" className={cx('max-w-full min-w-0', className)}>
      <ol className="flex min-w-0 flex-wrap items-center gap-1.5 text-sm">
        {visible.map((crumb, i) => {
          const last = i === visible.length - 1
          return (
            <Fragment key={crumb === 'ellipsis' ? 'ellipsis' : `${crumb.label}-${i}`}>
              <li className="flex min-w-0 items-center">
                {crumb === 'ellipsis' ? (
                  <button
                    type="button"
                    onClick={() => setExpanded(true)}
                    aria-label="Mostrar o caminho completo"
                    className="grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <HugeiconsIcon icon={MoreHorizontalIcon} className="size-4" aria-hidden />
                  </button>
                ) : last || !crumb.href ? (
                  <span
                    aria-current={last ? 'page' : undefined}
                    className={cx('inline-flex min-w-0 items-center gap-1.5 truncate [&_svg]:size-3.5', last ? 'font-medium text-fg' : 'text-fg-muted')}
                  >
                    {crumb.icon}
                    <span className="truncate">{crumb.label}</span>
                  </span>
                ) : renderLink ? (
                  renderLink(crumb, linkClass)
                ) : (
                  <a href={crumb.href} className={linkClass}>
                    {crumb.icon}
                    {crumb.label}
                  </a>
                )}
              </li>
              {!last && (
                <li aria-hidden className="flex items-center">
                  {sep}
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
