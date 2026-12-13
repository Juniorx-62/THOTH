import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { cssEasing } from '../runtime'
import { lazySource } from './code-defaults'
import { CubeGrid } from '../interactive/CubeGrid'
import { OrbitImages } from '../interactive/OrbitImages'
import { PixelTransition } from '../interactive/PixelTransition'
import { cubeGridPort } from '../vanilla/cube-grid'
import { orbitImagesPort } from '../vanilla/orbit-images'
import { pixelTransitionPort } from '../vanilla/pixel-transition'

/*
 * Effects inspired by the free React Bits catalogue, "Animations" section
 * (see docs/ORIGEM-DAS-PECAS.md). As with the text batch, none of its
 * code was read or used: each effect was rebuilt from what its demo does.
 */

const ADDED = '2026-11-22T10:00:00Z'

/* ------------------------------------------------------------ Glare hover */

export const glareHover = defineAnimation({
  id: 'glare-hover',
  name: 'Reflexo',
  term: 'Glare hover',
  description:
    'Um reflexo de luz atravessa o cartão de produto na diagonal quando o mouse entra (ou quando ele recebe o foco do teclado). Foto, preço e botão ficam intactos; só um transform se move.',
  category: 'hover',
  tags: ['reflexo', 'brilho', 'cartão', 'glare', 'css', 'foco'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'hover',
  defaults: { duration: 700, delay: 0, easing: 'standard', angle: 120, strength: 0.35 },
  controls: {
    angle: { type: 'number', label: 'Ângulo do reflexo', min: 60, max: 160, step: 5, unit: '°' },
    strength: { type: 'number', label: 'Intensidade', min: 0.1, max: 0.8, step: 0.05 },
  },
  ...fromCss({
    html: () => `<a class="glare-card" href="#">
  <span class="glare-card__media">
    <span class="glare-card__badge">Mais vendido</span>
  </span>
  <span class="glare-card__body">
    <span class="glare-card__eyebrow">Áudio · edição 2027</span>
    <span class="glare-card__title">Fone Aurora Pro</span>
    <span class="glare-card__text">Cancelamento de ruído e 40 horas de bateria.</span>
    <span class="glare-card__row">
      <span class="glare-card__price">R$ 1.299</span>
      <span class="glare-card__cta">Comprar</span>
    </span>
  </span>
</a>`,
    css: (p) => `/* Reflexo ao passar o mouse: uma faixa de luz inclinada cruza o cartão (só transform). */
.glare-card {
  position: relative;
  display: flex;
  flex-direction: column;
  width: min(300px, 100%);
  margin-inline: auto;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--color-border-strong, #363531);
  border-radius: 20px;
  background: var(--color-surface-elevated, #2a2a2a);
  color: var(--color-fg, #F6F6F0);
  text-decoration: none;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.28);
}
.glare-card__media { position: relative; display: block; aspect-ratio: 16 / 10; background: var(--color-muted, #222) url("/fotos/premium/fone-escuro.webp") center / cover no-repeat; }
.glare-card__badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.55);
  color: #fff;
  font-size: 0.6875rem;
  font-weight: 600;
  box-shadow: 0 0 0 1px rgb(255 255 255 / 0.2);
}
.glare-card__body { display: flex; flex-direction: column; gap: 4px; padding: 16px 18px 18px; }
.glare-card__eyebrow { font-size: 0.6875rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--color-fg-subtle, #86847C); }
.glare-card__title { font-size: 1.125rem; font-weight: 600; letter-spacing: -0.01em; }
.glare-card__text { font-size: 0.8125rem; line-height: 1.45; color: var(--color-fg-muted, #A19F97); }
.glare-card__row { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; }
.glare-card__price { font-size: 1.0625rem; font-weight: 600; font-variant-numeric: tabular-nums; }
.glare-card__cta {
  padding: 7px 14px;
  border-radius: 999px;
  background: var(--color-primary, #4D6BFF);
  color: var(--color-primary-fg, #fff);
  font-size: 0.8125rem;
  font-weight: 600;
}
.glare-card::after {
  content: "";
  position: absolute;
  top: -10%;
  bottom: -10%;
  left: -70%;
  width: 55%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, rgb(255 255 255 / ${p.strength}), transparent);
  transform: translateX(0) skewX(${90 - Number(p.angle)}deg);
  will-change: transform;
}
.glare-card:hover::after,
.glare-card:focus-visible::after {
  transform: translateX(520%) skewX(${90 - Number(p.angle)}deg);
  transition: transform ${p.duration}ms ${cssEasing(p.easing)} ${p.delay}ms;
}
@media (prefers-reduced-motion: reduce) {
  .glare-card:hover::after, .glare-card:focus-visible::after { transition: none; transform: translateX(0) skewX(${90 - Number(p.angle)}deg); }
}`,
  }),
  reference: { label: 'React Bits: Glare Hover', url: 'https://reactbits.dev/animations/glare-hover' },
})

/* -------------------------------------------------------- Pixel transition */

const pixelTransitionSource = lazySource(() => import('../interactive/PixelTransition.tsx?raw'))

export const pixelTransition = defineAnimation({
  id: 'pixel-transition',
  name: 'Transição em pixels',
  term: 'Pixel transition',
  description:
    'Ao passar o mouse (ou focar pelo teclado, ou tocar), uma grade de pixels cobre o cartão em ordem espalhada, troca o conteúdo por baixo e some. Bom para revelar um preço, um nome ou uma segunda foto.',
  category: 'hover',
  tags: ['pixels', 'grade', 'revelar', 'trocar', 'cartão', 'pixel transition'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 600, delay: 0, easing: 'linear', grid: 8 },
  settings: ['duration'],
  controls: { grid: { type: 'number', label: 'Pixels por lado', min: 4, max: 16 } },
  ...fromFile({
    source: pixelTransitionSource,
    Component: PixelTransition,
    vanilla: pixelTransitionPort,
    props: (p) => ({ grid: Number(p.grid), duration: p.duration / 1000 }),
  }),
  reference: { label: 'React Bits: Pixel Transition', url: 'https://reactbits.dev/animations/pixel-transition' },
})

/* --------------------------------------------------------------- Cube grid */

const cubeGridSource = lazySource(() => import('../interactive/CubeGrid.tsx?raw'))

export const cubeGrid = defineAnimation({
  id: 'cube-grid',
  name: 'Grade de cubos',
  term: 'Cube grid',
  description:
    'Uma grade de cubos em 3D que viram as faces na direção do mouse, mesmo com ele fora da grade: os mais próximos giram mais e acendem na cor de destaque, os distantes inclinam para o mesmo lado, só que menos. Feito só com CSS 3D. Decoração para áreas de destaque; parado no toque e com movimento reduzido.',
  category: 'depth',
  tags: ['3d', 'cubos', 'grade', 'cursor', 'css 3d', 'cubes'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'linear', grid: 7, tilt: 55, reach: 2.5 },
  settings: [],
  controls: {
    grid: { type: 'number', label: 'Cubos por lado', min: 3, max: 10 },
    tilt: { type: 'number', label: 'Giro máximo', min: 10, max: 90, unit: '°' },
    reach: { type: 'number', label: 'Alcance', min: 1, max: 6, step: 0.5, description: 'Em cubos, a partir do mouse. Além disso os cubos ainda inclinam, só que menos.' },
  },
  ...fromFile({
    source: cubeGridSource,
    Component: CubeGrid,
    props: (p) => ({ grid: Number(p.grid), tilt: Number(p.tilt), reach: Number(p.reach) }),
    vanilla: cubeGridPort,
  }),
  reference: { label: 'React Bits: Cubes', url: 'https://reactbits.dev/animations/cubes' },
})

/* ------------------------------------------------------------ Orbit images */

const orbitImagesSource = lazySource(() => import('../interactive/OrbitImages.tsx?raw'))

export const orbitImages = defineAnimation({
  id: 'orbit-images',
  name: 'Órbita de fotos',
  term: 'Orbit images',
  description:
    'Fotos giram em volta de um centro numa elipse: as da frente maiores e por cima, as de trás menores e apagadas. Bom para mostrar uma equipe, clientes ou parceiros em volta de uma mensagem.',
  category: 'depth',
  tags: ['órbita', 'fotos', 'elipse', 'equipe', 'girar', 'orbit'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 0, delay: 0, easing: 'linear', lap: 18, squash: 0.45, size: 56 },
  settings: [],
  controls: {
    lap: { type: 'number', label: 'Tempo de uma volta', min: 4, max: 60, unit: 's' },
    squash: { type: 'number', label: 'Achatamento', min: 0.15, max: 1, step: 0.05, description: '1 é um círculo.' },
    size: { type: 'number', label: 'Tamanho das fotos', min: 32, max: 96, step: 4, unit: 'px' },
  },
  ...fromFile({
    source: orbitImagesSource,
    Component: OrbitImages,
    vanilla: orbitImagesPort,
    props: (p) => ({ lap: Number(p.lap), squash: Number(p.squash), size: Number(p.size) }),
    paused: 'paused',
  }),
  reference: { label: 'React Bits: Orbit Images', url: 'https://reactbits.dev/animations/orbit-images' },
})
