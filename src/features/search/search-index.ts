import { catalog } from '~/catalog'
import { guides } from '~/catalog/guides'
import { animationCategories, componentCategories, findReferenceCategory } from '~/catalog/categories'
import { coverageLabels, getSourceProject, sourceCapabilities, sourceProjects, sourceScreens, type SourceId } from '~/catalog/sources'
import { allNavItems } from '~/components/app/navigation'
import type { ItemKind, Reference } from '~/data/types'
import { searchItems, type SearchField } from '~/lib/search'

export type SearchKind = ItemKind | 'page' | 'category' | 'source'

export interface SearchEntry {
  key: string
  kind: SearchKind
  title: string
  subtitle: string
  category?: string
  tags: string[]
  description: string
  /** Router path. */
  to: string
}

export const kindLabels: Record<SearchKind, string> = {
  page: 'Pages',
  component: 'Components',
  animation: 'Animations',
  layout: 'Layouts',
  example: 'Code examples',
  reference: 'Inspiration',
  category: 'Categories',
  source: 'Sources',
}

/** Static entries — built once from the catalog registries. */
function buildCatalogEntries(): SearchEntry[] {
  const pages: SearchEntry[] = allNavItems.map((n) => ({
    key: `page:${n.id}`,
    kind: 'page',
    title: n.label,
    subtitle: n.description,
    tags: [],
    description: n.description,
    to: n.to,
  }))
  const components: SearchEntry[] = catalog.components.map((c) => {
    const cat = componentCategories.find((x) => x.id === c.category)
    return {
      key: `component:${c.id}`,
      kind: 'component',
      title: c.name,
      subtitle: cat?.name ?? c.category,
      category: cat?.name,
      tags: c.tags,
      description: c.description,
      to: `/components/${c.id}`,
    }
  })
  const animations: SearchEntry[] = catalog.animations.map((a) => {
    const cat = animationCategories.find((x) => x.id === a.category)
    return {
      key: `animation:${a.id}`,
      kind: 'animation',
      title: a.name,
      subtitle: cat?.name ?? a.category,
      category: cat?.name,
      tags: a.tags,
      description: a.description,
      to: `/animations/${a.id}`,
    }
  })
  const layouts: SearchEntry[] = catalog.layouts.map((l) => ({
    key: `layout:${l.id}`,
    kind: 'layout',
    title: l.name,
    subtitle: l.category,
    category: l.category,
    tags: l.tags,
    description: l.description,
    to: `/layouts/${l.id}`,
  }))
  const examples: SearchEntry[] = catalog.examples.map((e) => ({
    key: `example:${e.id}`,
    kind: 'example',
    title: e.title,
    subtitle: e.mode === 'react' ? 'React example' : 'HTML / CSS / JS example',
    tags: e.tags,
    description: e.description,
    to: `/code?example=${e.id}`,
  }))
  const categories: SearchEntry[] = [
    ...componentCategories.map((c) => ({
      key: `category:c:${c.id}`,
      kind: 'category' as const,
      title: c.name,
      subtitle: 'Component category',
      tags: [],
      description: c.description,
      to: `/components?category=${c.id}`,
    })),
    ...animationCategories.map((c) => ({
      key: `category:a:${c.id}`,
      kind: 'category' as const,
      title: c.name,
      subtitle: 'Animation category',
      tags: [],
      description: c.description,
      to: `/animations?category=${c.id}`,
    })),
  ]
  const guideEntries: SearchEntry[] = guides.map((g) => ({
    key: `page:guide:${g.id}`,
    kind: 'page',
    title: g.title,
    subtitle: 'Guide',
    tags: g.tags,
    description: g.summary,
    to: `/guides/${g.id}`,
  }))
  return [...pages, ...guideEntries, ...components, ...animations, ...layouts, ...examples, ...categories, ...sourceEntries()]
}

/** Reference sources: the projects, their screen sheets and the capabilities THOTH lacks or can enrich. */
function sourceEntries(): SearchEntry[] {
  const projects: SearchEntry[] = sourceProjects.map((s) => ({
    key: `source:${s.id}`,
    kind: 'source',
    title: s.name,
    subtitle: `Source · ${s.kind}`,
    tags: s.stack,
    description: s.summary,
    to: `/sources/${s.id}`,
  }))
  const screens: SearchEntry[] = sourceScreens.map((sc) => ({
    key: `source:screen:${sc.id}`,
    kind: 'source',
    title: sc.title,
    subtitle: `${getSourceProject(sc.source)?.name} screen · ${sc.type}`,
    tags: [sc.sourceTitle, sc.type],
    description: sc.patterns.join(' '),
    to: `/sources/${sc.source}?tab=screens`,
  }))
  const capabilities: SearchEntry[] = sourceCapabilities
    .filter((c) => c.status === 'gap' || c.status === 'enrich')
    .map((c) => {
      const source = c.best ?? (Object.keys(c.sources)[0] as SourceId)
      return {
        key: `source:cap:${c.id}`,
        kind: 'source',
        title: c.name,
        subtitle: `${coverageLabels[c.status].label} · ${getSourceProject(source)?.name}`,
        tags: Object.values(c.sources).map((p) => p.name),
        description: c.note ?? '',
        to: `/sources/${source}#cap-${c.id}`,
      }
    })
  return [...projects, ...screens, ...capabilities]
}

let cached: SearchEntry[] | null = null
export function catalogEntries(): SearchEntry[] {
  return (cached ??= buildCatalogEntries())
}

export function referenceEntries(refs: Reference[]): SearchEntry[] {
  return refs.map((r) => ({
    key: `reference:${r.id}`,
    kind: 'reference',
    title: r.title,
    subtitle: findReferenceCategory(r.category)?.name ?? 'Reference',
    category: findReferenceCategory(r.category)?.name,
    tags: r.tags,
    description: `${r.description} ${r.notes}`,
    to: `/inspiration?ref=${r.id}`,
  }))
}

const fields = (e: SearchEntry): SearchField[] => [
  { value: e.title, weight: 4 },
  { value: e.tags, weight: 2.5 },
  { value: e.category ?? '', weight: 2 },
  { value: e.subtitle, weight: 1.5 },
  { value: e.description, weight: 1 },
]

/** Ranked global search across catalog and user references. */
export function globalSearch(query: string, refs: Reference[]): SearchEntry[] {
  return searchItems([...catalogEntries(), ...referenceEntries(refs)], query, fields)
}
