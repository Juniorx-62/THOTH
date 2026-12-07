import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FlyingPosters } from '../interactive/FlyingPosters'
import { flyingPostersPort } from '../vanilla/flying-posters'

/*
 * Last batch of effects inspired by the free React Bits catalogue
 * (see docs/ORIGEM-DAS-PECAS.md). Rebuilt from scratch; none of its
 * code was read or used.
 */

const ADDED = '2026-11-23T14:00:00Z'

const flyingPostersSource = lazySource(() => import('../interactive/FlyingPosters.tsx?raw'))

export const flyingPosters = defineAnimation({
  id: 'flying-posters',
  name: 'Cartazes voadores',
  term: 'Flying posters',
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
  ...fromFile({ source: flyingPostersSource, Component: FlyingPosters, vanilla: flyingPostersPort, props: (p) => ({ speed: Number(p.speed), count: Number(p.count) }), paused: 'paused' }),
  reference: { label: 'React Bits: Flying Posters', url: 'https://reactbits.dev/components/flying-posters' },
})

export const finalEffects = [flyingPosters]
