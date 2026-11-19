import { useEffect, useRef, useState, type ComponentType } from 'react'
import { defineAnimation, options } from '../../define'
import { fromFile, fromSpec, type AnimationSource } from '../source'
import { toTransition } from '../runtime'
import { lazySource } from './code-defaults'
import { StaggerList } from '../interactive/StaggerList'
import { FadeOut } from '../interactive/FadeOut'
import { CollapseRemove } from '../interactive/CollapseRemove'
import { SwipeDismiss } from '../interactive/SwipeDismiss'
import type { AnimationDemoProps, AnimationParams } from '../../types'

const ADDED = '2026-11-14T12:00:00Z'

const staggerListSource = lazySource(() => import('../interactive/StaggerList.tsx?raw'))
const fadeOutSource = lazySource(() => import('../interactive/FadeOut.tsx?raw'))
const collapseRemoveSource = lazySource(() => import('../interactive/CollapseRemove.tsx?raw'))
const swipeDismissSource = lazySource(() => import('../interactive/SwipeDismiss.tsx?raw'))

/** The lab's curve as a Motion transition, without the delay (the components take it on its own). */
export function motionTransition(p: AnimationParams) {
  const { delay: _delay, ...transition } = toTransition(p)
  return transition
}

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

/* ---------------------------------------------------------------- Entrance */

export const fadeUp = defineAnimation({
  id: 'fade-up',
  name: 'Aparecer subindo',
  description: 'A entrada mais usada: o elemento ganha opacidade enquanto sobe um pouco. Em interfaces, mantenha a distância pequena (de 4 a 12 px).',
  category: 'entrance',
  tags: ['revelar', 'aparecer', 'opacidade', 'deslocamento'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 420, delay: 0, easing: 'emphasized', distance: 12, bounce: 0.2 },
  controls: {
    distance: { type: 'number', label: 'Distância', min: 0, max: 48, unit: 'px' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05, description: 'Só vale com a curva Mola.' },
  },
  ...fromSpec((p) => ({ keyframes: { opacity: [0, 1], y: [Number(p.distance), 0] }, transition: toTransition(p) })),
  reference: { label: 'Motion: propriedade animate', url: 'https://motion.dev/docs/react-animation' },
})

export const scaleIn = defineAnimation({
  id: 'scale-in',
  name: 'Ampliar e focar',
  description: 'Traz o conteúdo para o foco a partir de um estado um pouco menor e desfocado. Bom para balões, menus e avisos rápidos.',
  category: 'entrance',
  tags: ['balão', 'menu', 'desfoque', 'escala'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 260, delay: 0, easing: 'emphasized', from: 0.94, bounce: 0.25 },
  controls: {
    from: { type: 'number', label: 'Escala inicial', min: 0.5, max: 1, step: 0.01 },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromSpec((p) => ({ keyframes: { opacity: [0, 1], scale: [Number(p.from), 1], filter: ['blur(4px)', 'blur(0px)'] }, transition: toTransition(p) })),
})

export const slideIn = defineAnimation({
  id: 'slide-in',
  name: 'Deslizar pela borda',
  description: 'Entra pela borda escolhida. Use o lado de onde o conteúdo “vem” (por exemplo, um painel que entra pela direita).',
  category: 'entrance',
  tags: ['deslizar', 'direção', 'painel', 'painel lateral'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 480, delay: 0, easing: 'spring', direction: 'right', distance: 64, bounce: 0.15 },
  controls: {
    direction: { type: 'segmented', label: 'Posição inicial', options: [...options('left', 'right'), { value: 'up', label: 'Acima' }, { value: 'down', label: 'Abaixo' }] },
    distance: { type: 'number', label: 'Distância', min: 8, max: 200, unit: 'px' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...fromSpec(
    (p) => {
      const axis = p.direction === 'left' || p.direction === 'right' ? 'x' : 'y'
      const sign = p.direction === 'left' || p.direction === 'up' ? -1 : 1
      return { keyframes: { opacity: [0, 1], [axis]: [sign * Number(p.distance), 0] }, transition: toTransition(p) }
    },
    // The demo slides in from beyond a clipped edge, as a panel would.
    () => ({ frameClassName: 'overflow-hidden p-4' }),
  ),
})

const staggerRun = (p: AnimationParams) => p.delay + p.duration + Number(p.stagger) * 4

export const staggerList = defineAnimation({
  id: 'stagger-list',
  name: 'Lista em cascata',
  description: 'Os itens entram um depois do outro. O tempo total cresce com a lista; em listas longas, limite esse tempo a cerca de 300 ms.',
  category: 'entrance',
  tags: ['cascata', 'lista', 'sequência', 'itens'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 360, delay: 0, easing: 'emphasized', stagger: 60, bounce: 0.2 },
  // Five items: the last one starts four intervals after the first.
  cycle: staggerRun,
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre itens', min: 0, max: 200, step: 5, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  ...withRepeat(
    fromFile({
      source: staggerListSource,
      Component: StaggerList,
      props: (p) => ({ interval: Number(p.stagger) / 1000, delay: p.delay / 1000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    staggerRun,
    1000,
  ),
})

/* -------------------------------------------------------------------- Exit */

export const fadeOut = defineAnimation({
  id: 'fade-out',
  name: 'Desaparecer',
  description: 'A saída é mais rápida que a entrada (cerca de 60% a 70% do tempo) e usa uma curva que acelera, para o elemento ir embora ganhando velocidade.',
  category: 'exit',
  tags: ['dispensar', 'remover', 'AnimatePresence'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 200, delay: 300, easing: 'exit', distance: 6 },
  controls: { distance: { type: 'number', label: 'Queda', min: 0, max: 32, unit: 'px' } },
  ...withRepeat(
    fromFile({
      source: fadeOutSource,
      Component: FadeOut,
      props: (p) => ({ distance: Number(p.distance), delay: p.delay / 1000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    (p) => p.delay + p.duration,
  ),
})

const collapseRun = (p: AnimationParams) => p.delay + p.duration * 1.5

export const collapse = defineAnimation({
  id: 'collapse-remove',
  name: 'Sumir e fechar o espaço',
  description: 'Remoção em duas etapas: primeiro o conteúdo some, depois o espaço se fecha, e os itens vizinhos nunca dão saltos.',
  category: 'exit',
  tags: ['lista', 'excluir', 'altura', 'sequência'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 280, delay: 400, easing: 'standard' },
  // The content fades in half the duration, then the space closes in the whole of it.
  cycle: collapseRun,
  ...withRepeat(
    fromFile({
      source: collapseRemoveSource,
      Component: CollapseRemove,
      props: (p) => ({ delay: p.delay / 1000, fade: p.duration / 2000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    collapseRun,
    900,
  ),
})

const swipeRun = (p: AnimationParams) => p.delay + 180 + p.duration

export const swipeDismiss = defineAnimation({
  id: 'swipe-dismiss',
  name: 'Deslizar para dispensar',
  description: 'Um pequeno recuo e depois um arremesso rápido. Esse impulso para trás faz a saída parecer intencional.',
  category: 'exit',
  tags: ['deslizar', 'aviso rápido', 'cartão', 'antecipação'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 320, delay: 300, easing: 'exit' },
  // The 180 ms wind-up comes before the throw.
  cycle: swipeRun,
  ...withRepeat(
    fromFile({
      source: swipeDismissSource,
      Component: SwipeDismiss,
      props: (p) => ({ delay: p.delay / 1000, transition: motionTransition(p) }),
      paused: 'paused',
    }),
    swipeRun,
    800,
  ),
})