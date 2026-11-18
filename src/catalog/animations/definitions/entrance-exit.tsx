import { stagger } from 'motion/react'
import { defineAnimation, options } from '../../define'
import { loopOptions, toTransition, transitionCode, useTimeline } from '../runtime'
import { Specimen } from '../specimen'
import type { AnimationDemoProps } from '../../types'

const ADDED = '2026-11-14T12:00:00Z'

/* ---------------------------------------------------------------- Entrance */

function FadeUp({ params, playing, iteration, loop }: AnimationDemoProps) {
  const d = Number(params.distance)
  const scope = useTimeline(
    (animate) => animate('[data-subject]', { opacity: [0, 1], y: [d, 0] }, { ...toTransition(params), ...loopOptions(loop, 0.8) }),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope}>
      <Specimen data-subject />
    </div>
  )
}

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
  Demo: FadeUp,
  code: (p) => `<motion.div
  initial={{ opacity: 0, y: ${p.distance} }}
  animate={{ opacity: 1, y: 0 }}
  transition={${transitionCode(p)}}
/>`,
  reference: { label: 'Motion: propriedade animate', url: 'https://motion.dev/docs/react-animation' },
})

function ScaleIn({ params, playing, iteration, loop }: AnimationDemoProps) {
  const from = Number(params.from)
  const scope = useTimeline(
    (animate) => animate('[data-subject]', { opacity: [0, 1], scale: [from, 1], filter: ['blur(4px)', 'blur(0px)'] }, { ...toTransition(params), ...loopOptions(loop, 0.8) }),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope}>
      <Specimen data-subject />
    </div>
  )
}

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
  Demo: ScaleIn,
  code: (p) => `<motion.div
  initial={{ opacity: 0, scale: ${p.from}, filter: 'blur(4px)' }}
  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
  transition={${transitionCode(p)}}
/>`,
})

function SlideIn({ params, playing, iteration, loop }: AnimationDemoProps) {
  const dir = String(params.direction)
  const d = Number(params.distance)
  const axis = dir === 'left' || dir === 'right' ? 'x' : 'y'
  const sign = dir === 'left' || dir === 'up' ? -1 : 1
  const scope = useTimeline(
    (animate) => animate('[data-subject]', { opacity: [0, 1], [axis]: [sign * d, 0] }, { ...toTransition(params), ...loopOptions(loop, 0.8) }),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope} className="overflow-hidden p-4">
      <Specimen data-subject />
    </div>
  )
}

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
  Demo: SlideIn,
  code: (p) => {
    const axis = p.direction === 'left' || p.direction === 'right' ? 'x' : 'y'
    const sign = p.direction === 'left' || p.direction === 'up' ? '-' : ''
    return `<motion.div
  initial={{ opacity: 0, ${axis}: ${sign}${p.distance} }}
  animate={{ opacity: 1, ${axis}: 0 }}
  transition={${transitionCode(p)}}
/>`
  },
})

const listItems = ['Tokens exportados', 'Prévia atualizada', 'Trecho salvo', 'Referência adicionada', 'Tema alterado']

function StaggerList({ params, playing, iteration, loop }: AnimationDemoProps) {
  const each = Number(params.stagger) / 1000
  const scope = useTimeline(
    (animate) =>
      animate('li', { opacity: [0, 1], y: [8, 0] }, { ...toTransition(params), delay: stagger(each, { startDelay: params.delay / 1000 }), ...loopOptions(loop, 1) }),
    { playing, iteration, loop, params },
  )
  return (
    <ul ref={scope} className="flex w-60 max-w-full flex-col gap-1.5">
      {listItems.map((t) => (
        <li key={t} className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-3 py-2 text-sm text-fg">
          <span className="size-1.5 rounded-full bg-primary-emphasis" />
          {t}
        </li>
      ))}
    </ul>
  )
}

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
  cycle: (p) => p.delay + p.duration + Number(p.stagger) * (listItems.length - 1),
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre itens', min: 0, max: 200, step: 5, unit: 'ms' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 },
  },
  Demo: StaggerList,
  code: (p) => `import { animate, stagger } from 'motion'

animate(
  'li',
  { opacity: [0, 1], y: [8, 0] },
  ${transitionCode({ ...p, delay: 0 }, `delay: stagger(${Number(p.stagger) / 1000}${p.delay ? `, { startDelay: ${p.delay / 1000} }` : ''})`)}
)`,
})

/* -------------------------------------------------------------------- Exit */

function FadeOut({ params, playing, iteration, loop }: AnimationDemoProps) {
  const scope = useTimeline(
    (animate) =>
      animate('[data-subject]', { opacity: [1, 0], y: [0, Number(params.distance)], scale: [1, 0.98] }, { ...toTransition(params), ...loopOptions(loop, 0.6) }),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope}>
      <Specimen data-subject />
    </div>
  )
}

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
  Demo: FadeOut,
  code: (p) => `<AnimatePresence>
  {open && (
    <motion.div
      key="panel"
      exit={{ opacity: 0, y: ${p.distance}, scale: 0.98 }}
      transition={${transitionCode(p)}}
    />
  )}
</AnimatePresence>`,
})

function Collapse({ params, playing, iteration, loop }: AnimationDemoProps) {
  const scope = useTimeline(
    (animate) =>
      animate(
        [
          ['[data-row="mid"]', { opacity: [1, 0], x: [0, -12] }, { duration: params.duration / 2000, delay: params.delay / 1000 }],
          ['[data-row="mid"]', { height: [52, 0], marginBottom: [6, 0] }, toTransition({ ...params, delay: 0 })],
        ],
        loopOptions(loop, 0.9),
      ),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope} className="flex w-60 max-w-full flex-col">
      {['top', 'mid', 'bottom'].map((r) => (
        <div
          key={r}
          data-row={r}
          className="mb-1.5 flex h-[52px] items-center gap-3 overflow-hidden rounded-lg border border-border bg-surface-elevated px-3 text-sm text-fg"
        >
          <span className="size-6 rounded-md bg-muted" />
          {r === 'mid' ? 'Item removido' : r === 'top' ? 'Primeiro item' : 'Último item'}
        </div>
      ))}
    </div>
  )
}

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
  Demo: Collapse,
  code: (p) => `<AnimatePresence initial={false}>
  {items.map((item) => (
    <motion.li
      key={item.id}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={${transitionCode(p)}}
    />
  ))}
</AnimatePresence>`,
})

function SwipeDismiss({ params, playing, iteration, loop }: AnimationDemoProps) {
  const scope = useTimeline(
    (animate) =>
      animate(
        [
          ['[data-subject]', { x: [0, -10] }, { duration: 0.18, delay: params.delay / 1000 }],
          ['[data-subject]', { x: [-10, 260], opacity: [1, 0], rotate: [0, 4] }, toTransition({ ...params, delay: 0 })],
        ],
        loopOptions(loop, 0.8),
      ),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope} className="overflow-hidden px-8 py-4">
      <Specimen data-subject />
    </div>
  )
}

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
  settings: ['duration', 'easing'],
  Demo: SwipeDismiss,
  code: (p) => `const [scope, animate] = useAnimate()

await animate(scope.current, { x: -10 }, { duration: 0.18 })
await animate(scope.current, { x: 260, opacity: 0, rotate: 4 }, ${transitionCode({ ...p, delay: 0 })})`,
})
