import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { FILL_SCENE, HeroScene } from './scenes'
import { lazySource } from './code-defaults'
import { Particles } from '../interactive/Particles'
import { Ballpit } from '../interactive/Ballpit'

/*
 * Canvas 2D backgrounds inspired by the free React Bits catalogue
 * (see docs/referencias-reactbits.md). Rebuilt from scratch; none of its
 * code was read or used.
 */

const ADDED = '2026-11-22T18:00:00Z'

const particlesSource = lazySource(() => import('../interactive/Particles.tsx?raw'))

export const particles = defineAnimation({
  id: 'particles',
  name: 'Constelação de partículas',
  description:
    'Pontos que vagam em todas as direções e ligam por uma linha fina os que ficam perto, como uma constelação. O mouse empurra ou puxa os pontos. Clássico das páginas de tecnologia.',
  category: 'ambient',
  tags: ['partículas', 'constelação', 'linhas', 'canvas', 'particles', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 70, link: 90, interaction: 'repel' },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Partículas', min: 20, max: 200, step: 5 },
    link: { type: 'number', label: 'Alcance da linha', min: 30, max: 160, step: 5, unit: 'px' },
    interaction: {
      type: 'segmented',
      label: 'Mouse',
      options: [
        { value: 'repel', label: 'Afasta' },
        { value: 'attract', label: 'Atrai' },
        { value: 'none', label: 'Ignora' },
      ],
    },
  },
  ...fromFile({
    source: particlesSource,
    Component: Particles,
    props: (p) => ({ count: Number(p.count), link: Number(p.link), interaction: p.interaction === 'attract' ? ('attract' as const) : p.interaction === 'none' ? ('none' as const) : ('repel' as const) }),
    stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Particles', url: 'https://reactbits.dev/backgrounds/particles' },
})

const ballpitSource = lazySource(() => import('../interactive/Ballpit.tsx?raw'))

export const ballpit = defineAnimation({
  id: 'ballpit',
  name: 'Esferas de vidro',
  description:
    'Esferas de vidro translúcido, nas cores do tema, caem, quicam e se acomodam numa pilha baixa; o mouse as afasta como uma mão passando sobre a água. Dá profundidade a um fundo sem esconder o conteúdo. A física é um solucionador de círculos escrito no próprio arquivo, sem biblioteca.',
  category: 'ambient',
  tags: ['esferas', 'vidro', 'física', 'gravidade', 'colisão', 'canvas', 'ballpit'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 26, gravity: 0.35, bounce: 0.55 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Esferas', min: 8, max: 100, step: 5 },
    gravity: { type: 'number', label: 'Gravidade', min: 0, max: 1, step: 0.05 },
    bounce: { type: 'number', label: 'Quique', min: 0, max: 0.95, step: 0.05 },
  },
  ...fromFile({ source: ballpitSource, Component: Ballpit, props: (p) => ({ count: Number(p.count), gravity: Number(p.gravity), bounce: Number(p.bounce) }), stage: () => ({ className: FILL_SCENE }),
    Frame: HeroScene,
    paused: 'paused', }),
  reference: { label: 'React Bits: Ballpit', url: 'https://reactbits.dev/backgrounds/ballpit' },
})

export const canvasBackgrounds = [particles, ballpit]
