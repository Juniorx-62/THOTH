import { Link } from '@tanstack/react-router'
import type { ComponentDefinition } from '~/catalog/types'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { FitStage } from '~/components/preview/FitStage'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { cn } from '~/lib/utils'

/**
 * Library card with a real, scaled-down live preview (inert — not focusable),
 * not a static image. FitStage measures each piece and picks its own scale,
 * so small pieces stay legible and big ones fit instead of being cut off.
 *
 * The preview stays still on hover: zooming live content makes the browser
 * re-rasterize its text, which reads as a flicker. Off screen, the card skips
 * rendering work (cv-auto).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function ComponentCard({ def, className }: { def: ComponentDefinition<any>; className?: string }) {
  const Preview = def.Preview
  const category = findComponentCategory(def.category)
  return (
    <article
      className={cn(
        'group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring',
        className,
      )}
    >
      <div inert aria-hidden>
        <FitStage
          mode={def.layout === 'fill' ? 'fill' : 'center'}
          className="still-preview h-48 border-b border-border bg-construction"
          innerClassName="pointer-events-none"
        >
          <Preview {...def.defaultProps} />
        </FitStage>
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
