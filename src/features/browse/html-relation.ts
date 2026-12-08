import relations from '~/catalog/html-relations.json'
import { availabilityOf, type HtmlAvailability } from './html-availability'

export { htmlFacet, htmlOptions, type HtmlAvailability } from './html-availability'

/** Kinds of piece in the generated map (src/catalog/html-relations.json, `npm run catalog:index`). */
export type HtmlKind = keyof typeof relations

const byKind = relations as Record<HtmlKind, Record<string, string>>

/** Whether a piece also comes in HTML, from the relation the export report recorded. */
export const htmlAvailability = (kind: HtmlKind, id: string): HtmlAvailability => availabilityOf(byKind[kind][id])
