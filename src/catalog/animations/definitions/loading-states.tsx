import { defineAnimation } from '../../define'
import { fromCss, fromFile } from '../source'
import { cssEasing } from '../runtime'
import { lazySource } from './code-defaults'
import { SymbolDraw } from '../interactive/SymbolDraw'
import { symbolDrawPort } from '../vanilla/symbol-draw'

/*
 * Loading states in the THOTH identity:
 * lime on action, lavender on the mark, charcoal and bone underneath.
 * - symbol-draw: the mark draws itself, fills and takes a band of light.
 * - sonar: rings that leave an icon without stopping ("waiting for another system").
 * - long-wait: a drawn browser on a grid, with lights running to it.
 */

const ADDED = '2026-11-28T10:00:00Z'

const symbolDrawSource = lazySource(() => import('../interactive/SymbolDraw.tsx?raw'))

/** Text typed into a control, safe to put inside the HTML of a demo. */
const esc = (text: unknown) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/* ------------------------------------------------------------ symbol-draw */

export const symbolDraw = defineAnimation({
  id: 'symbol-draw',
  name: 'Símbolo desenhado',
  term: 'Logo draw',
  description:
    'O símbolo do THOTH vira carregamento: o contorno se desenha em limão, a forma se enche com as próprias cores e uma faixa de luz passa por ela antes de tudo se apagar e recomeçar. Use em esperas que seguram a tela inteira, como abrir o app. O Indicador da marca só faz o losango pulsar, num ciclo curto; esta peça conta uma pequena história por ciclo. A curva de cada etapa é fixa.',
  category: 'loading',
  tags: ['marca', 'logo', 'símbolo', 'svg', 'traço', 'preenchimento', 'brilho', 'tela cheia', 'carregamento'],
  addedAt: ADDED,
  engine: 'motion',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 3200, delay: 0, easing: 'in-out', size: 96, shine: true },
  settings: ['duration'],
  durationRange: { min: 1200, max: 8000, step: 100 },
  controls: {
    size: { type: 'number', label: 'Tamanho', min: 32, max: 200, step: 4, unit: 'px' },
    shine: { type: 'boolean', label: 'Faixa de luz', description: 'Uma faixa clara atravessa o símbolo enquanto ele está cheio.' },
  },
  ...fromFile({
    source: symbolDrawSource,
    Component: SymbolDraw,
    vanilla: symbolDrawPort,
    props: (p) => ({ size: Number(p.size), duration: p.duration, shine: Boolean(p.shine) }),
    paused: 'paused',
  }),
})

/* ------------------------------------------------------------------ sonar */

export const sonar = defineAnimation({
  id: 'sonar',
  name: 'Sonar',
  term: 'Sonar pulse',
  description:
    'Anéis saem de um ícone, um depois do outro, sem parar: o aviso de que algo foi enviado e a resposta vem de fora (outro sistema, o celular, a rede). Diferente da Onda a partir do clique, que nasce de um toque, o sonar roda sozinho enquanto a espera durar. Só CSS.',
  category: 'loading',
  tags: ['espera', 'ondas', 'anéis', 'pulso', 'radar', 'sincronização', 'css', 'carregamento'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 2400, delay: 0, easing: 'standard', waves: 3, reach: 1.9, size: 48, color: 'lime' },
  settings: ['duration', 'easing'],
  durationRange: { min: 600, max: 6000, step: 100 },
  controls: {
    waves: { type: 'number', label: 'Anéis', min: 1, max: 5 },
    reach: { type: 'number', label: 'Alcance', min: 1.3, max: 3, step: 0.1, description: 'Quantas vezes o anel cresce em relação ao ícone.' },
    size: { type: 'number', label: 'Tamanho do ícone', min: 32, max: 80, step: 4, unit: 'px' },
    color: {
      type: 'segmented',
      label: 'Cor',
      options: [
        { value: 'lime', label: 'Limão' },
        { value: 'lavender', label: 'Lavanda' },
      ],
    },
  },
  ...fromCss({
    html: (p) => `<div class="sonar" role="status" aria-label="Aguardando resposta">
${Array.from({ length: Number(p.waves) }, (_, i) => `  <span class="sonar-wave" style="--i: ${i}"></span>`).join('\n')}
  <span class="sonar-core">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L22 12L12 22L2 12Z"/></svg>
  </span>
</div>`,
    css: (p) => {
      const color = p.color === 'lavender' ? 'var(--color-accent, #a668ff)' : 'var(--color-primary-emphasis, #fff21a)'
      return `@keyframes sonar-wave {
  0% { transform: scale(1); opacity: 0.65; }
  100% { transform: scale(${p.reach}); opacity: 0; }
}
.sonar {
  --sonar-color: ${color};
  --sonar-size: ${p.size}px;
  display: grid;
  place-items: center;
  width: calc(var(--sonar-size) * ${p.reach});
  height: calc(var(--sonar-size) * ${p.reach});
  max-width: 100%;
  margin-inline: auto;
}
.sonar > * { grid-area: 1 / 1; }
.sonar-wave {
  width: var(--sonar-size);
  height: var(--sonar-size);
  border: 1.5px solid var(--sonar-color);
  border-radius: 50%;
  opacity: 0;
  /* Each ring starts a turn behind the one before, so they are already spread out when the page opens. */
  animation: sonar-wave ${p.duration}ms ${cssEasing(p.easing)} infinite;
  animation-delay: calc(var(--i) * -${Math.round(Number(p.duration) / Number(p.waves))}ms);
}
.sonar-core {
  display: grid;
  place-items: center;
  width: var(--sonar-size);
  height: var(--sonar-size);
  border-radius: 50%;
  color: var(--sonar-color);
  background: color-mix(in oklab, var(--sonar-color) 16%, transparent);
}
.sonar-core svg { width: 40%; height: 40%; fill: currentColor; }
@media (prefers-reduced-motion: reduce) {
  .sonar-wave { animation: none; opacity: 0.2; transform: scale(calc(1 + var(--i) * 0.3)); }
}`
    },
  }),
})

