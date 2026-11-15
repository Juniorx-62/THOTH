/**
 * Catalog access layer. UI code reads catalog content only through these
 * functions — swapping the static registries for an API later means
 * changing this file, not the pages.
 */
import { animationRegistry } from './animations/registry'
import { componentRegistry } from './components/registry'
import { exampleRegistry } from './examples/registry'
import { kitItems } from './kit'
import { layoutRegistry } from './layouts/registry'

export const catalog = {
  components: componentRegistry,
  /** Kit HTML: componentes em HTML, CSS e JS puro. */
  kit: kitItems,
  animations: animationRegistry,
  layouts: layoutRegistry,
  examples: exampleRegistry,
}

export const getComponent = (id: string) => componentRegistry.find((c) => c.id === id)
export const getAnimation = (id: string) => animationRegistry.find((a) => a.id === id)
export const getLayout = (id: string) => layoutRegistry.find((l) => l.id === id)
export const getExample = (id: string) => exampleRegistry.find((e) => e.id === id)

export const componentsInCategory = (category: string) => componentRegistry.filter((c) => c.category === category)
export const animationsInCategory = (category: string) => animationRegistry.filter((a) => a.category === category)

/** Newest first, by the date each entry joined the library. */
export function recentlyAdded(limit = 6) {
  return [...componentRegistry].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit)
}
