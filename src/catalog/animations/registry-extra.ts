import type { AnimationDefinition } from '../types'
import { borderBeam, clickSpark, confettiBurst, dockMagnify, progressiveBlur, sparklesText, themeReveal } from './definitions/effects'
import { animatedBeam, cardStack, highlighterDraw, holdToConfirm, numberRoll, scrollTextReveal, statefulButton } from './definitions/effects-2'

/** New animations (effects batch). Definitions live in ./definitions/effects*.tsx. */
export const extraAnimations: AnimationDefinition[] = [
  borderBeam,
  sparklesText,
  animatedBeam,
  dockMagnify,
  themeReveal,
  confettiBurst,
  clickSpark,
  cardStack,
  statefulButton,
  holdToConfirm,
  progressiveBlur,
  scrollTextReveal,
  highlighterDraw,
  numberRoll,
]
