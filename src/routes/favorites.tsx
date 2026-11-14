import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { ArrowRight, Blocks, Code2, FlaskConical, Lightbulb, PanelsTopLeft, Star, type LucideIcon } from 'lucide-react'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { EmptyState, Skeleton, Tabs } from '~/components/ui'
import { useFavorites } from '~/data/stores/favorites'
import type { ItemKind } from '~/data/types'
import { useItemLookup } from '~/features/dashboard/use-item-lookup'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { formatRelativeTime } from '~/lib/utils'

export const Route = createFileRoute('/favorites')({
  head: () => ({ meta: [{ title: 'Favorites · THOTH' }] }),
  staticData: { crumb: 'Favorites', trail: [{ label: 'Workspace' }] },
  component: FavoritesPage,
})

const kinds: Array<{ id: ItemKind | 'all'; label: string; icon?: LucideIcon }> = [
  { id: 'all', label: 'All' },
  { id: 'component', label: 'Components', icon: Blocks },
  { id: 'animation', label: 'Animations', icon: FlaskConical },
  { id: 'layout', label: 'Layouts', icon: PanelsTopLeft },
  { id: 'reference', label: 'References', icon: Lightbulb },
  { id: 'example', label: 'Examples', icon: Code2 },
]

function FavoritesPage() {
  const { data, status } = useFavorites()
  const lookup = useItemLookup()
  const [tab, setTab] = useState<ItemKind | 'all'>('all')

  const items = useMemo(
    () =>
      data.items
        .filter((f) => tab === 'all' || f.kind === tab)
        .map((f) => ({ fav: f, item: lookup(f.kind, f.id) }))
        .filter((x) => x.item !== null),
    [data.items, tab, lookup],
  )

  return (
    <Page>
      <PageHeader eyebrow="Workspace" title="Favorites" description="Everything you starred across the lab. Press F on any detail page to star it." />
      <Tabs
        aria-label="Favorite types"
        className="mb-6"
        value={tab}
        onValueChange={(v) => setTab(v as ItemKind | 'all')}
        items={kinds.map((k) => ({
          id: k.id,
          label: k.label,
          badge: k.id === 'all' ? data.items.length : data.items.filter((f) => f.kind === k.id).length || undefined,
        }))}
      />
      {status === 'loading' ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Loading favorites">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={56} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          variant="dashed"
          icon={<Star />}
          title={tab === 'all' ? 'No favorites yet' : `No starred ${kinds.find((k) => k.id === tab)?.label.toLowerCase()}`}
          description="Use the star on any component, animation, layout or reference to keep it one click away."
          actions={
            <Link to="/components" className="text-sm text-primary-emphasis hover:underline">
              Browse components →
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {items.map(({ fav, item }) => {
            const Icon = kinds.find((k) => k.id === fav.kind)?.icon ?? Star
            return (
              <li key={`${fav.kind}-${fav.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted">
                  <Icon className="size-4" aria-hidden />
                </span>
                <Link to={item!.to} className="flex min-w-0 flex-1 flex-col hover:underline">
                  <span className="truncate text-sm font-medium text-fg">{item!.title}</span>
                  <span className="truncate text-xs text-fg-subtle">
                    {item!.subtitle} · starred {formatRelativeTime(fav.createdAt)}
                  </span>
                </Link>
                <FavoriteButton kind={fav.kind} id={fav.id} name={item!.title} />
                <Link to={item!.to} aria-label={`Open ${item!.title}`} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <ArrowRight className="size-4" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}