/* -------------------------------------------------------------- long-wait */

// Grid of the drawing: one line every 20 units of the 320 x 200 box.
const GRID_X = Array.from({ length: 15 }, (_, i) => (i + 1) * 20)
const GRID_Y = Array.from({ length: 9 }, (_, i) => (i + 1) * 20)
// The four paths that carry the light from the edges to the browser (left, right, top, bottom).
const LIGHT_PATHS = ['M0 60H40V100H80', 'M320 140H280V100H240', 'M120 0V24H160V44', 'M200 200V176H160V156']
// Skeleton shapes inside the browser: x, y, width, height, radius.
const BONES: Array<[number, number, number, number, number]> = [
  [90, 72, 52, 64, 4],
  [152, 74, 76, 8, 4],
  [152, 90, 64, 6, 3],
  [152, 102, 70, 6, 3],
  [152, 120, 40, 12, 4],
  [90, 144, 138, 5, 2.5],
]

export const longWait = defineAnimation({
  id: 'long-wait',
  name: 'Espera longa',
  term: 'Long wait',
  description:
    'Um navegador desenhado sobre uma grade, com os esqueletos da página pulsando e quatro traços de luz que correm das bordas até ele. Para esperas de um minuto ou mais que não travam a tela, como gerar um relatório ou fazer uma pesquisa: junto vai um aviso do tempo. O Brilho no esqueleto mostra a forma do que vai chegar; esta peça mostra que algo está sendo montado longe dali. A luz anda em velocidade constante.',
  category: 'loading',
  tags: ['espera', 'navegador', 'grade', 'esqueleto', 'luz', 'traço', 'svg', 'css', 'carregamento'],
  addedAt: ADDED,
  engine: 'css',
  trigger: 'timeline',
  continuous: true,
  defaults: { duration: 5000, delay: 0, easing: 'linear', label: 'Gerando', hint: 'Leva de 1 a 2 minutos.' },
  settings: ['duration'],
  durationRange: { min: 1500, max: 12000, step: 100 },
  controls: {
    label: { type: 'text', label: 'Texto na barra do navegador', placeholder: 'Gerando' },
    hint: { type: 'text', label: 'Aviso embaixo', placeholder: 'Leva de 1 a 2 minutos.' },
  },
  ...fromCss({
    html: (p) => `<div class="wait" role="status" aria-label="${esc(p.label)}">
  <svg class="wait-svg" viewBox="0 0 320 200" aria-hidden="true" focusable="false">
    <g class="wait-grid">
${GRID_X.map((x) => `      <line x1="${x}" y1="0" x2="${x}" y2="200"/>`).join('\n')}
${GRID_Y.map((y) => `      <line x1="0" y1="${y}" x2="320" y2="${y}"/>`).join('\n')}
    </g>
${LIGHT_PATHS.map(
  (d, i) => `    <path class="wait-light wait-light--tail" style="--i: ${i}" d="${d}" pathLength="720"/>
    <path class="wait-light wait-light--head" style="--i: ${i}" d="${d}" pathLength="720"/>`,
).join('\n')}
    <rect class="wait-frame" x="80.5" y="44.5" width="159" height="111" rx="8"/>
    <path class="wait-bar" d="M88.5 45H231.5A7.5 7.5 0 0 1 239 52.5V62H81V52.5A7.5 7.5 0 0 1 88.5 45Z"/>
    <circle class="wait-dot" cx="91" cy="53.5" r="2.2"/>
    <circle class="wait-dot" cx="98" cy="53.5" r="2.2"/>
    <circle class="wait-dot" cx="105" cy="53.5" r="2.2"/>
    <text class="wait-label" x="172" y="57.5" text-anchor="middle">${esc(p.label)}</text>
${BONES.map(([x, y, w, h, r], i) => `    <rect class="wait-bone" style="--i: ${i}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`).join('\n')}
  </svg>
  <p class="wait-hint">${esc(p.hint)}</p>
</div>`,
    css: (p) => `/* Each light is a short bright dash over a longer faint one, both ending at the same point. */
@keyframes wait-head { from { stroke-dashoffset: 120; } to { stroke-dashoffset: -720; } }
@keyframes wait-tail { from { stroke-dashoffset: 260; } to { stroke-dashoffset: -580; } }
@keyframes wait-pulse {
  0%, 100% { fill: var(--color-muted, #2a2a2a); }
  50% { fill: color-mix(in oklab, var(--color-border-strong, #7a7a7a) 45%, var(--color-muted, #2a2a2a)); }
}
.wait {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: 100%;
  max-width: 360px;
  margin-inline: auto;
}
.wait-svg { display: block; width: 100%; height: auto; }
.wait-grid line { stroke: var(--color-border, #3a3a3a); stroke-width: 0.5; }
.wait-light {
  fill: none;
  stroke: var(--color-primary-emphasis, #fff21a);
  stroke-linecap: round;
  stroke-linejoin: round;
}
/* A dash, then a gap as long as the whole path: the light crosses it once per turn. */
.wait-light--tail { stroke-width: 1.2; stroke-dasharray: 260 580; stroke-dashoffset: 260; opacity: 0.35; animation: wait-tail ${p.duration}ms linear infinite; }
.wait-light--head { stroke-width: 1.6; stroke-dasharray: 120 720; stroke-dashoffset: 120; animation: wait-head ${p.duration}ms linear infinite; filter: drop-shadow(0 0 3px var(--color-primary-emphasis, #fff21a)); }
/* The four lights are a quarter of a turn apart (after the shorthand, which would reset the delay). */
.wait-light { animation-delay: calc(var(--i) * -${Math.round(Number(p.duration) / 4)}ms); }
.wait-frame { fill: var(--color-surface, #212121); stroke: var(--color-border-strong, #7a7a7a); stroke-width: 1; }
.wait-bar { fill: var(--color-muted, #2a2a2a); }
.wait-dot { fill: var(--color-border-strong, #7a7a7a); }
.wait-label {
  font-family: var(--font-sans, 'Geist Variable', system-ui, sans-serif);
  font-size: 13px;
  font-weight: 600;
  fill: var(--color-fg-muted, #bdbdb6);
}
.wait-bone {
  fill: var(--color-muted, #2a2a2a);
  animation: wait-pulse 1800ms ease-in-out infinite;
  animation-delay: calc(var(--i) * 150ms);
}
.wait-hint {
  margin: 0;
  font-family: var(--font-sans, 'Geist Variable', system-ui, sans-serif);
  font-size: 14px;
  line-height: 1.4;
  color: var(--color-fg-subtle, #9a9a94);
  text-align: center;
}
@media (prefers-reduced-motion: reduce) {
  .wait-bone { animation: none; }
  .wait-light { animation: none; stroke-dasharray: none; stroke-dashoffset: 0; }
  .wait-light--head { opacity: 0.45; filter: none; }
  .wait-light--tail { opacity: 0; }
}`,
  }),
})
