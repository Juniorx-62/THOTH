import type { AnimationDefinition } from '../types'
import { collapse, fadeOut, fadeUp, scaleIn, slideIn, staggerList, swipeDismiss } from './definitions/entrance-exit'
import { badgeBump, checkDraw, hoverLift, iconSwap, likeBurst, magnetic, pressScale, ripple, underline } from './definitions/interaction'
import {
  counter,
  dotsWave,
  scrollProgress,
  scrollReveal,
  sharedLayout,
  shimmer,
  slideFade,
  stylusLoader,
  typewriter,
  wordReveal,
} from './definitions/sequences'

/** Every animation in the lab. Add new ones in ./definitions and list them here. */
export const animationRegistry: AnimationDefinition[] = [
  fadeUp,
  scaleIn,
  slideIn,
  staggerList,
  fadeOut,
  collapse,
  swipeDismiss,
  hoverLift,
  magnetic,
  underline,
  pressScale,
  ripple,
  likeBurst,
  dotsWave,
  shimmer,
  stylusLoader,
  slideFade,
  sharedLayout,
  wordReveal,
  typewriter,
  counter,
  scrollReveal,
  scrollProgress,
  checkDraw,
  iconSwap,
  badgeBump,
]
