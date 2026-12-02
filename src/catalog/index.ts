/**
 * Catalog access layer. UI code reads catalog content only through these
 * functions — swapping the static registries for an API later means
 * changing this file, not the pages.
 */
import { animations, animationsInCategory, getAnimation } from './animations-catalog'
import { components, componentsInCategory, getComponent } from './components-catalog'
import { componentRegistry } from './components/registry'
import { exampleRegistry } from './examples/registry'
import { kitItems } from './kit'
import { getLayout, layouts, layoutsInCategory } from './layouts-catalog'

/**
 * Registries grow in batches, so their raw order scatters a category across
 * the list. The catalogue is read in category order instead (ADR 0024); that
 * ordering lives in the *-catalog.ts files, which pages that need only one kind
 * import directly (so they do not download the others).
 */
export const catalog = {
  components,
  /** Orthos UI: componentes em HTML, CSS e JS puro (já em ordem de grupo). */
  kit: kitItems,
  animations,
  layouts,
  examples: exampleRegistry,
}

export { getAnimation, getComponent, getLayout, animationsInCategory, componentsInCategory, layoutsInCategory }
export const getExample = (id: string) => exampleRegistry.find((e) => e.id === id)


export { neighbours } from './neighbours'

/** Newest first, by the date each entry joined the library. */
export function recentlyAdded(limit = 6) {
  return [...componentRegistry].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit)
}
