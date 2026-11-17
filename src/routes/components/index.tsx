import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { catalog } from '~/catalog'
import { componentCategories } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import type { ComponentDefinition } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { buttonClasses } from '~/components/ui'
import { Browse, EAGER_PREVIEWS } from '~/features/browse/Browse'
import { parseBrowseParams, useBrowse, type BrowseConfig } from '~/features/browse/use-browse'
import { ComponentCard } from '~/features/library/ComponentCard'
import { componentsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/components/')({
  validateSearch: (s: Record<string, unknown>) => parseBrowseParams(s, ['category']),
  head: () => componentsHead(),
  staticData: { crumb: 'Componentes', trail: [{ label: 'Biblioteca' }] },
  component: LibraryPage,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ComponentDefinition<any>

const config: BrowseConfig<Def> = {
  items: catalog.components,
  key: (c) => c.id,
  noun: { one: 'componente', many: 'componentes' },
  favorites: 'component',
  facets: [{ param: 'category', label: 'Categoria', allLabel: 'Todos', select: 'single', options: componentCategories, of: (c) => c.category }],
  fields: (c) => [
    { value: c.name, weight: 4 },
    // The name in the code, in English: "Tooltip", "DataTable".
    { value: techName(c), weight: 3 },
    { value: c.tags, weight: 2.5 },
    { value: componentCategories.find((x) => x.id === c.category)?.name ?? '', weight: 2 },
    { value: c.description, weight: 1 },
  ],
}

function LibraryPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/components/' })
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )
  const first = browse.results[0]?.id ?? 'button'

  return (
    <Page>
      <PageHeader
        eyebrow="Biblioteca"
        title="Componentes"
        description="Peças prontas de interface, como botões, campos, tabelas e janelas, feitas em React (uma ferramenta muito usada para montar telas na web). Abra uma para ver a prévia ao vivo, testar as variações e copiar o código-fonte."
        actions={
          <Link to="/playground/$componentId" params={{ componentId: first }} className={buttonClasses('secondary', 'md')}>
            Abrir a Área de testes
          </Link>
        }
      />
      <Browse
        browse={browse}
        searchLabel="Buscar componentes"
        searchTip="Tente outra palavra, como “tabela” ou “formulário”, ou o nome em inglês, como “tooltip”."
        renderItem={(def, i, hidden) => <ComponentCard def={def} hidden={hidden} eager={i >= 0 && i < EAGER_PREVIEWS} />}
      />
    </Page>
  )
}
