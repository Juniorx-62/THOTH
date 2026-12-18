import { defineAnimation } from '../../define'
import { lazySource } from './code-defaults'
import { fromFile } from '../source'
import { ThothMascot } from '../interactive/ThothMascot'

// Source text for the code panel, downloaded only when the effect's page opens.
const mascotSource = lazySource(() => import('../interactive/ThothMascot.tsx?raw'))

/*
 * The THOTH mark as a 3D character, made of CSS 3D (no WebGL). The pose of
 * every frame comes from one pure block inside the component file, which
 * node:test runs.
 */

export const thothMascot = defineAnimation({
  id: 'thoth-mascot',
  name: 'Mascote 3D',
  term: '3D mascot',
  description:
    'O símbolo do THOTH vira personagem: o losango, com olhos, gira para o lado do cursor, o crescente fica atrás dele e cristais pequenos giram em volta. Clique, Enter ou Espaço e ele pula e acelera a órbita. De tempos em tempos os cristais se reúnem no alto. Parado por um tempo, ele cochila. Com movimento reduzido, fica numa pose parada.',
  category: 'depth',
  tags: ['3d', 'mascote', 'personagem', 'símbolo', 'logo', 'olhar', 'cursor', 'órbita', 'losango', 'crescente', 'perspective', 'preserve-3d'],
  addedAt: '2026-11-28T10:00:00Z',
  engine: 'motion',
  trigger: 'timeline',
  // It plays by itself, follows the pointer and reacts to a click: the gallery card must hand it the mouse.
  gestures: ['hover', 'press'],
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', size: 240, follow: true, sleepAfter: 15, speed: 1 },
  settings: [],
  controls: {
    size: { type: 'number', label: 'Tamanho', min: 120, max: 340, step: 10, unit: 'px', description: 'Em telas estreitas ele encolhe para caber.' },
    follow: { type: 'boolean', label: 'Seguir o cursor', description: 'O rosto e os olhos viram para onde o cursor estiver na janela.' },
    sleepAfter: { type: 'number', label: 'Tempo até cochilar', min: 3, max: 60, unit: 's', description: 'Quantos segundos sem mexer o mouse até ele fechar os olhos.' },
    speed: { type: 'number', label: 'Velocidade da órbita', min: 0.2, max: 3, step: 0.1 },
  },
  // Sem porte HTML: personagem em CSS 3D com dezenas de camadas, pose calculada quadro a quadro, olhar, órbita,
  // reunião dos cristais e cochilo; um porte à mão seria outra peça. Fica só em React (decisão 0027, a exceção).
  ...fromFile({
    source: mascotSource,
    Component: ThothMascot,
    props: (p) => ({
      size: Number(p.size),
      follow: Boolean(p.follow),
      sleepAfter: Number(p.sleepAfter),
      speed: Number(p.speed),
    }),
    paused: 'paused',
  }),
  reference: { label: 'MDN: transform-style', url: 'https://developer.mozilla.org/pt-BR/docs/Web/CSS/Reference/Properties/transform-style' },
})
