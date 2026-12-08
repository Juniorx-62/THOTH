import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useMemo } from 'react'
import { components } from '~/catalog/components-catalog'
import { componentCategories } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import type { ComponentDefinition } from '~/catalog/types'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { buttonClasses, Select } from '~/components/ui'
import { kitGroups, kitItems, type KitItem } from '~/catalog/kit'
import { Browse, EAGER_PREVIEWS } from '~/features/browse/Browse'
import { parseBrowseParams, useBrowse, type BrowseConfig, type BrowseSort } from '~/features/browse/use-browse'
import { htmlAvailability, htmlFacet } from '~/features/browse/html-relation'
import { KitCard } from '~/features/kit/KitParts'
import { ComponentCard } from '~/features/library/ComponentCard'
import { componentsHead } from '~/features/seo/page-heads'

export const Route = createFileRoute('/components/')({
  validateSearch: (s: Record<string, unknown>) => {
    const p = parseBrowseParams(s, ['category', 'tech', 'group', 'html'])
    // Links antigos (?category=…, ?group=…) já dizem a tecnologia.
    const tech = p.tech ?? (p.category ? 'react' : p.group ? 'html' : undefined)
    return tech ? { ...p, tech } : p
  },
  head: () => componentsHead(),
  staticData: { crumb: 'Componentes', trail: [{ label: 'Biblioteca' }] },
  component: LibraryPage,
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Def = ComponentDefinition<any>

/** Uma peça da biblioteca: o mesmo componente pode existir em React ou em HTML puro (Orthos UI). */
type Entry = { tech: 'react'; key: string; def: Def } | { tech: 'html'; key: string; item: KitItem }

const entries: Entry[] = [
  ...components.map((def): Entry => ({ tech: 'react', key: `react:${def.id}`, def })),
  ...kitItems.map((item): Entry => ({ tech: 'html', key: `html:${item.id}`, item })),
]

const techOptions = [
  { id: 'react', name: 'React', description: 'Componentes em React com Tailwind CSS: instale os pacotes e copie os arquivos.' },
  { id: 'html', name: 'HTML (Orthos UI)', description: 'Componentes em HTML, CSS e JavaScript puro, da biblioteca Orthos UI: não precisam de React nem de instalação.' },
]

/** Quando a peça entrou na biblioteca (as do Orthos UI não guardam data: contam como as mais antigas). */
const addedAt = (e: Entry) => (e.tech === 'react' ? e.def.addedAt : '')

/** As peças mais recentes ganham o selo "novo" (as 8 últimas a entrar, sem depender da data de hoje). */
const NEW_IDS: ReadonlySet<string> = new Set([...components].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, 8).map((d) => d.id))

const sorts: BrowseSort<Entry>[] = [
  // Ordem curada do catálogo (a lista já vem nela): não reordena.
  { id: 'catalog', label: 'Ordem do catálogo', compare: () => 0 },
  { id: 'recent', label: 'Mais recentes', compare: (a, b) => addedAt(b).localeCompare(addedAt(a)) },
  { id: 'name', label: 'Nome (A a Z)', compare: (a, b) => (a.tech === 'react' ? a.def.name : a.item.name).localeCompare(b.tech === 'react' ? b.def.name : b.item.name, 'pt-BR') },
]

const techFacet = {
  param: 'tech',
  label: 'Tecnologia',
  allLabel: 'Todas',
  select: 'single' as const,
  options: techOptions,
  of: (e: Entry) => e.tech,
  // Categories belong to React and groups to HTML: changing the technology drops them (and, for HTML, the HTML filter).
  resets: (id: string | undefined) => ['category', 'group', ...(id === 'html' ? ['html'] : [])],
}
const categoryFacet = { param: 'category', label: 'Categoria', allLabel: 'Todas', select: 'single' as const, options: componentCategories, of: (e: Entry) => (e.tech === 'react' ? e.def.category : []) }
/** "HTML completo", "HTML estático" or "Só React": an Orthos UI item is HTML by birth. */
const htmlAvailabilityFacet = htmlFacet<Entry>((e) => (e.tech === 'react' ? htmlAvailability('component', e.def.id) : htmlAvailability('kit', e.item.id)), entries)

/** Filters of the other technology that a link may still carry: ignored, and said so. */
const ignoredFor = (tech: string | undefined) => [
  ...(tech !== 'react' ? [{ param: 'category', message: 'As categorias só valem para os componentes em React: o filtro de categoria foi ignorado.' }] : []),
  ...(tech !== 'html' ? [{ param: 'group', message: 'Os grupos só valem para os componentes em HTML (Orthos UI): o filtro de grupo foi ignorado.' }] : []),
  ...(tech === 'html' ? [{ param: 'html', message: 'Os componentes em HTML (Orthos UI) já são todos HTML completo: o filtro de versão em HTML foi ignorado.' }] : []),
]

const groupFacet = { param: 'group', label: 'Grupo', allLabel: 'Todos', select: 'single' as const, options: kitGroups, of: (e: Entry) => (e.tech === 'html' ? e.item.group : []) }

/**
 * Os filtros seguem a tecnologia: "Tecnologia" vem primeiro; só depois de escolher React aparecem as categorias,
 * e só depois de escolher HTML aparecem os grupos do Orthos UI. Com "Todas" os dois conjuntos juntos só confundiam
 * (o "Todos" de cada um contava a lista inteira).
 */
const configFor = (tech: string | undefined): BrowseConfig<Entry> => ({
  sorts,
  items: entries,
  key: (e) => e.key,
  noun: { one: 'componente', many: 'componentes' },
  // Favoritos de React e de HTML moram na mesma lista; o prefixo evita confundir ids iguais.
  favorites: { component: 'react:', kit: 'html:' },
  facets: [techFacet, ...(tech === 'react' ? [categoryFacet] : []), ...(tech === 'html' ? [groupFacet] : [htmlAvailabilityFacet])],
  ignored: ignoredFor(tech),
  fields: (e) =>
    e.tech === 'react'
      ? [
          { value: e.def.name, weight: 4 },
          // The usual English name: "Tooltip", "Speed dial".
          { value: e.def.term ?? '', weight: 4 },
          // The name in the code: "Tooltip", "DataTable".
          { value: techName(e.def), weight: 3 },
          { value: e.def.tags, weight: 2.5 },
          { value: componentCategories.find((x) => x.id === e.def.category)?.name ?? '', weight: 2 },
          { value: e.def.description, weight: 1 },
        ]
      : [
          { value: e.item.name, weight: 4 },
          { value: e.item.aka ?? '', weight: 4 },
          { value: kitGroups.find((g) => g.id === e.item.group)?.name ?? e.item.group, weight: 2 },
          { value: e.item.keywords, weight: 2 },
          { value: e.item.description, weight: 1 },
          { value: 'html', weight: 1 },
        ],
})

function LibraryPage() {
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/components/' })
  const config = useMemo(() => configFor(search.tech), [search.tech])
  const browse = useBrowse(config, search, (patch, { replace }) =>
    navigate({ search: (s) => ({ ...s, ...(patch as Partial<typeof s>) }), replace, resetScroll: false }),
  )
  const firstReact = browse.results.find((e) => e.tech === 'react')
  const sortControl = (
    <Select
      aria-label="Ordenar"
      className="w-44"
      disabled={browse.searching}
      value={browse.searching ? 'relevance' : (browse.sortId ?? 'catalog')}
      onValueChange={browse.setSort}
      options={browse.searching ? [{ value: 'relevance', label: 'Mais relevantes' }] : sorts.map((x) => ({ value: x.id, label: x.label }))}
    />
  )
  const first = firstReact?.tech === 'react' ? firstReact.def.id : 'button'

  return (
    <Page>
      <PageHeader
        title="Componentes"
        description="Botões, campos, tabelas e janelas, em React ou em HTML puro (Orthos UI). Filtre pela tecnologia, abra uma peça e leve o código."
        actions={
          <Link to="/playground/$componentId" params={{ componentId: first }} className={buttonClasses('secondary', 'md')}>
            Abrir a Área de testes
          </Link>
        }
      />
      <Browse
        browse={browse}
        toolbarEnd={sortControl}
        sheetEnd={
          <div className="flex items-center justify-between gap-3 border-t border-border pt-5 sm:hidden">
            <span className="inscription text-fg-subtle">Ordenar</span>
            {sortControl}
          </div>
        }
        searchLabel="Buscar componentes (React e HTML)"
        searchTip="Tente outra palavra, como “tabela” ou “formulário”, ou o nome em inglês, como “tooltip”."
        renderItem={(e, i, hidden) =>
          e.tech === 'react' ? (
            <ComponentCard def={e.def} hidden={hidden} eager={i >= 0 && i < EAGER_PREVIEWS} tech={NEW_IDS.has(e.def.id) ? 'React · novo' : 'React'} />
          ) : (
            <KitCard item={e.item} hidden={hidden} tech="HTML" />
          )
        }
      />
    </Page>
  )
}
