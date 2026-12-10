import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL_BARE, phoneScene, settingsScene } from './pages'
import { MaskReveal } from '../interactive/MaskReveal'
import { SpringSwitch } from '../interactive/SpringSwitch'
import { maskRevealPort } from '../vanilla/mask-reveal'
import { springSwitchPort } from '../vanilla/spring-switch'
import { DynamicIsland } from '../interactive/DynamicIsland'
import { dynamicIslandPort } from '../vanilla/dynamic-island'

/*
 * Pieces made after the audit of the React Bits batch, to replace repeated
 * ones with mechanics that are different from everything else in the lab:
 * a mask reveal, a sprung micro-interaction and a morphing pill. Original
 * work; each uses real photos where it shows a picture.
 */

const ADDED = '2026-11-23T18:00:00Z'

const maskRevealSource = lazySource(() => import('../interactive/MaskReveal.tsx?raw'))

export const maskReveal = defineAnimation({
  id: 'mask-reveal',
  name: 'Lente de revelação',
  term: 'Mask reveal',
  description:
    'A mesma paisagem em dois momentos: o entardecer e, dentro de uma janela redonda que segue o mouse com um atraso suave e cresce quando ele chega, a noite com estrelas, no mesmo enquadramento. A janela é um clip-path escrito direto no DOM, sem estado do React.',
  category: 'hover',
  tags: ['máscara', 'revelar', 'lente', 'clip-path', 'foto', 'mouse', 'dia e noite'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', radius: 65, follow: 0.14 },
  settings: [],
  controls: {
    radius: { type: 'number', label: 'Tamanho da lente', min: 40, max: 160, step: 5, unit: 'px' },
    follow: { type: 'number', label: 'Quanto ela acompanha', min: 0.04, max: 0.4, step: 0.01 },
  },
  ...fromFile({ source: maskRevealSource, Component: MaskReveal, props: (p) => ({ radius: Number(p.radius), follow: Number(p.follow) }), vanilla: maskRevealPort }),
})

const springSwitchSource = lazySource(() => import('../interactive/SpringSwitch.tsx?raw'))

export const springSwitch = defineAnimation({
  id: 'spring-switch',
  name: 'Interruptor com mola',
  term: 'Spring switch',
  description:
    'Ao apertar, a bolinha se achata sob o dedo; ao soltar, ela é lançada para o outro lado e assenta com um balanço. Só x e scaleX são animados. É um interruptor de verdade (role switch), que funciona com Espaço e Enter.',
  category: 'micro',
  tags: ['interruptor', 'switch', 'mola', 'microinteração', 'squash', 'toggle'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'spring', stiffness: 520, damping: 20 },
  settings: [],
  supportsSpring: true,
  controls: {
    stiffness: { type: 'number', label: 'Rigidez da mola', min: 120, max: 900, step: 10 },
    damping: { type: 'number', label: 'Amortecimento', min: 8, max: 40, step: 1 },
  },
  ...fromFile({ source: springSwitchSource, Component: SpringSwitch,
    Frame: settingsScene,
    stage: () => ({ className: FILL_BARE }),
    props: (p) => ({ stiffness: Number(p.stiffness), damping: Number(p.damping) }),
    vanilla: springSwitchPort }),
})

const dynamicIslandSource = lazySource(() => import('../interactive/DynamicIsland.tsx?raw'))

export const dynamicIsland = defineAnimation({
  id: 'dynamic-island',
  name: 'Ilha dinâmica',
  term: 'Dynamic island',
  description:
    'Uma pílula que muda de forma para mostrar o que acontece: em espera, um cronômetro ou a música tocando, com a capa. A mudança é uma transição de layout com mola e o conteúdo troca por opacidade. O estado atual é anunciado.',
  category: 'click',
  tags: ['ilha', 'pílula', 'layout', 'mola', 'estado', 'dynamic island'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'spring', stiffness: 420, damping: 30 },
  settings: [],
  supportsSpring: true,
  controls: {
    stiffness: { type: 'number', label: 'Rigidez da mola', min: 150, max: 800, step: 10 },
    damping: { type: 'number', label: 'Amortecimento', min: 12, max: 50, step: 1 },
  },
  ...fromFile({ source: dynamicIslandSource, Component: DynamicIsland,
    Frame: phoneScene,
    stage: () => ({ className: 'w-full! border-0! bg-transparent! p-0! gap-3!' }),
    props: (p) => ({ stiffness: Number(p.stiffness), damping: Number(p.damping) }),
    vanilla: dynamicIslandPort }),
})

export const afterAudit = [maskReveal, springSwitch, dynamicIsland]
