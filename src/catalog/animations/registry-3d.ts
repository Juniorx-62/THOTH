import type { AnimationDefinition } from '../types'
import { button3d, depthParallax, fanCards, holoCard, pageTurn, photoCube, ringCarousel, tagSphere } from './definitions/depth-3d'
import { thothMascot } from './definitions/mascot-3d'
import { dotGrid, magnifierLens, reactiveLetters, stickyCursor } from './definitions/pointer'

/**
 * 3D and pointer effects. Definitions live in ./definitions/depth-3d.tsx and
 * ./definitions/pointer.tsx; the copyable components in ./interactive.
 */
export const depthAnimations: AnimationDefinition[] = [
  holoCard,
  ringCarousel,
  photoCube,
  depthParallax,
  pageTurn,
  tagSphere,
  fanCards,
  button3d,
  thothMascot,
  dotGrid,
  stickyCursor,
  reactiveLetters,
  magnifierLens,
]
