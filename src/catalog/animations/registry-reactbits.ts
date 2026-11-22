import type { AnimationDefinition } from '../types'
import { blobCursor, crosshair, cubeGrid, orbitImages, pixelTrail, ribbons, metaBalls, swarmCursor, stickerPeel, ghostCursor, electricBorder, filmGrain, glareHover, pixelTransition } from './definitions/reactbits-anim'
import { shaderBackgrounds } from './definitions/reactbits-bg'
import { canvasBackgrounds } from './definitions/reactbits-anim-3'
import { interfaceEffects } from './definitions/reactbits-anim-4'
import { interfaceEffects2 } from './definitions/reactbits-anim-5'
import { interfaceEffects3 } from './definitions/reactbits-anim-6'
import { interfaceEffects4 } from './definitions/reactbits-anim-7'
import { finalEffects } from './definitions/reactbits-anim-8'
import { afterAudit } from './definitions/reactbits-anim-9'
import { starBorder, magnetLines, targetCursor, antigravity, logoLoop } from './definitions/reactbits-anim-2'
import { circularText, glitchText, gradientText, strokeText, focusWords, splitFlap, depthText, echoText, foldText, fuzzyText, letterShuffle, particleText, curvedText, textTrail, velocityMarquee, photoHeading, asciiText, outlineLetters, warpText, fallingWords } from './definitions/reactbits-text'

/**
 * Text effects inspired by the free React Bits catalogue and rebuilt from
 * scratch for THOTH (see docs/referencias-reactbits.md). Definitions live in
 * ./definitions/reactbits-text*.tsx; the copyable components in ./interactive.
 */
const batch2 = [starBorder, magnetLines, targetCursor, antigravity, logoLoop]

export const reactBitsAnimations: AnimationDefinition[] = [...batch2, ...shaderBackgrounds, ...canvasBackgrounds, ...interfaceEffects, ...interfaceEffects2, ...interfaceEffects3, ...interfaceEffects4, ...finalEffects, ...afterAudit, circularText, glitchText, gradientText, strokeText, focusWords, splitFlap, depthText, echoText, foldText, fuzzyText, letterShuffle, particleText, curvedText, textTrail, velocityMarquee, photoHeading, asciiText, outlineLetters, warpText, fallingWords, glareHover, filmGrain, electricBorder, pixelTransition, blobCursor, cubeGrid, crosshair, orbitImages, pixelTrail, ribbons, metaBalls, swarmCursor, stickerPeel, ghostCursor]
