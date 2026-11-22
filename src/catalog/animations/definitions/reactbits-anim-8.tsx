import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FILL_SCENE, photoScene } from './scenes'
import { SplashCursor } from '../interactive/SplashCursor'
import { FlyingPosters } from '../interactive/FlyingPosters'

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
  ...fromFile({
    source: splashCursorSource,
    Component: SplashCursor,
    props: (p) => ({ force: Number(p.force), fade: Number(p.fade) }),
    Frame: photoScene('/fotos/premium/cidade-neon.webp', { eyebrow: 'Em tempo real', title: 'Cada gesto deixa uma cor', text: 'Um fluido de verdade reage ao mouse.', primary: 'Experimentar', secondary: 'Ver código' }),
    stage: () => ({ className: FILL_SCENE }),
  }),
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

export const finalEffects = [splashCursor, flyingPosters]
