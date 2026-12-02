/** Só as animações (veja `components-catalog.ts`). */
import { animationRegistry } from './animations/registry'
import { animationCategories } from './categories'
import { sortByCategories } from './order'

export const animations = sortByCategories(animationRegistry, animationCategories)
export const getAnimation = (id: string) => animationRegistry.find((a) => a.id === id)
export const animationsInCategory = (category: string) => animations.filter((a) => a.category === category)
