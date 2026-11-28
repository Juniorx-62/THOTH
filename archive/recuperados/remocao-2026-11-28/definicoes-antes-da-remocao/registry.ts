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
import { flipCard, flipWords, morphMenu, spotlight, textScramble, textShimmer, tilt } from './definitions/expressive'
import { flickeringGrid, marquee } from './definitions/ambient'
import { longWait, sonar, symbolDraw } from './definitions/loading-states'
import { extraAnimations } from './registry-extra'
import { depthAnimations } from './registry-3d'
import { animations21st } from './registry-21st'
import { reactBitsAnimations } from './registry-reactbits'
import { applyFamilies } from './families/family'
import { FAMILIES } from './families'

/** Every animation in the lab. Add new ones in ./definitions and list them here. */
const baseRegistry: AnimationDefinition[] = [
  fadeUp,
  scaleIn,
  slideIn,
  staggerList,
  fadeOut,
  collapse,
  swipeDismiss,
  hoverLift,
  magnetic,
  tilt,
  spotlight,
  underline,
  pressScale,
  ripple,
  likeBurst,
  flipCard,
  dotsWave,
  shimmer,
  stylusLoader,
  symbolDraw,
  sonar,
  longWait,
  slideFade,
  sharedLayout,
  wordReveal,
  typewriter,
  textScramble,
  textShimmer,
  flipWords,
  counter,
  scrollReveal,
  scrollProgress,
  checkDraw,
  iconSwap,
  morphMenu,
  badgeBump,
  marquee,
  flickeringGrid,
  ...extraAnimations,
  ...depthAnimations,
  ...animations21st,
  ...reactBitsAnimations,
]

/** The registry the app uses: every effect is a piece of its own, and each family is an extra piece that groups them. */
export const animationRegistry: AnimationDefinition[] = applyFamilies(baseRegistry, FAMILIES)
