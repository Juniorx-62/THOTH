import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { backdropScene } from './scenes'
import { DecayCard } from '../interactive/DecayCard'
import { FluidGlass } from '../interactive/FluidGlass'
import { DomeGallery } from '../interactive/DomeGallery'

/*
 * Fourth batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/referencias-reactbits.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-23T10:00:00Z'

const decayCardSource = lazySource(() => import('../interactive/DecayCard.tsx?raw'))

export const decayCard = defineAnimation({
  id: 'decay-card',
  name: 'Cartão que se desfaz',
  description:
    'A imagem do cartão se desmancha na direção do mouse, deslocada por um mapa de ruído em SVG, e volta ao normal quando ele sai. Só a imagem é filtrada: o texto continua nítido.',
  category: 'hover',
  tags: ['cartão', 'distorção', 'ruído', 'svg', 'decay card', 'imagem'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', strength: 40 },
  settings: [],
  controls: {
    strength: { type: 'number', label: 'Quanto se desfaz', min: 10, max: 120, step: 5, unit: 'px' },
  },
  ...fromFile({ source: decayCardSource, Component: DecayCard, props: (p) => ({ strength: Number(p.strength) }) }),
  reference: { label: 'React Bits: Decay Card', url: 'https://reactbits.dev/components/decay-card' },
})

const fluidGlassSource = lazySource(() => import('../interactive/FluidGlass.tsx?raw'))

export const fluidGlass = defineAnimation({
  id: 'fluid-glass',
  name: 'Lente de vidro líquido',
  description:
    'Uma lente de vidro desliza atrás do mouse sobre um texto, dobrando as letras que passam por baixo e deixando um brilho fino na borda. A refração aparece em navegadores Chromium; nos outros, a lente só desfoca e realça. O texto não muda.',
  category: 'hover',
  tags: ['lente', 'vidro', 'refração', 'líquido', 'fluid glass', 'mouse'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'standard', size: 120, refraction: 24 },
  settings: [],
  controls: {
    size: { type: 'number', label: 'Tamanho da lente', min: 70, max: 220, step: 5, unit: 'px' },
    refraction: { type: 'number', label: 'Quanto dobra', min: 0, max: 80, step: 2, unit: 'px' },
  },
  ...fromFile({ source: fluidGlassSource, Component: FluidGlass,
    Frame: backdropScene('/fotos/premium/lago-dolomitas.webp'), props: (p) => ({ size: Number(p.size), refraction: Number(p.refraction) }) }),
  reference: { label: 'React Bits: Fluid Glass', url: 'https://reactbits.dev/components/fluid-glass' },
})

const domeGallerySource = lazySource(() => import('../interactive/DomeGallery.tsx?raw'))

export const domeGallery = defineAnimation({
  id: 'dome-gallery',
  name: 'Globo de fotos',
  description:
    'Blocos espalhados por uma esfera que você arrasta para girar, e que continua girando um pouco depois de soltar e, se quiser, sozinha. Feito com CSS 3D, sem biblioteca. Os que ficam de costas somem.',
  category: 'depth',
  tags: ['globo', 'esfera', 'galeria', '3d', 'arrastar', 'dome gallery'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 36, radius: 190, autoRotate: true },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Blocos', min: 12, max: 80, step: 2 },
    radius: { type: 'number', label: 'Raio do globo', min: 110, max: 240, step: 5, unit: 'px' },
    autoRotate: { type: 'boolean', label: 'Girar sozinho' },
  },
  ...fromFile({ source: domeGallerySource, Component: DomeGallery, props: (p) => ({ count: Number(p.count), radius: Number(p.radius), autoRotate: Boolean(p.autoRotate) }) }),
  reference: { label: 'React Bits: Dome Gallery', url: 'https://reactbits.dev/components/dome-gallery' },
})

export const interfaceEffects4 = [decayCard, fluidGlass, domeGallery]
