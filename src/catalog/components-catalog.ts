/**
 * Só os componentes React. As páginas que não mostram animações, modelos de tela nem o Orthos UI importam daqui
 * (e não de `~/catalog`), para não baixar o resto do catálogo.
 */
import { componentCategories } from './categories'
import { componentRegistry } from './components/registry'
import { sortByCategories } from './order'

export const components = sortByCategories(componentRegistry, componentCategories)
export const getComponent = (id: string) => componentRegistry.find((c) => c.id === id)
export const componentsInCategory = (category: string) => components.filter((c) => c.category === category)

/** Newest first, by the date each entry joined the library. */
export function recentlyAdded(limit = 6) {
  return [...componentRegistry].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit)
}
