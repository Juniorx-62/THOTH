import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { motion } from 'motion/react'
import type { AnimationDemoProps, AnimationParams, AnimationSource, ElementSpecData, VanillaPort } from '../types'
import { withDefaults, type LazySource } from './definitions/code-defaults'
import { printTransition, printValue } from './print'
import { loopOptions, useTimeline } from './runtime'
import { useSceneMode } from './scene-mode'
import { Specimen } from './specimen'

/*
 * One source per animation: the demo runs exactly what the code panel shows and
 * the export ships. A definition takes one of these instead of writing a Demo
 * and a code string side by side:
 *
 * - fromSpec: Motion values on one element (entrance, hover, press). The demo
 *   plays them and the code prints them, with the same transition.
 * - fromCss: a CSS animation and its HTML. The demo renders that very HTML with
 *   that very CSS, scoped to the demo; the lab only adds pause and restart.
 * - fromFile: a real component file (state, pointer, timers). The demo renders
 *   the component with props(p); the code is the file with props(p) written in
 *   as its default values (withDefaults).
 */

export type { AnimationSource }

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/* ------------------------------------------------------------------- spec */

type MotionValues = Record<string, number | string | Array<number | string>>

export interface ElementSpec extends ElementSpecData {
  /** The animated element: <motion.div> unless said otherwise. */
  tag?: 'div' | 'button' | 'span' | 'a' | 'li'
  /** Timeline: from the first value to the last (initial → animate in the code). */
  keyframes?: MotionValues
  whileHover?: MotionValues
  whileTap?: MotionValues
  /** The Motion transition, usually toTransition(p). */
  transition: object
  /** Classes on the animated element, in the demo and in the code. */
  className?: string
}

/** What the demo puts inside the element (the exported component takes it as children). */
export interface SpecStage {
  className?: string
  children?: ReactNode
  /** Classes on the demo's frame around the element (a clipped edge to slide in from). */
  frameClassName?: string
}

function splitKeyframes(keyframes: MotionValues) {
  const initial: Record<string, unknown> = {}
  const animate: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(keyframes)) {
    if (!Array.isArray(v)) animate[k] = v
    else if (v.length === 2) [initial[k], animate[k]] = v
    else [initial[k], animate[k]] = [v[0], v]
  }
  return { initial, animate }
}

/** The element as code: `<motion.div initial={…} animate={…} transition={…} />`. */
export function printSpec(s: ElementSpec) {
  const attrs: string[] = []
  if (s.keyframes) {
    const { initial, animate } = splitKeyframes(s.keyframes)
    attrs.push(`initial={${printValue(initial)}}`, `animate={${printValue(animate)}}`)
  }
  if (s.whileHover) attrs.push(`whileHover={${printValue(s.whileHover)}}`)
  if (s.whileTap) attrs.push(`whileTap={${printValue(s.whileTap)}}`)
  attrs.push(`transition={${printTransition(s.transition as Record<string, unknown>)}}`)
  if (s.className) attrs.push(`className="${s.className}"`)
  return `<motion.${s.tag ?? 'div'}\n${attrs.map((a) => `  ${a}`).join('\n')}\n/>`
}

export function fromSpec(spec: (p: AnimationParams) => ElementSpec, stage?: (p: AnimationParams) => SpecStage): AnimationSource {
  function SpecDemo({ params, playing, iteration, loop }: AnimationDemoProps) {
    const s = spec(params)
    const st = stage?.(params) ?? {}
    const keyframes = s.keyframes
    const scope = useTimeline((animate) => (keyframes ? animate('[data-subject]', keyframes, { ...s.transition, ...loopOptions(loop, 0.8) }) : undefined), {
      playing,
      iteration,
      loop,
      params,
    })
    const Tag = motion[s.tag ?? 'div']
    const element = (
      <Tag
        data-subject
        whileHover={s.whileHover}
        whileTap={s.whileTap}
        transition={keyframes ? undefined : s.transition}
        className={cx(s.className, st.className)}
        {...(s.tag === 'button' ? { type: 'button' as const } : {})}
      >
        {st.children ?? <Specimen />}
      </Tag>
    )
    return keyframes || st.frameClassName ? (
      <div ref={scope} className={st.frameClassName}>
        {element}
      </div>
    ) : (
      element
    )
  }
  return { Demo: SpecDemo, code: (p) => printSpec(spec(p)), spec } as AnimationSource
}

