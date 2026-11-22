import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { SplashCursor } from '../interactive/SplashCursor'
import { FlyingPosters } from '../interactive/FlyingPosters'
import { SwipeStack } from '../interactive/SwipeStack'
import { TiltedCard } from '../interactive/TiltedCard'
import { ProfileCard } from '../interactive/ProfileCard'
import { BounceCards } from '../interactive/BounceCards'
import { InfiniteMenu } from '../interactive/InfiniteMenu'

/*
 * Last batch of effects inspired by the free React Bits catalogue
 * (see docs/referencias-reactbits.md). Rebuilt from scratch; none of its
 * code was read or used.
 */

const ADDED = '2026-11-23T14:00:00Z'

const splashCursorSource = lazySource(() => import('../interactive/SplashCursor.tsx?raw'))

export const splashCursor = defineAnimation({
  id: 'splash-cursor',
  name: 'Fluido que segue o cursor',
  description:
    'Um líquido colorido se agita atrás do mouse, gira em redemoinhos e vai sumindo. É uma simulação de fluido de verdade (velocidade, pressão e tinta) numa grade pequena, nas cores de gráfico do tema. Some no toque e com movimento reduzido.',
  category: 'hover',
  tags: ['fluido', 'líquido', 'redemoinho', 'tinta', 'splash cursor', 'simulação'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', force: 1, fade: 0.985 },
  settings: [],
  controls: {
    force: { type: 'number', label: 'Força do mouse', min: 0.3, max: 3, step: 0.1 },
    fade: { type: 'number', label: 'Duração da cor', min: 0.9, max: 0.995, step: 0.005 },
  },
  ...fromFile({ source: splashCursorSource, Component: SplashCursor, props: (p) => ({ force: Number(p.force), fade: Number(p.fade) }) }),
  reference: { label: 'React Bits: Splash Cursor', url: 'https://reactbits.dev/animations/splash-cursor' },
})

const flyingPostersSource = lazySource(() => import('../interactive/FlyingPosters.tsx?raw'))

export const flyingPosters = defineAnimation({
  id: 'flying-posters',
  name: 'Cartazes voando',
  description:
    'Cartazes voam na sua direção por um túnel, sumindo ao longe e ao passar, e o mouse gira a vista. CSS 3D com a profundidade atualizada a cada quadro. Decoração para páginas de eventos e festivais.',
  category: 'depth',
  tags: ['cartazes', 'túnel', 'voar', 'profundidade', 'flying posters', '3d'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', speed: 1, count: 8 },
  settings: [],
  controls: {
    speed: { type: 'number', label: 'Velocidade', min: 0.2, max: 3, step: 0.1 },
    count: { type: 'number', label: 'Cartazes', min: 3, max: 10, step: 1 },
  },
  ...fromFile({ source: flyingPostersSource, Component: FlyingPosters, props: (p) => ({ speed: Number(p.speed), count: Number(p.count) }), paused: 'paused' }),
  reference: { label: 'React Bits: Flying Posters', url: 'https://reactbits.dev/components/flying-posters' },
})

const swipeStackSource = lazySource(() => import('../interactive/SwipeStack.tsx?raw'))

export const swipeStack = defineAnimation({
  id: 'swipe-stack',
  name: 'Pilha de arrastar',
  description:
    'Arraste a foto de cima para o lado: ela gira ao se mover e, passando do limite, voa e vai para o fim da pilha. Se soltar cedo, volta com mola. Há também um botão para quem não arrasta.',
  category: 'click',
  tags: ['pilha', 'arrastar', 'cartões', 'swipe', 'stack', 'gesto'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  defaults: { duration: 0, delay: 0, easing: 'spring', threshold: 90, tilt: 4 },
  settings: [],
  controls: {
    threshold: { type: 'number', label: 'Distância para soltar', min: 40, max: 160, step: 5, unit: 'px' },
    tilt: { type: 'number', label: 'Inclinação da pilha', min: 0, max: 12, step: 1, unit: '°' },
  },
  ...fromFile({ source: swipeStackSource, Component: SwipeStack, props: (p) => ({ threshold: Number(p.threshold), tilt: Number(p.tilt) }) }),
  reference: { label: 'React Bits: Stack', url: 'https://reactbits.dev/components/stack' },
})

const tiltedCardSource = lazySource(() => import('../interactive/TiltedCard.tsx?raw'))

export const tiltedCard = defineAnimation({
  id: 'tilted-card',
  name: 'Cartão inclinado com legenda',
  description:
    'O cartão com uma foto se inclina na direção do mouse e cresce um pouco, enquanto uma etiqueta com a legenda segue o cursor por cima dele, como num museu. A legenda também fica escrita no cartão.',
  category: 'hover',
  tags: ['cartão', 'inclinar', 'legenda', 'mola', 'tilted card', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', tilt: 12, zoom: 1.06, caption: 'Gramado, Rio Grande do Sul' },
  settings: [],
  controls: {
    tilt: { type: 'number', label: 'Inclinação', min: 0, max: 25, step: 1, unit: '°' },
    zoom: { type: 'number', label: 'Crescimento', min: 1, max: 1.2, step: 0.01 },
    caption: { type: 'text', label: 'Legenda' },
  },
  ...fromFile({ source: tiltedCardSource, Component: TiltedCard, props: (p) => ({ tilt: Number(p.tilt), zoom: Number(p.zoom), caption: String(p.caption) }) }),
  reference: { label: 'React Bits: Tilted Card', url: 'https://reactbits.dev/components/tilted-card' },
})

const profileCardSource = lazySource(() => import('../interactive/ProfileCard.tsx?raw'))

export const profileCard = defineAnimation({
  id: 'profile-card',
  name: 'Cartão de perfil com brilho',
  description:
    'Um cartão de perfil que se inclina para o mouse enquanto uma luz suave desliza por ele. Tem conteúdo de verdade: nome, função, números e um botão Seguir que alterna o estado.',
  category: 'hover',
  tags: ['perfil', 'cartão', 'brilho', 'inclinar', 'profile card', 'seguir'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', name: 'Marina Duarte', role: 'Designer de produto', tilt: 10 },
  settings: [],
  controls: {
    name: { type: 'text', label: 'Nome' },
    role: { type: 'text', label: 'Função' },
    tilt: { type: 'number', label: 'Inclinação', min: 0, max: 20, step: 1, unit: '°' },
  },
  ...fromFile({ source: profileCardSource, Component: ProfileCard, props: (p) => ({ name: String(p.name), role: String(p.role), tilt: Number(p.tilt) }) }),
  reference: { label: 'React Bits: Profile Card', url: 'https://reactbits.dev/components/profile-card' },
})

const bounceCardsSource = lazySource(() => import('../interactive/BounceCards.tsx?raw'))

export const bounceCards = defineAnimation({
  id: 'bounce-cards',
  name: 'Cartas que quicam',
  description:
    'Uma mão de cartas cai na mesa: cada uma desce de cima com um quique de mola, uma depois da outra, e pousa inclinada num ângulo próprio. No hover, a carta se endireita e sobe acima das outras.',
  category: 'entrance',
  tags: ['cartas', 'quicar', 'mola', 'entrada', 'bounce cards', 'leque'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  gestures: ['hover'],
  defaults: { duration: 600, delay: 0, easing: 'spring', stagger: 0.12, spread: 74 },
  settings: ['delay'],
  controls: {
    stagger: { type: 'number', label: 'Intervalo entre cartas', min: 0, max: 0.4, step: 0.01, unit: 's' },
    spread: { type: 'number', label: 'Distância entre cartas', min: 30, max: 110, step: 2, unit: 'px' },
  },
  ...fromFile({ source: bounceCardsSource, Component: BounceCards, props: (p) => ({ stagger: Number(p.stagger), spread: Number(p.spread) }) }),
  reference: { label: 'React Bits: Bounce Cards', url: 'https://reactbits.dev/components/bounce-cards' },
})

const infiniteMenuSource = lazySource(() => import('../interactive/InfiniteMenu.tsx?raw'))

export const infiniteMenu = defineAnimation({
  id: 'infinite-menu',
  name: 'Menu esférico',
  description:
    'Os links do menu ficam numa esfera que você gira arrastando; os do lado de trás esmaecem. São links de verdade, que dá para clicar e alcançar com Tab, e o escolhido é anunciado ao lado.',
  category: 'depth',
  tags: ['menu', 'esfera', 'arrastar', 'links', 'infinite menu', '3d'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  defaults: { duration: 0, delay: 0, easing: 'linear', radius: 130, autoRotate: true },
  settings: [],
  controls: {
    radius: { type: 'number', label: 'Raio da esfera', min: 90, max: 170, step: 5, unit: 'px' },
    autoRotate: { type: 'boolean', label: 'Girar sozinho' },
  },
  ...fromFile({ source: infiniteMenuSource, Component: InfiniteMenu, props: (p) => ({ radius: Number(p.radius), autoRotate: Boolean(p.autoRotate) }) }),
  reference: { label: 'React Bits: Infinite Menu', url: 'https://reactbits.dev/components/infinite-menu' },
})

export const finalEffects = [splashCursor, flyingPosters, swipeStack, tiltedCard, profileCard, bounceCards, infiniteMenu]
