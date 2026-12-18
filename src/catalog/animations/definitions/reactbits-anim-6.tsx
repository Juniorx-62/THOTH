import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL, agencyScene, dashScene, studioScene } from './pages'
import { StaggeredMenu } from '../interactive/StaggeredMenu'
import { CardNav } from '../interactive/CardNav'
import { cardNavPort } from '../vanilla/card-nav'
import { InfiniteScroll } from '../interactive/InfiniteScroll'
import { staggeredMenuPort } from '../vanilla/staggered-menu'
import { infiniteScrollPort } from '../vanilla/infinite-scroll'

/*
 * Third batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/ORIGEM-DAS-PECAS.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-22T23:00:00Z'

const staggeredMenuSource = lazySource(() => import('../interactive/StaggeredMenu.tsx?raw'))

export const staggeredMenu = defineAnimation({
  id: 'staggered-menu',
  name: 'Menu em camadas',
  term: 'Staggered menu',
  description:
    'Um botão abre um painel de altura total: duas folhas coloridas entram varrendo, o painel vem atrás e os links sobem um a um. É um menu de verdade: Esc fecha e devolve o foco ao botão.',
  category: 'menus',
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
  ...fromFile({ source: staggeredMenuSource, Component: StaggeredMenu, vanilla: staggeredMenuPort,
    Frame: studioScene,
    stage: () => ({ className: FILL }),
    props: (p) => ({ stagger: Number(p.stagger), side: p.side === 'left' ? ('left' as const) : ('right' as const) }) }),
  reference: { label: 'React Bits: Staggered Menu', url: 'https://reactbits.dev/components/staggered-menu' },
})

const cardNavSource = lazySource(() => import('../interactive/CardNav.tsx?raw'))

export const cardNav = defineAnimation({
  id: 'card-nav',
  name: 'Navegação em cartões',
  term: 'Card nav',
  description:
    'Uma barra de navegação que cresce e revela um cartão por grupo de links, cada um chegando um depois do outro. Fechada, os links saem da ordem do teclado. Boa para sites com muitas seções.',
  category: 'menus',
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
    props: (p) => ({ stagger: Number(p.stagger) }),
    vanilla: cardNavPort }),
  reference: { label: 'React Bits: Card Nav', url: 'https://reactbits.dev/components/card-nav' },
})

const infiniteScrollSource = lazySource(() => import('../interactive/InfiniteScroll.tsx?raw'))

export const infiniteScroll = defineAnimation({
  id: 'infinite-scroll',
  name: 'Rolagem infinita',
  term: 'Infinite scroll',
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
    vanilla: infiniteScrollPort,
    Frame: dashScene,
    stage: () => ({ className: 'w-full!' }),
    props: (p) => ({ duration: Number(p.duration) / 1000, direction: p.direction === 'down' ? ('down' as const) : ('up' as const), slowOnHover: Boolean(p.slowOnHover) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Infinite Scroll (cópia arquivada; a página saiu do site)', url: 'https://web.archive.org/web/20251022185518/https://reactbits.dev/components/infinite-scroll' },
})

export const interfaceEffects3 = [staggeredMenu, cardNav, infiniteScroll]
