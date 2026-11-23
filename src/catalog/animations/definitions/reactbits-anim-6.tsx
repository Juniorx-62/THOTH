import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL, agencyScene, dashScene, portfolioScene, studioScene } from './pages'
import { FILL_SCENE, heroScene } from './scenes'
import { StaggeredMenu } from '../interactive/StaggeredMenu'
import { BubbleMenu } from '../interactive/BubbleMenu'
import { CardNav } from '../interactive/CardNav'
import { InfiniteScroll } from '../interactive/InfiniteScroll'
import { GridMotion } from '../interactive/GridMotion'

/*
 * Third batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/referencias-reactbits.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-22T23:00:00Z'

const staggeredMenuSource = lazySource(() => import('../interactive/StaggeredMenu.tsx?raw'))

export const staggeredMenu = defineAnimation({
  id: 'staggered-menu',
  name: 'Menu em camadas',
  description:
    'Um botão abre um painel de altura total: duas folhas coloridas entram varrendo, o painel vem atrás e os links sobem um a um. É um menu de verdade: Esc fecha e devolve o foco ao botão.',
  category: 'click',
  tags: ['menu', 'painel', 'camadas', 'links', 'staggered menu', 'abrir'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'spring', stagger: 0.08, side: 'right' },
  settings: [],
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre links', min: 0, max: 0.3, step: 0.01, unit: 's' },
    side: {
      type: 'segmented',
      label: 'Lado',
      options: [
        { value: 'right', label: 'Direita' },
        { value: 'left', label: 'Esquerda' },
      ],
    },
  },
  ...fromFile({ source: staggeredMenuSource, Component: StaggeredMenu,
    Frame: studioScene,
    stage: () => ({ className: FILL }),
    props: (p) => ({ stagger: Number(p.stagger), side: p.side === 'left' ? ('left' as const) : ('right' as const) }) }),
  reference: { label: 'React Bits: Staggered Menu', url: 'https://reactbits.dev/components/staggered-menu' },
})

const bubbleMenuSource = lazySource(() => import('../interactive/BubbleMenu.tsx?raw'))

export const bubbleMenu = defineAnimation({
  id: 'bubble-menu',
  name: 'Menu de bolhas',
  description:
    'Um botão redondo estoura um cacho de bolhas-link, cada uma pulando do botão com mola, uma depois da outra. Esc fecha e devolve o foco. Funciona como atalho de navegação no canto da tela.',
  category: 'click',
  tags: ['menu', 'bolhas', 'mola', 'botão', 'bubble menu', 'atalho'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'spring', stagger: 0.07 },
  settings: [],
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre bolhas', min: 0, max: 0.3, step: 0.01, unit: 's' },
  },
  ...fromFile({ source: bubbleMenuSource, Component: BubbleMenu,
    Frame: portfolioScene,
    stage: () => ({ className: FILL }),
    props: (p) => ({ stagger: Number(p.stagger) }) }),
  reference: { label: 'React Bits: Bubble Menu', url: 'https://reactbits.dev/components/bubble-menu' },
})

const cardNavSource = lazySource(() => import('../interactive/CardNav.tsx?raw'))

export const cardNav = defineAnimation({
  id: 'card-nav',
  name: 'Barra que vira cartões',
  description:
    'Uma barra de navegação que cresce e revela um cartão por grupo de links, cada um chegando um depois do outro. Fechada, os links saem da ordem do teclado. Boa para sites com muitas seções.',
  category: 'click',
  tags: ['navegação', 'barra', 'cartões', 'expandir', 'card nav', 'menu'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'press',
  defaults: { duration: 0, delay: 0, easing: 'spring', stagger: 0.08 },
  settings: [],
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre cartões', min: 0, max: 0.3, step: 0.01, unit: 's' },
  },
  ...fromFile({ source: cardNavSource, Component: CardNav,
    Frame: agencyScene,
    stage: () => ({ className: 'h-[268px]! w-[min(580px,100%)]! border-0! bg-transparent!' }),
    props: (p) => ({ stagger: Number(p.stagger) }) }),
  reference: { label: 'React Bits: Card Nav', url: 'https://reactbits.dev/components/card-nav' },
})

const infiniteScrollSource = lazySource(() => import('../interactive/InfiniteScroll.tsx?raw'))

export const infiniteScroll = defineAnimation({
  id: 'infinite-scroll',
  name: 'Lista que não acaba',
  description:
    'Uma lista vertical que desliza para sempre, com as pontas esmaecidas, e desacelera quando o mouse passa. A cópia fica escondida dos leitores de tela. Boa para agendas, avisos e depoimentos.',
  category: 'scroll',
  tags: ['lista', 'infinito', 'loop', 'vertical', 'infinite scroll', 'faixa'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 22000, delay: 0, easing: 'linear', direction: 'up', slowOnHover: true },
  settings: ['duration'],
  durationRange: { min: 6000, max: 60000, step: 1000 },
  controls: {
    direction: {
      type: 'segmented',
      label: 'Sentido',
      options: [
        { value: 'up', label: 'Para cima' },
        { value: 'down', label: 'Para baixo' },
      ],
    },
    slowOnHover: { type: 'boolean', label: 'Desacelerar com o mouse' },
  },
  ...fromFile({
    source: infiniteScrollSource,
    Component: InfiniteScroll,
    Frame: dashScene,
    stage: () => ({ className: 'w-full!' }),
    props: (p) => ({ duration: Number(p.duration) / 1000, direction: p.direction === 'down' ? ('down' as const) : ('up' as const), slowOnHover: Boolean(p.slowOnHover) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Infinite Scroll', url: 'https://reactbits.dev/components/infinite-scroll' },
})

const gridMotionSource = lazySource(() => import('../interactive/GridMotion.tsx?raw'))

export const gridMotion = defineAnimation({
  id: 'grid-motion',
  name: 'Parede em movimento',
  description:
    'Uma parede inclinada de fotos, com legenda, cujas fileiras deslizam para lados opostos conforme o mouse se move, cada uma com seu atraso, como uma onda; alguns blocos são só tipografia. Decoração para fundos de portfólio e de páginas de apresentação.',
  category: 'hover',
  tags: ['parede', 'grade', 'fileiras', 'inclinada', 'grid motion', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', travel: 110, follow: 0.08 },
  settings: [],
  controls: {
    travel: { type: 'number', label: 'Quanto desliza', min: 20, max: 240, step: 5, unit: 'px' },
    follow: { type: 'number', label: 'Rapidez de resposta', min: 0.02, max: 0.3, step: 0.01 },
  },
  ...fromFile({ source: gridMotionSource, Component: GridMotion,
    // In the scene the wall is the background of a portfolio page.
    Frame: heroScene({ eyebrow: 'Portfólio 2026', title: 'Trabalhos que se movem com você', text: 'Passe o mouse e a parede acompanha.', primary: 'Ver os projetos', secondary: 'Falar com a gente' }),
    stage: () => ({ className: FILL_SCENE }),
    props: (p) => ({ travel: Number(p.travel), follow: Number(p.follow) }) }),
  reference: { label: 'React Bits: Grid Motion', url: 'https://reactbits.dev/backgrounds/grid-motion' },
})

export const interfaceEffects3 = [staggeredMenu, bubbleMenu, cardNav, infiniteScroll, gridMotion]
