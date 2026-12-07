import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { lazySource } from './code-defaults'
import { FlickeringGrid } from '../interactive/FlickeringGrid'
import { flickeringGridPort } from '../vanilla/flickering-grid'

/*
 * Ambient motion — continuous, decorative backgrounds and strips (marquee,
 * aurora, retro grid, flickering grid). The CSS ones render the very HTML and
 * CSS they export; the canvas one is a real component. Every demo pauses with
 * the lab, and the copied code stops under prefers-reduced-motion.
 */

const ADDED = '2026-11-15T15:30:00Z'

const flickeringSource = lazySource(() => import('../interactive/FlickeringGrid.tsx?raw'))

/** ` 200ms` after the duration when there is a delay, nothing otherwise. */
const delayCss = (ms: number) => (ms ? ` ${ms}ms` : '')

/* ---------------------------------------------------------------- Marquee */

const brands = ['Northwind', 'Cobol & Co', 'Bletchley', 'Apollo', 'Kernel', 'Orbit', 'Substitution', 'Lovelace']

export const marquee = defineAnimation({
  id: 'marquee',
  name: 'Letreiro',
  term: 'Marquee',
  description: 'Uma faixa sem fim de logos ou depoimentos: duas cópias iguais andam metade da própria largura, as bordas se apagam e passar o mouse pausa o movimento.',
  category: 'ambient',
  tags: ['logos', 'letreiro', 'infinito', 'prova social'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  // Hovering pauses it: the gallery card hands it the mouse.
  gestures: ['hover'],
  defaults: { duration: 18000, delay: 0, easing: 'linear', gap: 40, direction: 'left' },
  settings: ['duration'],
  durationRange: { min: 4000, max: 40000, step: 500 },
  controls: {
    gap: { type: 'number', label: 'Espaçamento', min: 16, max: 96, step: 4, unit: 'px' },
    direction: {
      type: 'segmented',
      label: 'Direção',
      options: [
        { value: 'left', label: 'Para a esquerda' },
        { value: 'right', label: 'Para a direita' },
      ],
    },
  },
  ...fromCss({
    html: () => {
      const items = brands.map((b) => `<li class="marquee__item">${b.replace('&', '&amp;')}</li>`).join('')
      return `<div class="marquee">
  <div class="marquee__track">
    <ul class="marquee__copy" aria-label="Empresas que confiam em nós">${items}</ul>
    <ul class="marquee__copy" aria-hidden="true">${items}</ul>
  </div>
</div>`
    },
    css: (p) => `/* Letreiro rolante, só com CSS. A velocidade é constante (linear): uma curva faria a faixa frear a cada volta. */
.marquee {
  width: min(520px, 100%);
  margin-inline: auto;
  padding-block: 16px;
  overflow: hidden;
  /* As bordas se apagam. */
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}

/* Duas cópias iguais. Cada uma termina com o mesmo espaço que separa os itens,
   então andar metade da faixa (uma cópia inteira) emenda sem salto. */
.marquee__track {
  display: flex;
  width: max-content;
  animation: marquee-scroll ${Number(p.duration) / 1000}s linear${delayCss(p.delay)} infinite${p.direction === 'right' ? ' reverse' : ''};
}
.marquee:hover .marquee__track { animation-play-state: paused; }

.marquee__copy {
  display: flex;
  flex-shrink: 0;
  gap: ${p.gap}px;
  margin: 0;
  padding: 0 ${p.gap}px 0 0;
  list-style: none;
}
.marquee__item {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  letter-spacing: -0.018em;
  white-space: nowrap;
  color: var(--color-fg-muted, #A19F97);
}
.marquee__item::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-fg-subtle, #86847C);
}

@keyframes marquee-scroll {
  to { transform: translateX(-50%); }
}

@media (prefers-reduced-motion: reduce) {
  .marquee__track { animation: none; }
}`,
  }),
})

/* -------------------------------------------------------- Flickering grid */

export const flickeringGrid = defineAnimation({
  id: 'flickering-grid',
  name: 'Grade cintilante',
  term: 'Flickering grid',
  description: 'Um canvas de quadradinhos que mudam de opacidade ao acaso. Uma textura viva para o fundo de telas de entrada, desenhada na cor atual do texto.',
  category: 'ambient',
  tags: ['canvas', 'textura', 'login', 'fundo', 'ruído'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  defaults: { duration: 0, delay: 0, easing: 'linear', square: 4, gap: 6, chance: 0.3 },
  settings: [],
  controls: {
    square: { type: 'number', label: 'Quadrado', min: 2, max: 12, unit: 'px' },
    gap: { type: 'number', label: 'Espaçamento', min: 2, max: 16, unit: 'px' },
    chance: { type: 'number', label: 'Frequência da cintilação', min: 0.05, max: 1, step: 0.05 },
  },
  ...fromFile({
    source: flickeringSource,
    Component: FlickeringGrid,
    props: (p) => ({ square: Number(p.square), gap: Number(p.gap), chance: Number(p.chance) }),
    vanilla: flickeringGridPort,
    paused: 'paused',
  }),
})
