import { Link } from '@tanstack/react-router'
import type { ComponentDefinition } from '~/catalog/types'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { cn } from '~/lib/utils'

/**
 * Library card with a real, scaled-down live preview (inert — not focusable),
 * not a static image.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ComponentCard({ def, className }: { def: ComponentDefinition<any>; className?: string }) {
  const Preview = def.Preview
  const category = findComponentCategory(def.category)
  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-[border-color,transform] duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring',
        className,
      )}
    >
      <div
        inert
        aria-hidden
        className="relative flex h-44 items-center justify-center overflow-hidden border-b border-border bg-construction"
      >
        <div
          className={cn(
            'pointer-events-none origin-center scale-[0.72] transition-transform duration-300 ease-emphasized group-hover:scale-[0.76]',
            def.layout === 'fill' && 'w-[136%]',
          )}
        >
          <Preview {...def.defaultProps} />
        </div>
      </div>
      <div className="flex items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-sm font-medium text-fg">
              <Link to="/components/$componentId" params={{ componentId: def.id }} className="outline-none after:absolute after:inset-0">
                {def.name}
              </Link>
            </h3>
          </div>
          <code translate="no" className="-mt-0.5 truncate font-mono text-2xs text-fg-subtle">
            {techName(def)}
          </code>
          <p className="line-clamp-2 text-sm text-fg-muted">{def.description}</p>
          <span className="inscription mt-1.5 text-fg-subtle">{category?.name}</span>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="component" id={def.id} name={def.name} />
        </div>
      </div>
    </article>
  )
}
