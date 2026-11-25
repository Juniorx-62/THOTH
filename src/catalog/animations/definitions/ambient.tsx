import { defineAnimation } from '../../define'
import { cssEasing } from '../runtime'
import { fromCss } from '../source'

/*
 * Ambient motion — continuous, decorative backgrounds and strips (marquee,
 * aurora). The CSS ones render the very HTML and
 * CSS they export; the canvas one is a real component. Every demo pauses with
 * the lab, and the copied code stops under prefers-reduced-motion.
 */

const ADDED = '2026-11-15T15:30:00Z'

/** ` 200ms` after the duration when there is a delay, nothing otherwise. */
const delayCss = (ms: number) => (ms ? ` ${ms}ms` : '')

/* ---------------------------------------------------------------- Marquee */

const brands = ['Northwind', 'Cobol & Co', 'Bletchley', 'Apollo', 'Kernel', 'Orbit', 'Substitution', 'Lovelace']

export const marquee = defineAnimation({
  id: 'marquee',
  name: 'Letreiro rolante',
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

/* ----------------------------------------------------------------- Aurora */

export const aurora = defineAnimation({
  id: 'aurora',
  name: 'Fundo aurora',
  description: 'Três manchas de cor bem desfocadas flutuam em ciclos longos e defasados atrás de uma área de destaque. Dá profundidade sem imagens. Mantenha o movimento lento e sempre atrás do conteúdo real.',
  category: 'ambient',
  tags: ['destaque', 'degradê', 'desfoque', 'fundo'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  defaults: { duration: 14000, delay: 0, easing: 'in-out', blur: 60 },
  settings: ['duration'],
  durationRange: { min: 4000, max: 30000, step: 500 },
  controls: {
    blur: { type: 'number', label: 'Desfoque', min: 20, max: 120, step: 5, unit: 'px' },
  },
  ...fromCss({
    html: () => `<div class="aurora">
  <span class="aurora__blob aurora__blob--a" aria-hidden="true"></span>
  <span class="aurora__blob aurora__blob--b" aria-hidden="true"></span>
  <span class="aurora__blob aurora__blob--c" aria-hidden="true"></span>
  <p class="aurora__title">Lance com calma</p>
</div>`,
    css: (p) => `/* Fundo aurora: três manchas desfocadas em ciclos longos e defasados. */
.aurora {
  /* Céu noturno nos dois temas: a mistura screen só acende sobre um fundo escuro. */
  --aurora-sky: #06070d;
  position: relative;
  display: grid;
  place-items: center;
  width: min(460px, 100%);
  height: 224px;
  margin-inline: auto;
  overflow: hidden;
  isolation: isolate;
  border: 1px solid var(--color-border-strong, #363531);
  border-radius: 20px;
  background: var(--aurora-sky);
}
.aurora__blob {
  position: absolute;
  width: 224px;
  aspect-ratio: 1;
  border-radius: 50%;
  mix-blend-mode: screen;
  filter: blur(${p.blur}px);
  animation: aurora-drift-a ${Number(p.duration) / 1000}s ${cssEasing(p.easing)}${delayCss(p.delay)} infinite both;
}
.aurora__blob--a { left: -40px; top: -40px; background: var(--color-primary, #3F63E6); }
.aurora__blob--b { right: -40px; bottom: -40px; background: var(--color-chart-3, #45B5D9); animation-name: aurora-drift-b; }
.aurora__blob--c { left: 33.333%; top: 25%; background: var(--color-chart-2, #D4AA5E); animation-name: aurora-drift-c; }
.aurora__title {
  position: relative;
  margin: 0;
  font-size: 1.375rem;
  line-height: 1.75rem;
  font-weight: 600;
  letter-spacing: -0.018em;
  color: #fff;
}

@keyframes aurora-drift-a {
  0%, 100% { transform: translate(-30%, -20%) scale(1); }
  50% { transform: translate(25%, 10%) scale(1.25); }
}
@keyframes aurora-drift-b {
  0%, 100% { transform: translate(30%, 25%) scale(1.1); }
  50% { transform: translate(-20%, -15%) scale(0.85); }
}
@keyframes aurora-drift-c {
  0%, 100% { transform: translate(0%, 30%) scale(0.9); }
  50% { transform: translate(10%, -30%) scale(1.2); }
}

@media (prefers-reduced-motion: reduce) {
  .aurora__blob { animation: none; }
}`,
  }),
})
