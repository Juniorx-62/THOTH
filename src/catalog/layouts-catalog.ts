/** Só os modelos de tela (veja `components-catalog.ts`). */
import { layoutCategories } from './categories'
import { layoutRegistry } from './layouts/registry'
import { sortByCategories } from './order'

export const layouts = sortByCategories(layoutRegistry, layoutCategories)
export const getLayout = (id: string) => layoutRegistry.find((l) => l.id === id)
export const layoutsInCategory = (category: string) => layouts.filter((l) => l.category === category)
