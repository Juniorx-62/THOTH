import { catalogIndex } from '~/catalog/catalog-index'
import { guides } from '~/catalog/guides'
import { animationCategories, componentCategories, findReferenceCategory } from '~/catalog/categories'
import { allNavItems } from '~/components/app/navigation'
import { findKitGroup, kitItems } from '~/catalog/kit'
import type { ItemKind, Reference } from '~/data/types'
import { searchItems, type SearchField } from '~/lib/search'

export type SearchKind = ItemKind | 'page' | 'category'

export interface SearchEntry {
  key: string
  kind: SearchKind
  title: string
  /** English name of a component or animation ("Tooltip"): searched like the title. */
  term?: string
  subtitle: string
  category?: string
  tags: string[]
  description: string
  /** Router path. */
  to: string
}

export const kindLabels: Record<SearchKind, string> = {
  page: 'Páginas',
  component: 'Componentes',
  kit: 'Orthos UI',
  animation: 'Animações',
  layout: 'Modelos de tela',
  example: 'Exemplos de código',
  reference: 'Inspirações',
  category: 'Categorias',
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
  const components: SearchEntry[] = catalogIndex.components.map((c) => {
    const cat = componentCategories.find((x) => x.id === c.category)
    return {
      key: `component:${c.id}`,
      kind: 'component',
      title: c.name,
      term: c.term,
      subtitle: cat?.name ?? c.category,
      category: cat?.name,
      // The code name (Button) finds the Portuguese entry (Botão).
      tags: [c.techName, ...c.tags],
      description: c.description,
      to: `/components/${c.id}`,
    }
  })
  const kit: SearchEntry[] = kitItems.map((k) => ({
    key: `kit:${k.id}`,
    kind: 'kit',
    title: k.name,
    subtitle: `Orthos UI · ${findKitGroup(k.group)?.name ?? k.group}`,
    category: findKitGroup(k.group)?.name,
    tags: [...(k.aka ? k.aka.split(/,\s*/) : []), ...k.keywords.slice(0, 6)],
    description: k.description,
    to: `/kit/${k.id}`,
  }))
  const animations: SearchEntry[] = catalogIndex.animations.map((a) => {
    const cat = animationCategories.find((x) => x.id === a.category)
    return {
      key: `animation:${a.id}`,
      kind: 'animation',
      title: a.name,
      term: a.term,
      subtitle: cat?.name ?? a.category,
      category: cat?.name,
      tags: a.tags,
      description: a.description,
      to: `/animations/${a.id}`,
    }
  })
  const layouts: SearchEntry[] = catalogIndex.layouts.map((l) => ({
    key: `layout:${l.id}`,
    kind: 'layout',
    title: l.name,
    subtitle: l.category,
    category: l.category,
    tags: l.tags,
    description: l.description,
    to: `/layouts/${l.id}`,
  }))
  const examples: SearchEntry[] = catalogIndex.examples.map((e) => ({
    key: `example:${e.id}`,
    kind: 'example',
    title: e.title,
    subtitle: e.mode === 'react' ? 'Exemplo em React' : 'Exemplo em HTML, CSS e JS',
    tags: e.tags,
    description: e.description,
    to: `/code?example=${e.id}`,
  }))
  const categories: SearchEntry[] = [
    ...componentCategories.map((c) => ({
      key: `category:c:${c.id}`,
      kind: 'category' as const,
      title: c.name,
      subtitle: 'Categoria de componentes',
      tags: [],
      description: c.description,
      to: `/components?category=${c.id}`,
    })),
    ...animationCategories.map((c) => ({
      key: `category:a:${c.id}`,
      kind: 'category' as const,
      title: c.name,
      subtitle: 'Categoria de animações',
      tags: [],
      description: c.description,
      to: `/animations?category=${c.id}`,
    })),
  ]
  const guideEntries: SearchEntry[] = guides.map((g) => ({
    key: `page:guide:${g.id}`,
    kind: 'page',
    title: g.title,
    subtitle: 'Guia',
    tags: g.tags,
    description: g.summary,
    to: `/guides/${g.id}`,
  }))
  return [...pages, ...guideEntries, ...components, ...kit, ...animations, ...layouts, ...examples, ...categories]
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
    subtitle: findReferenceCategory(r.category)?.name ?? 'Referência',
    category: findReferenceCategory(r.category)?.name,
    tags: r.tags,
    description: `${r.description} ${r.notes}`,
    to: `/inspiration?ref=${r.id}`,
  }))
}

const fields = (e: SearchEntry): SearchField[] => [
  { value: e.title, weight: 4 },
  { value: e.term ?? '', weight: 4 },
  { value: e.tags, weight: 2.5 },
  { value: e.category ?? '', weight: 2 },
  { value: e.subtitle, weight: 1.5 },
  { value: e.description, weight: 1 },
]

/** Ranked global search across catalog and user references. */
export function globalSearch(query: string, refs: Reference[]): SearchEntry[] {
  return searchItems([...catalogEntries(), ...referenceEntries(refs)], query, fields)
}
