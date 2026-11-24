import type { ComponentType, ReactNode } from 'react'
import type { AnimationParams } from '../../types'
import { HeroCopy, type HeroCopyProps } from './scene-parts'
import { useSceneChrome } from '../scene-mode'

/*
 * Demo scenes (lab only): a real piece of interface around an effect, so it is
 * seen the way it would be used and not as a bare rectangle. The exported
 * component is only the effect.
 *
 * - heroScene: the effect (a background) fills a dark landing hero and the
 *   copy sits above it.
 * - photoScene: a real photo with a scrim fills the stage and the effect lays
 *   over it, with the copy as the effect's own children.
 *
 * Both pin a dark theme so a vivid effect never sits under low-contrast text,
 * and let the pointer through to the effect.
 */

/** Makes an effect fill the scene instead of drawing its own card. */
export const FILL_SCENE = 'aspect-auto! size-full! max-w-none! rounded-none! border-0! bg-transparent!'

type SceneFrame = ComponentType<{ params: AnimationParams; children: ReactNode }>

const FRAME =
  'relative isolate @container aspect-[16/10] w-full max-w-[820px] overflow-hidden rounded-2xl bg-[#08090c] shadow-xl ring-1 ring-white/10'

const FRAME_FULL = 'relative isolate @container size-full overflow-hidden rounded-2xl bg-[#08090c] shadow-xl ring-1 ring-white/10'

/** An effect behind the copy of a hero (the effect is the Frame's child). */
export function heroScene(copy?: HeroCopyProps): SceneFrame {
  return function HeroSceneFrame({ children }) {
    const chrome = useSceneChrome()
    return (
      <div data-theme="dark" className={chrome.full ? FRAME_FULL : FRAME}>
        <div className="absolute inset-0 overflow-hidden">{children}</div>
        {chrome.dim && <span aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/45 via-black/10 to-black/55" />}
        {chrome.copy !== false && <HeroCopy {...copy} {...chrome.copy} />}
      </div>
    )
  }
}

/** The default hero scene. */
export const HeroScene = heroScene()

/** A photo under an effect; the copy goes in as the effect's children (see photoStage). */
export function photoScene(src: string, copy?: HeroCopyProps, position = 'center'): SceneFrame {
  return function PhotoSceneFrame({ children }) {
    const chrome = useSceneChrome()
    return (
      <div data-theme="dark" className={chrome.full ? FRAME_FULL : FRAME}>
        <img src={src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: position }} />
        {chrome.dim && <span aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/55 via-black/25 to-black/65" />}
        <div className="absolute inset-0">{children}</div>
        {copy && chrome.copy !== false && <HeroCopy {...copy} />}
      </div>
    )
  }
}

/** What an effect that takes children gets in a photo scene: the fill classes and the hero copy. */
export const photoStage = (copy?: HeroCopyProps) => ({ className: FILL_SCENE, children: <HeroCopy {...copy} /> })
