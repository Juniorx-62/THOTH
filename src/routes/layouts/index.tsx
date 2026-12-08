import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { layouts } from '~/catalog/layouts-catalog'
import { layoutCategories } from '~/catalog/categories'
import type { LayoutDefinition } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { LazyMount } from '~/components/preview/LazyMount'
import { Badge } from '~/components/ui'
import { Browse } from '~/features/browse/Browse'
import { htmlAvailability, htmlFacet } from '~/features/browse/html-relation'
import { parseBrowseParams, useBrowse, type BrowseConfig } from '~/features/browse/use-browse'
import { FavoriteButton } from '~/features/favorites/FavoriteButton'
import { LayoutFrame } from '~/features/layouts/LayoutFrame'
import { useMediaMatch } from '~/lib/use-media-query'
import { layoutsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/layouts/')({
  validateSearch: (s: Record<string, unknown>) => parseBrowseParams(s, ['category', 'html']),
  head: () => layoutsHead(),
  staticData: { crumb: 'Modelos de tela', trail: [{ label: 'Biblioteca' }] },
  component: LayoutGallery,
})

/** Cards rendered at once (the first screenful on a desktop); the rest mount as they approach the viewport. */
const EAGER_CARDS = 4

const config: BrowseConfig<LayoutDefinition> = {
  items: layouts,
  key: (l) => l.id,
  noun: { one: 'modelo de tela', many: 'modelos de tela' },
  favorites: 'layout',
  facets: [
    { param: 'category', label: 'Categoria', allLabel: 'Todos', select: 'single', options: layoutCategories, of: (l) => l.category },
    htmlFacet((l) => htmlAvailability('layout', l.id), layouts),
  ],
  fields: (l) => [
    { value: l.name, weight: 4 },
    { value: l.tags, weight: 2.5 },
    { value: l.category, weight: 2 },
    { value: l.description, weight: 1 },
  ],
}

function LayoutGallery() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/layouts/' })
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )
  // On a phone, a desktop screen shrunk to a 340 px card is unreadable: show the screen's own phone version instead.
  // Phone or desktop is only known in the browser (undefined on the server and while hydrating). Until then each
  // card keeps an empty box sized by CSS for the same breakpoint, and the screen appears inside it: nothing jumps.
  const phone = useMediaMatch('(max-width: 639px)')
  return (
    <Page>
      <PageHeader
        title="Modelos de tela"
        description="Telas completas e seções de site que funcionam de verdade, prontas para adaptar."
      />
      <Browse
        browse={browse}
        searchLabel="Buscar modelos de tela"
        searchTip="Tente o tipo de tela, como “painel”, “entrar”, “loja” ou “agenda”."
        renderItem={(l, i, hidden) => (
          <article
            hidden={hidden}
                        className="group cv-auto relative flex flex-col overflow-hidden rounded-xl border border-border bg-surface transition-colors hover:border-border-strong has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-ring"
          >
            <div className="border-b border-border bg-construction p-4">
              {/* The screens render live: only the first cards (and the ones near the viewport) mount, so hydration does not pay for all 56. The box keeps the size of the frame. */}
              <LazyMount eager={i >= 0 && i < EAGER_CARDS} className="aspect-[375/480] max-h-[480px] w-full sm:aspect-[2/1] sm:max-h-[640px]">
                {phone !== undefined && (
                  <LayoutFrame Component={l.Component} viewport={phone ? 'mobile' : 'full'} height={phone ? 480 : 640} interactive={false} className="pointer-events-none" />
                )}
              </LazyMount>
            </div>
            <div className="flex flex-1 items-start gap-2 p-4">
              <div className="flex min-w-0 flex-1 flex-col gap-1 self-stretch">
                <div className="flex min-w-0 items-center gap-2">
                  <h2 className="line-clamp-2 min-w-0 text-sm font-medium text-fg">
                    <Link to="/layouts/$layoutId" params={{ layoutId: l.id }} className="outline-none after:absolute after:inset-0">
                      {l.name}
                    </Link>
                  </h2>
                  {/* "Estrutura de aplicativo" in the "Estrutura de aplicativo" category: the badge would repeat the title. */}
                  {l.category !== l.name && <Badge tone="outline">{l.category}</Badge>}
                </div>
                <p className="line-clamp-2 min-h-10 text-sm text-fg-muted">{l.description}</p>
                <p className="mt-1 font-mono text-xs text-fg-subtle">{l.grid}</p>
              </div>
              <div className="relative z-10">
                <FavoriteButton kind="layout" id={l.id} name={l.name} />
              </div>
            </div>
          </article>
        )}
      />
    </Page>
  )
}
