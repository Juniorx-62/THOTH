import { defineAnimation } from '../../define'
import { fromFile } from '../source'
import { lazySource } from './code-defaults'
import { DomeGallery } from '../interactive/DomeGallery'
import { domeGalleryPort } from '../vanilla/dome-gallery'

/*
 * Fourth batch of interface effects inspired by the free React Bits
 * "Components" section (see docs/ORIGEM-DAS-PECAS.md). Rebuilt from
 * scratch; none of its code was read or used.
 */

const ADDED = '2026-11-23T10:00:00Z'

const domeGallerySource = lazySource(() => import('../interactive/DomeGallery.tsx?raw'))

export const domeGallery = defineAnimation({
  id: 'dome-gallery',
  name: 'Galeria em cúpula',
  term: 'Dome gallery',
  description:
    'Blocos espalhados por uma esfera que você arrasta para girar, e que continua girando um pouco depois de soltar e, se quiser, sozinha. Feito com CSS 3D, sem biblioteca. Os que ficam de costas somem.',
  category: 'depth',
  tags: ['globo', 'esfera', 'galeria', '3d', 'arrastar', 'dome gallery'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'drag',
  defaults: { duration: 0, delay: 0, easing: 'linear', count: 48, radius: 210, autoRotate: true },
  settings: [],
  controls: {
    count: { type: 'number', label: 'Blocos', min: 12, max: 80, step: 2 },
    radius: { type: 'number', label: 'Raio do globo', min: 110, max: 260, step: 5, unit: 'px' },
    autoRotate: { type: 'boolean', label: 'Girar sozinho' },
  },
  ...fromFile({
    source: domeGallerySource,
    Component: DomeGallery,
    props: (p) => ({ count: Number(p.count), radius: Number(p.radius), autoRotate: Boolean(p.autoRotate) }),
    vanilla: domeGalleryPort,
  }),
  reference: { label: 'React Bits: Dome Gallery', url: 'https://reactbits.dev/components/dome-gallery' },
})

export const interfaceEffects4 = [domeGallery]
