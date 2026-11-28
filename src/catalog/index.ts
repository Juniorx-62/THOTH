/**
 * Catalog access layer. UI code reads catalog content only through these
 * functions — swapping the static registries for an API later means
 * changing this file, not the pages.
 */
import { animationRegistry } from './animations/registry'
import { animationCategories, componentCategories, layoutCategories } from './categories'
import { componentRegistry } from './components/registry'
import { exampleRegistry } from './examples/registry'
import { kitItems } from './kit'
import { layoutRegistry } from './layouts/registry'
import { sortByCategories } from './order'

/**
 * Registries grow in batches, so their raw order scatters a category across
 * the list. The catalogue is read in category order instead (ADR 0024): the
 * order of the lists in categories.ts and, inside each category, its `order`
 * (what is not named there follows in registry order). The "Todos" grid, the
 * previous/next links and the Área de testes picker all show the same sequence.
 */
const components = sortByCategories(componentRegistry, componentCategories)
const animations = sortByCategories(animationRegistry, animationCategories)
const layouts = sortByCategories(layoutRegistry, layoutCategories)

export const catalog = {
  components,
  /** Kit HTML: componentes em HTML, CSS e JS puro (já em ordem de grupo). */
  kit: kitItems,
  animations,
  layouts,
  examples: exampleRegistry,
}

export const getComponent = (id: string) => componentRegistry.find((c) => c.id === id)
export const getAnimation = (id: string) => animationRegistry.find((a) => a.id === id)
export const getLayout = (id: string) => layoutRegistry.find((l) => l.id === id)
export const getExample = (id: string) => exampleRegistry.find((e) => e.id === id)

export const componentsInCategory = (category: string) => components.filter((c) => c.category === category)
export const animationsInCategory = (category: string) => animations.filter((a) => a.category === category)
export const layoutsInCategory = (category: string) => layouts.filter((l) => l.category === category)

/** Where an item sits in a list: its neighbours and its 0-based position (-1 when absent). */
export function neighbours<T extends { id: string }>(list: readonly T[], id: string) {
  const index = list.findIndex((x) => x.id === id)
  return {
    index,
    prev: index > 0 ? list[index - 1] : undefined,
    next: index >= 0 ? list[index + 1] : undefined,
  }
}

/** Newest first, by the date each entry joined the library. */
export function recentlyAdded(limit = 6) {
  return [...componentRegistry].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit)
}
