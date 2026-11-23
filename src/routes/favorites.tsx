import { createFileRoute, Link } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import {
  ArrowRight02Icon,
  ComponentIcon,
  HtmlFile01Icon,
  Idea01Icon,
  LayoutTemplateIcon,
  Motion02Icon,
  SourceCodeIcon,
  StarIcon,
} from '@hugeicons/core-free-icons'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { EmptyState, Skeleton, Tabs } from '~/components/ui'
import { useFavorites } from '~/data/stores/favorites'
import type { ItemKind } from '~/data/types'
import { useItemLookup } from '~/features/dashboard/use-item-lookup'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { formatRelativeTime } from '~/lib/utils'
import { privateHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/favorites')({
  head: () => privateHead('Favoritos', '/favorites', 'Os componentes, animações e modelos de tela que você marcou com estrela, guardados neste navegador.'),
  staticData: { crumb: 'Favoritos', trail: [{ label: 'Geral' }] },
  component: FavoritesPage,
})

const kinds: Array<{ id: ItemKind | 'all'; label: string; empty: string; icon?: IconSvgElement }> = [
  { id: 'all', label: 'Todos', empty: 'itens' },
  { id: 'component', label: 'Componentes', empty: 'componentes', icon: ComponentIcon },
  { id: 'kit', label: 'Kit HTML', empty: 'itens do Kit HTML', icon: HtmlFile01Icon },
  { id: 'animation', label: 'Animações', empty: 'animações', icon: Motion02Icon },
  { id: 'layout', label: 'Modelos de tela', empty: 'modelos de tela', icon: LayoutTemplateIcon },
  { id: 'reference', label: 'Inspirações', empty: 'inspirações', icon: Idea01Icon },
  { id: 'example', label: 'Exemplos', empty: 'exemplos', icon: SourceCodeIcon },
]

/** "marcado há 2 dias", or "marcado em 05/11/2026" once it is older than a week. */
function markedWhen(iso: string) {
  const when = formatRelativeTime(iso)
  return /\d+\/\d+\/\d+/.test(when) ? `marcado em ${when}` : `marcado ${when}`
}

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
  const current = kinds.find((k) => k.id === tab)!

  return (
    <Page>
      <PageHeader
        eyebrow="Geral"
        title="Favoritos"
        description="Tudo o que você marcou com a estrela, em um lugar só. Na página de qualquer item, a tecla F também marca e desmarca."
      />
      <Tabs
        aria-label="Tipos de favorito"
        className="mb-6"
        value={tab}
        onValueChange={(v) => setTab(v as ItemKind | 'all')}
        items={kinds.map((k) => ({
          id: k.id,
          label: k.label,
          badge: k.id === 'all' ? data.items.length : data.items.filter((f) => f.kind === k.id).length || undefined,
        }))}
      />
      <h2 className="sr-only">{current.label}</h2>
      {status === 'loading' ? (
        <div className="flex flex-col gap-2" role="status" aria-label="Carregando os favoritos">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} height={56} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          variant="dashed"
          icon={<HugeiconsIcon icon={StarIcon} aria-hidden />}
          title={tab === 'all' ? 'Você ainda não tem favoritos' : `Nenhum favorito em ${current.label}`}
          description={`Toque na estrela de qualquer componente, animação, modelo de tela ou inspiração para guardar ${tab === 'all' ? 'os seus preferidos' : current.empty} aqui.`}
          actions={
            <Link to="/components" className="inline-flex min-h-6 items-center text-sm text-primary-emphasis hover:underline">
              Ver os componentes →
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
          {items.map(({ fav, item }) => {
            const Icon = kinds.find((k) => k.id === fav.kind)?.icon ?? StarIcon
            return (
              <li key={`${fav.kind}-${fav.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background-subtle text-fg-muted">
                  <HugeiconsIcon icon={Icon} className="size-4" aria-hidden />
                </span>
                <Link to={item!.to} className="flex min-w-0 flex-1 flex-col hover:underline">
                  <span className="truncate text-sm font-medium text-fg">{item!.title}</span>
                  <span className="truncate text-xs text-fg-subtle">
                    {item!.subtitle} · {markedWhen(fav.createdAt)}
                  </span>
                </Link>
                <FavoriteButton kind={fav.kind} id={fav.id} name={item!.title} />
                <Link to={item!.to} aria-label={`Abrir ${item!.title}`} className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
                  <HugeiconsIcon icon={ArrowRight02Icon} aria-hidden className="size-4" />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </Page>
  )
}
