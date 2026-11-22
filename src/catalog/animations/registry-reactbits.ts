import type { AnimationDefinition } from '../types'
import { blobCursor, crosshair, cubeGrid, orbitImages, pixelTrail, ribbons, metaBalls, swarmCursor, stickerPeel, ghostCursor, electricBorder, filmGrain, glareHover, pixelTransition } from './definitions/reactbits-anim'
import { circularText, glitchText, gradientText, strokeText, focusWords, splitFlap, depthText, echoText, foldText, fuzzyText, letterShuffle, particleText, curvedText, textTrail, velocityMarquee, photoHeading, asciiText, outlineLetters, warpText, fallingWords } from './definitions/reactbits-text'

/**
 * Text effects inspired by the free React Bits catalogue and rebuilt from
 * scratch for THOTH (see docs/referencias-reactbits.md). Definitions live in
 * ./definitions/reactbits-text*.tsx; the copyable components in ./interactive.
 */
export const reactBitsAnimations: AnimationDefinition[] = [circularText, glitchText, gradientText, strokeText, focusWords, splitFlap, depthText, echoText, foldText, fuzzyText, letterShuffle, particleText, curvedText, textTrail, velocityMarquee, photoHeading, asciiText, outlineLetters, warpText, fallingWords, glareHover, filmGrain, electricBorder, pixelTransition, blobCursor, cubeGrid, crosshair, orbitImages, pixelTrail, ribbons, metaBalls, swarmCursor, stickerPeel, ghostCursor]
