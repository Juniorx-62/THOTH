import { useEffect, useRef } from 'react'
import { useAnimate, type AnimationPlaybackControls, type Transition } from 'motion/react'
import type { AnimationDefinition, AnimationParams, AnimationSetting } from '../types'

export interface Easing {
  id: string
  label: string
  /** Cubic-bezier control points; absent for spring. */
  bezier?: [number, number, number, number]
}

export const easings: Easing[] = [
  { id: 'standard', label: 'Padrão do THOTH', bezier: [0.2, 0, 0, 1] },
  { id: 'emphasized', label: 'Enfática, freia no fim (expo out)', bezier: [0.16, 1, 0.3, 1] },
  { id: 'exit', label: 'Saída, acelera (ease in)', bezier: [0.4, 0, 1, 1] },
  { id: 'in-out', label: 'Suave no início e no fim (in-out)', bezier: [0.65, 0, 0.35, 1] },
  { id: 'back-out', label: 'Passa do ponto e volta (back out)', bezier: [0.34, 1.56, 0.64, 1] },
  { id: 'linear', label: 'Linear, velocidade constante', bezier: [0, 0, 1, 1] },
  { id: 'spring', label: 'Mola (física)' },
]

export const getEasing = (id: string) => easings.find((e) => e.id === id) ?? easings[0]

export function cssEasing(id: string): string {
  const e = getEasing(id)
  if (!e.bezier) return 'cubic-bezier(0.34, 1.56, 0.64, 1)' // closest CSS stand-in for a spring
  if (e.id === 'linear') return 'linear'
  return `cubic-bezier(${e.bezier.join(', ')})`
}

/** Motion transition object from lab params. */
export function toTransition(p: AnimationParams, extra: Transition = {}): Transition {
  const e = getEasing(p.easing)
  const base: Transition = e.bezier
    ? { duration: p.duration / 1000, ease: e.id === 'linear' ? 'linear' : e.bezier }
    : { type: 'spring', duration: p.duration / 1000, bounce: Number(p.bounce ?? 0.3) }
  return { ...base, delay: p.delay / 1000, ...extra }
}

/** Code fragment for the transition, e.g. `{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }`. */
export function transitionCode(p: AnimationParams, extra = ''): string {
  const e = getEasing(p.easing)
  const parts = e.bezier
    ? [`duration: ${p.duration / 1000}`, e.id === 'linear' ? `ease: 'linear'` : `ease: [${e.bezier.join(', ')}]`]
    : [`type: 'spring'`, `duration: ${p.duration / 1000}`, `bounce: ${Number(p.bounce ?? 0.3)}`]
  if (p.delay) parts.push(`delay: ${p.delay / 1000}`)
  if (extra) parts.push(extra)
  return `{ ${parts.join(', ')} }`
}

type AnimateFn = ReturnType<typeof useAnimate>[1]

/**
 * Drives a Motion timeline from the lab's playback state:
 * re-runs on restart/param change, pauses and resumes on toggle.
 *
 * Until playback starts (cards at rest, reduced motion) no animation is
 * created: every demo subject's natural markup is its resting frame —
 * visible, like the end of an entrance or the start of an exit. Parking
 * again restores the original inline styles, so a demo never freezes on
 * an invisible frame.
 */
export function useTimeline(
  build: (animate: AnimateFn) => AnimationPlaybackControls | undefined,
  { playing, iteration, loop, params }: { playing: boolean; iteration: number; loop: boolean; params: AnimationParams },
) {
  const [scope, animate] = useAnimate()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)
  const playingRef = useRef(playing)
  playingRef.current = playing
  /** True while showing the resting frame instead of a live timeline. */
  const parked = useRef(true)
  const natural = useRef<Map<Element, string | null> | null>(null)

  const snapshot = () => {
    const root = scope.current as Element | null
    if (!root || natural.current) return
    natural.current = new Map([root, ...root.querySelectorAll('*')].map((el) => [el, el.getAttribute('style')]))
  }
  const restore = () =>
    natural.current?.forEach((style, el) => (style == null ? el.removeAttribute('style') : el.setAttribute('style', style)))
  const stop = () => {
    controls.current?.cancel()
    controls.current = undefined
  }
  const start = () => {
    stop()
    parked.current = false
    controls.current = build(animate)
  }

  useEffect(() => {
    snapshot()
    if (playingRef.current) start()
    else {
      stop()
      parked.current = true
      restore()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [iteration, loop, JSON.stringify(params)])

  useEffect(() => {
    if (playing && parked.current) start()
    else if (playing) controls.current?.play()
    else controls.current?.pause()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => () => controls.current?.stop(), [])

  return scope
}

/** Whether the lab shows a base setting for this animation (see `settings` in the definition). */
export const usesSetting = (def: Pick<AnimationDefinition, 'settings'>, setting: AnimationSetting) => !def.settings || def.settings.includes(setting)

/**
 * The base settings the animation page offers, and so the ones the copied
 * code and the Markdown for AI talk about: one rule for every place.
 * A Motion hover reacts at once (no delay), and an animation without a
 * duration has no curve unless it is a spring.
 */
export function offeredSettings(def: Pick<AnimationDefinition, 'settings' | 'defaults' | 'trigger' | 'engine' | 'supportsSpring'>) {
  return {
    duration: def.defaults.duration > 0 && usesSetting(def, 'duration'),
    delay: (def.trigger !== 'hover' || def.engine === 'css') && usesSetting(def, 'delay'),
    easing: usesSetting(def, 'easing') && (def.defaults.duration > 0 || def.engine === 'css' || !!def.supportsSpring),
  }
}

/** Repeat options for looping demos. */
export const loopOptions = (loop: boolean, repeatDelay = 0.6) => (loop ? { repeat: Infinity, repeatDelay, repeatType: 'loop' as const } : {})

/** CSS animation shorthand honouring play state. */
export function cssAnimation(name: string, p: AnimationParams, loop: boolean, playing: boolean, iterations = loop ? 'infinite' : '1') {
  // Longhands only: mixing the `animation` shorthand with animationPlayState makes
  // React warn (and can drop the play state) every time playback toggles.
  return {
    animationName: name,
    animationDuration: `${p.duration}ms`,
    animationTimingFunction: cssEasing(p.easing),
    animationDelay: `${p.delay}ms`,
    animationIterationCount: iterations,
    animationFillMode: 'both',
    animationPlayState: playing ? 'running' : 'paused',
  } as const
}
