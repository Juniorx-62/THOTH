import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { kitGroups, kitItems, type KitItem } from '~/catalog/kit'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Browse } from '~/features/browse/Browse'
import { parseBrowseParams, useBrowse, type BrowseConfig } from '~/features/browse/use-browse'
import { KitCard, KitHowTo } from '~/features/kit/KitParts'
import { kitHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/kit/')({
  // `group`, not `category`: links to /kit?group=… already exist (item pages, bookmarks).
  validateSearch: (s: Record<string, unknown>) => parseBrowseParams(s, ['group']),
  head: () => kitHead(),
  staticData: { crumb: 'Kit HTML', trail: [{ label: 'Biblioteca' }] },
  component: KitPage,
})

const config: BrowseConfig<KitItem> = {
  items: kitItems,
  key: (k) => k.id,
  noun: { one: 'componente', many: 'componentes' },
  favorites: 'kit',
  facets: [{ param: 'group', label: 'Grupo', allLabel: 'Todos', select: 'single', options: kitGroups, of: (k) => k.group }],
  fields: (k) => [
    { value: k.name, weight: 4 },
    { value: k.aka ?? '', weight: 3 },
    { value: kitGroups.find((g) => g.id === k.group)?.name ?? k.group, weight: 2 },
    { value: k.keywords, weight: 1.5 },
    { value: k.description, weight: 1 },
  ],
}

function KitPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/kit/' })
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )

  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Kit HTML"
        description={`${kitItems.length} componentes em HTML, CSS e JavaScript puro: não precisam de React nem de instalação. Teste cada um aqui e leve o código para qualquer site, seja HTML estático, WordPress ou Laravel/Blade.`}
      />
      <KitHowTo />
      <Browse
        browse={browse}
        searchLabel="Buscar no Kit HTML"
        searchTip="Tente o nome em inglês, como “tooltip” ou “carousel”, ou uma classe, como “ac-btn”."
        renderItem={(item, _i, hidden) => <KitCard item={item} hidden={hidden} />}
      />
    </Page>
  )
}
