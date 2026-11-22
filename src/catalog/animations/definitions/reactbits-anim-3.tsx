import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { Squares } from '../interactive/Squares'
import { LetterGlitch } from '../interactive/LetterGlitch'
import { Particles } from '../interactive/Particles'
import { Ballpit } from '../interactive/Ballpit'

/*
 * Canvas 2D backgrounds inspired by the free React Bits catalogue
 * (see docs/referencias-reactbits.md). Rebuilt from scratch; none of its
 * code was read or used.
 */

const ADDED = '2026-11-22T18:00:00Z'

const squaresSource = lazySource(() => import('../interactive/Squares.tsx?raw'))

export const squares = defineAnimation({
  id: 'squares',
  name: 'Quadrados à deriva',
  description:
    'Uma grade de quadrados vazados que desliza pela área, com o quadrado sob o mouse preenchido na cor de destaque. Fundo discreto para páginas técnicas; para quando sai da tela.',
  category: 'ambient',
  tags: ['quadrados', 'grade', 'deriva', 'canvas', 'squares', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', size: 40, speed: 0.5, direction: 'diagonal' },
  settings: [],
  controls: {
    size: { type: 'number', label: 'Lado do quadrado', min: 20, max: 80, step: 2, unit: 'px' },
    speed: { type: 'number', label: 'Velocidade', min: 0, max: 3, step: 0.1 },
    direction: {
      type: 'segmented',
      label: 'Direção',
      options: [
        { value: 'diagonal', label: 'Diagonal' },
        { value: 'right', label: 'Horizontal' },
        { value: 'down', label: 'Vertical' },
      ],
    },
  },
  ...fromFile({
    source: squaresSource,
    Component: Squares,
    props: (p) => ({ size: Number(p.size), speed: Number(p.speed), direction: p.direction === 'right' ? ('right' as const) : p.direction === 'down' ? ('down' as const) : ('diagonal' as const) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Squares', url: 'https://reactbits.dev/backgrounds/squares' },
})

const letterGlitchSource = lazySource(() => import('../interactive/LetterGlitch.tsx?raw'))

export const letterGlitch = defineAnimation({
  id: 'letter-glitch',
  name: 'Letras com falha',
  description:
    'Uma parede de letras onde caracteres aleatórios trocam e mudam de cor, como um terminal quebrado. O centro fica mais calmo para caber um título por cima.',
  category: 'ambient',
  tags: ['letras', 'falha', 'glitch', 'terminal', 'canvas', 'fundo'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', size: 16, churn: 0.04 },
  settings: [],
  controls: {
    size: { type: 'number', label: 'Tamanho da letra', min: 10, max: 32, step: 1, unit: 'px' },
    churn: { type: 'number', label: 'Quantas trocam por vez', min: 0.01, max: 0.3, step: 0.01 },
  },
  ...fromFile({ source: letterGlitchSource, Component: LetterGlitch, props: (p) => ({ size: Number(p.size), churn: Number(p.churn) }), paused: 'paused' }),
  reference: { label: 'React Bits: Letter Glitch', url: 'https://reactbits.dev/backgrounds/letter-glitch' },
})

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
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Particles', url: 'https://reactbits.dev/backgrounds/particles' },
})

const ballpitSource = lazySource(() => import('../interactive/Ballpit.tsx?raw'))

export const ballpit = defineAnimation({
  id: 'ballpit',
  name: 'Piscina de bolas',
  description:
    'Bolas coloridas caem, quicam nas paredes e umas nas outras e se empilham, e o mouse as empurra como uma mão na água. A física é um solucionador de círculos escrito no próprio arquivo, sem biblioteca.',
  category: 'ambient',
  tags: ['bolas', 'física', 'gravidade', 'colisão', 'canvas', 'ballpit'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 40, gravity: 0.35, bounce: 0.6 },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Bolas', min: 10, max: 100, step: 5 },
    gravity: { type: 'number', label: 'Gravidade', min: 0, max: 1, step: 0.05 },
    bounce: { type: 'number', label: 'Quique', min: 0, max: 0.95, step: 0.05 },
  },
  ...fromFile({ source: ballpitSource, Component: Ballpit, props: (p) => ({ count: Number(p.count), gravity: Number(p.gravity), bounce: Number(p.bounce) }), paused: 'paused' }),
  reference: { label: 'React Bits: Ballpit', url: 'https://reactbits.dev/backgrounds/ballpit' },
})

export const canvasBackgrounds = [squares, letterGlitch, particles, ballpit]
