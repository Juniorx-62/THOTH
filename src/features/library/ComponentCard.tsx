import { PieceStatusBadge } from './PieceStatusBadge'
import { memo, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import type { ComponentDefinition } from '~/catalog/types'
import { findComponentCategory } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { FitStage } from '~/components/preview/FitStage'
import { LazyMount } from '~/components/preview/LazyMount'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { cn } from '~/lib/utils'

/**
 * Library card with a real, scaled-down live preview (inert — not focusable),
 * not a static image. FitStage measures each piece and picks its own scale,
 * so small pieces stay legible and big ones fit instead of being cut off.
 *
 * The preview is rendered when the card comes near the screen (`eager` for the
 * first ones, so the first paint is complete): a list of 80 live previews pays
 * for the ones you can reach. It stays still on hover: zooming live content
 * makes the browser re-rasterize its text, which reads as a flicker. Off
 * screen, the card skips rendering work (cv-auto, once the page has laid out every card
 * at its real height). Memoized, and the preview
 * too: filtering the list (`hidden`) never re-renders a preview.
 */
export const ComponentCard = memo(function ComponentCard({
  def,
  eager = false,
  hidden,
  className,
  tech,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  def: ComponentDefinition<any>
  eager?: boolean
  hidden?: boolean
  className?: string
  /** Rótulo de tecnologia ("React") para listas que misturam React e HTML. */
  tech?: string
}) {
  const category = findComponentCategory(def.category)
  const stage = useMemo(() => {
    const Preview = def.Preview
    const card = def.card
    const mode = card?.layout ?? (def.layout === 'fill' ? 'fill' : 'center')
    return (
      <LazyMount eager={eager} inert aria-hidden className="still-preview relative h-40 border-b border-border bg-construction sm:h-48">
        <FitStage mode={mode} minScale={card?.minScale} className="absolute inset-0" innerClassName="pointer-events-none">
          <Preview {...def.defaultProps} {...card?.props} />
        </FitStage>
      </LazyMount>
    )
  }, [def, eager])
  return (
    <article
      hidden={hidden}
      className={cn(
        'group/card cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-[var(--shadow-highlight),var(--shadow-xs)] transition-colors duration-200 hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring',
        className,
      )}
    >
      {stage}
      <div className="flex flex-1 items-start gap-2 p-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1 self-stretch">
          <div className="flex items-center gap-2">
            <h3 className="line-clamp-2 text-sm font-medium text-fg">
              <Link
                to="/components/$componentId"
                params={{ componentId: def.id }}
                className="outline-none after:absolute after:inset-0"
              >
                {def.name}
              </Link>
            </h3>
          </div>
          {/* The usual English name ("Tooltip"); the code name stays on the component page. */}
          <span lang="en" translate="no" className="-mt-0.5 truncate text-2xs text-fg-subtle">
            {def.term ?? techName(def)}
          </span>
          <p className="line-clamp-2 min-h-10 text-sm text-fg-muted">{def.description}</p>
          {/* The category name only when it adds something: "Abas" in the Abas category says it twice. */}
          <span className="mt-auto flex min-h-5.5 items-center gap-2 pt-1.5">
            <span className="text-xs text-fg-subtle">{[tech, category && category.name !== def.name ? category.name : null].filter(Boolean).join(' · ') || null}</span>
            <PieceStatusBadge id={def.id} compact />
          </span>
        </div>
        <div className="relative z-10">
          <FavoriteButton kind="component" id={def.id} name={def.name} />
        </div>
      </div>
    </article>
  )
})
