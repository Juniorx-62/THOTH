import type { BrowseFacet, BrowseOption } from './use-browse'

/*
 * The "Versão em HTML" filter of the galleries (ADR 0027, step 8): whether a piece also comes as HTML,
 * CSS and plain JavaScript that works (native, generated or a counterpart), only as static HTML (the
 * look without the behaviour), or only in React. The relation comes from the export report through a
 * small generated map (src/catalog/html-relations.json, `npm run catalog:index`), so the galleries never
 * download the report itself.
 */

export type HtmlAvailability = 'full' | 'static' | 'none'

const FULL = new Set(['native', 'generated', 'counterpart'])

/** Groups the relation of the HTML format: no entry means the piece has no HTML (or was not validated yet). */
export function availabilityOf(relation: string | undefined): HtmlAvailability {
  if (relation && FULL.has(relation)) return 'full'
  if (relation === 'static') return 'static'
  return 'none'
}

export const htmlOptions: readonly BrowseOption[] = [
  {
    id: 'full',
    name: 'HTML completo',
    description: 'Também saem em HTML, CSS e JavaScript puro que funcionam de verdade, sem precisar de React.',
  },
  {
    id: 'static',
    name: 'HTML estático',
    description: 'Também saem em HTML estático: a aparência fica igual, mas botões e campos não reagem ao clique.',
  },
  { id: 'none', name: 'Só React', description: 'Por enquanto só existem em React. Para usá-las, o seu projeto precisa ter React.' },
]

/**
 * The facet of a gallery: `of` tells each item's group. With `items`, only the groups some item has are
 * offered (no animation is static HTML today, so that option would always be empty).
 */
export function htmlFacet<T>(of: (item: T) => HtmlAvailability, items?: readonly T[]): BrowseFacet<T> {
  const present = items ? new Set(items.map(of)) : undefined
  const options = present ? htmlOptions.filter((o) => present.has(o.id as HtmlAvailability)) : htmlOptions
  return { param: 'html', label: 'Versão em HTML', allLabel: 'Todas', select: 'single', options, of }
}