/* -------------------------------------------------------------------- css */

/** Top-level blocks of a stylesheet: [prelude, whole block text]. */
function blocks(css: string) {
  const out: Array<{ prelude: string; text: string }> = []
  let depth = 0
  let start = 0
  for (let i = 0; i < css.length; i++) {
    if (css[i] === '{') depth++
    else if (css[i] === '}' && --depth === 0) {
      const text = css.slice(start, i + 1).trim()
      out.push({ prelude: text.slice(0, text.indexOf('{')).trim(), text })
      start = i + 1
    }
  }
  return out
}

/**
 * The animation's own CSS, for one demo: its rules scoped to the demo root,
 * its keyframes renamed (they are global), and without its reduced-motion block
 * (the lab already respects the preference and lets the person opt in).
 */
export function scopeCss(css: string, scope: string) {
  const all = blocks(css.replace(/\/\*[\s\S]*?\*\//g, ''))
  const names = all.map((b) => /^@keyframes\s+([\w-]+)/.exec(b.prelude)?.[1]).filter((n): n is string => !!n)
  // Only where a keyframes name can appear: its @keyframes prelude and animation / animation-name
  // values. A class that shares the name (.text-shimmer and @keyframes text-shimmer) stays as it is.
  const swap = (value: string) => names.reduce((t, n) => t.replace(new RegExp(`(?<![\\w-])${n}(?![\\w-])`, 'g'), `${n}-${scope}`), value)
  const rename = (text: string) =>
    text.replace(/^(@keyframes\s+)([\w-]+)/, (_, at: string, n: string) => `${at}${swap(n)}`).replace(/(animation(?:-name)?\s*:\s*)([^;}]+)/g, (_, prop: string, v: string) => `${prop}${swap(v)}`)
  const kept = all.filter((b) => !/^@media[^{]*prefers-reduced-motion/.test(b.prelude))
  const keyframes = kept.filter((b) => b.prelude.startsWith('@keyframes')).map((b) => rename(b.text))
  const rules = kept.filter((b) => !b.prelude.startsWith('@keyframes')).map((b) => rename(b.text))
  const root = `[data-anim="${scope}"]`
  return [
    ...keyframes,
    `@scope (${root}) {\n${rules.join('\n')}\n}`,
    `${root}[data-parked], ${root}[data-parked] *, ${root}[data-parked] *::before, ${root}[data-parked] *::after { animation: none !important; }`,
    `${root}[data-paused], ${root}[data-paused] *, ${root}[data-paused] *::before, ${root}[data-paused] *::after { animation-play-state: paused !important; }`,
  ].join('\n')
}

export function fromCss({ css, html }: { css: (p: AnimationParams) => string; html: (p: AnimationParams) => string }): AnimationSource {
  function CssDemo({ params, playing, iteration, parked }: AnimationDemoProps) {
    const scope = `a${useId().replace(/[^\w-]/g, '')}`
    return (
      <div
        key={iteration}
        data-anim={scope}
        data-paused={playing ? undefined : ''}
        data-parked={parked && !playing ? '' : undefined}
        className="w-full max-w-full"
        // Sample links (href="#") stay on the lab page instead of jumping to its top.
        onClick={(e) => {
          if ((e.target as Element).closest('a[href="#"]')) e.preventDefault()
        }}
      >
        <style>{scopeCss(css(params), scope)}</style>
        <div dangerouslySetInnerHTML={{ __html: html(params) }} />
      </div>
    )
  }
  return { Demo: CssDemo, code: css, html } as AnimationSource
}

/* ------------------------------------------------------------------- file */

export interface FileSource<P> {
  /** The component's own file (lazySource(() => import('../interactive/X.tsx?raw'))). */
  source: LazySource
  Component: ComponentType<P>
  /** The props the demo passes, written into the code as the component's defaults. */
  props: (p: AnimationParams) => Partial<P>
  /** Props only the demo needs (layout classes, staging content): never in the code. */
  stage?: (p: AnimationParams) => Partial<P>
  /** Wraps the component in the demo (a scroll area, a status line). */
  Frame?: ComponentType<{ params: AnimationParams; children: ReactNode }>
  /** A timeline component's pause prop: the lab's Pausar drives it. */
  paused?: keyof P & string
  /** A timeline component's repeat prop: the lab's Repetir drives it (the copied code keeps its default). */
  loop?: keyof P & string
  /** How the React export renders it, when it has required props. */
  example?: (p: AnimationParams) => string
  /** Hand port to plain HTML, CSS and JS (animations/vanilla/), for the HTML export. */
  vanilla?: VanillaPort
}

export function fromFile<P>({ source, Component, props, stage, Frame, paused, loop, example, vanilla }: FileSource<P>): AnimationSource {
  function FileDemo({ params, playing, iteration, loop: repeat }: AnimationDemoProps) {
    const lab = { ...(paused ? { [paused]: !playing } : {}), ...(loop ? { [loop]: repeat } : {}) }
    // "Só o efeito": no scene and none of the staging props that fit the piece to it. Only a piece with a
    // scene (Frame) has that mode: for the others, the staging props are the demo itself (the curve and
    // photos of Letreiro em curva), and dropping them left an empty stage.
    const mode = useSceneMode()
    const bare = !!Frame && mode === 'effect'
    const el = <Component key={iteration} {...(props(params) as P)} {...(bare ? {} : (stage?.(params) as P))} {...lab} />
    return Frame && !bare ? <Frame params={params}>{el}</Frame> : el
  }
  return {
    Demo: FileDemo,
    code: (p) => withDefaults(source, props(p) as Record<string, unknown>),
    ...(example ? { example } : {}),
    ...(Frame ? { hasScene: true } : {}),
    ...(vanilla ? { vanilla } : {}),
  } as AnimationSource
}

/* ----------------------------------------------------------------- repeat */

/**
 * Repetir and live settings for a file-based timeline. fromFile remounts the
 * component on Reiniciar; this also remounts it when a setting changes (the
 * run starts over with it, as the code would) and, while the lab repeats,
 * after each run plus a pause. Pausing keeps the time left.
 */
export function withRepeat(source: AnimationSource, run: (p: AnimationParams) => number, pause = 600): AnimationSource {
  return { ...source, Demo: repeating(source.Demo, run, pause) }
}

function repeating(Demo: ComponentType<AnimationDemoProps>, run: (p: AnimationParams) => number, pause: number): ComponentType<AnimationDemoProps> {
  function RepeatingDemo(props: AnimationDemoProps) {
    const { params, playing, iteration, loop } = props
    const signature = `${iteration}|${JSON.stringify(params)}`
    const [seen, setSeen] = useState(signature)
    const [round, setRound] = useState(0)
    if (seen !== signature) {
      setSeen(signature)
      setRound((r) => r + 1)
    }
    const length = run(params) + pause
    const left = useRef(length)
    useEffect(() => {
      left.current = length
    }, [round, length])
    useEffect(() => {
      if (!loop || !playing) return
      const started = performance.now()
      const timer = setTimeout(() => setRound((r) => r + 1), left.current)
      return () => {
        clearTimeout(timer)
        left.current -= performance.now() - started
      }
    }, [loop, playing, round, length])
    return <Demo {...props} iteration={round} />
  }
  return RepeatingDemo
}
