import type { VanillaPort } from '../../types'

/* O símbolo do THOTH numa grade de 28 unidades: o crescente (lua) e o losango (amostra). */
const MOON = 'M11.92 1.67A12.5 12.5 0 1 0 26.33 16.08A10.2 10.2 0 0 1 11.92 1.67Z'
const SAMPLE = 'M19.6 4L24 8.4L19.6 12.8L15.2 8.4Z'

/**
 * Símbolo desenhado em HTML, CSS e JavaScript puro (porte de SymbolDraw.tsx): o contorno do símbolo se desenha em
 * limão, a forma se enche com as próprias cores enquanto uma faixa de luz passa por ela, depois tudo se apaga e o
 * ciclo recomeça. É só CSS (@keyframes com stroke-dashoffset, opacity e transform); o JavaScript apenas pausa o ciclo
 * fora da tela. A curva de cada etapa é fixa, como no React. Com movimento reduzido, mostra o símbolo pronto, parado.
 */
export const symbolDrawPort: VanillaPort = (p, t) => {
  const size = Number(p.size ?? 96)
  const shine = p.shine !== false
  return {
    html: `<span class="symbol-draw" role="status" data-symbol-draw style="--cycle: ${t.duration}ms; width: ${size}px; height: ${size}px">
  <span class="symbol-draw__sr">Carregando</span>
  <svg viewBox="0 0 28 28" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="symbol-draw-g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0.3" stop-color="#fff21a" stop-opacity="0" />
        <stop offset="0.5" stop-color="#fff21a" stop-opacity="0.9" />
        <stop offset="0.7" stop-color="#fff21a" stop-opacity="0" />
      </linearGradient>
      <mask id="symbol-draw-m" maskUnits="userSpaceOnUse" x="0" y="0" width="28" height="28">
        <path d="${MOON}" fill="#fff" />
        <path d="${SAMPLE}" fill="#fff" />
      </mask>
    </defs>
    <g class="symbol-draw__base">
      <path d="${MOON}" fill="#f6f6f0" />
      <path d="${SAMPLE}" fill="#f6f6f0" />
    </g>
    <g class="symbol-draw__fill">
      <path d="${MOON}" fill="#f6f6f0" />
      <path d="${SAMPLE}" fill="#a668ff" />${shine ? `
      <g mask="url(#symbol-draw-m)">
        <rect class="symbol-draw__glint" x="0" y="0" width="28" height="28" fill="url(#symbol-draw-g)" />
      </g>` : ''}
    </g>
    <path d="${MOON}" pathLength="1" class="symbol-draw__trace symbol-draw__trace--moon" />
    <path d="${SAMPLE}" pathLength="1" class="symbol-draw__trace symbol-draw__trace--sample" />
  </svg>
</span>`,
    css: `/*
 * Um ciclo, em porcentagem da duração (a curva de cada etapa é fixa):
 *   0 a 40    o contorno se desenha, primeiro o crescente, depois o losango
 *   34 a 52   o símbolo cheio aparece; a faixa de luz o atravessa (44 a 80)
 *   52 a 68   o contorno some e o símbolo descansa, inteiro
 *   68 a 86   o símbolo se apaga e o ciclo recomeça
 * O símbolo de baixo respira o tempo todo, para o espaço nunca parecer vazio.
 */
.symbol-draw {
  --state: running;
  display: inline-grid;
  place-items: center;
  max-width: 100%;
}
.symbol-draw svg {
  width: 100%;
  height: 100%;
  overflow: visible;
}
.symbol-draw__base,
.symbol-draw__fill,
.symbol-draw__trace,
.symbol-draw__glint {
  animation-duration: var(--cycle);
  animation-iteration-count: infinite;
  animation-play-state: var(--state);
}
.symbol-draw__base { opacity: 0.1; animation-name: symbol-draw-breathe; animation-timing-function: ease-in-out; }
.symbol-draw__fill { opacity: 0; animation-name: symbol-draw-fill; animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.symbol-draw__trace {
  fill: none;
  stroke: #fff21a;
  stroke-width: 1;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 1 2;
  stroke-dashoffset: 1.05;
  animation-timing-function: cubic-bezier(0.65, 0, 0.35, 1);
}
.symbol-draw__trace--moon { animation-name: symbol-draw-moon; }
.symbol-draw__trace--sample { animation-name: symbol-draw-sample; }
.symbol-draw__glint { transform: translate(-28px, -28px); animation-name: symbol-draw-glint; animation-timing-function: cubic-bezier(0.45, 0, 0.55, 1); }
.symbol-draw__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@keyframes symbol-draw-breathe { 0%, 100% { opacity: 0.08; } 50% { opacity: 0.18; } }
@keyframes symbol-draw-moon { 0% { stroke-dashoffset: 1.05; opacity: 1; } 38% { stroke-dashoffset: 0; opacity: 1; } 54%, 100% { stroke-dashoffset: 0; opacity: 0; } }
@keyframes symbol-draw-sample { 0%, 8% { stroke-dashoffset: 1.05; opacity: 1; } 42% { stroke-dashoffset: 0; opacity: 1; } 58%, 100% { stroke-dashoffset: 0; opacity: 0; } }
@keyframes symbol-draw-fill { 0%, 34% { opacity: 0; } 52%, 68% { opacity: 1; } 86%, 100% { opacity: 0; } }
@keyframes symbol-draw-glint { 0%, 44% { transform: translate(-28px, -28px); } 80%, 100% { transform: translate(28px, 28px); } }
/* Sem movimento: o símbolo pronto, parado. */
@media (prefers-reduced-motion: reduce) {
  .symbol-draw__base, .symbol-draw__fill, .symbol-draw__trace, .symbol-draw__glint { animation: none; }
  .symbol-draw__base { opacity: 0; }
  .symbol-draw__fill { opacity: 1; }
  .symbol-draw__trace, .symbol-draw__glint { display: none; }
}`,
    js: `// Símbolo desenhado: o ciclo é todo CSS; aqui só se pausa fora da tela (sem biblioteca).
const options = {
  duration: ${t.duration}, // ms de um ciclo (desenhar, encher, apagar)
  size: ${size}, // px do lado do símbolo
  shine: ${shine}, // faixa de luz sobre o símbolo cheio (o HTML já sai com ela ou sem ela)
}

let symbolDrawCount = 0

function symbolDraw(el, opts = options) {
  el.style.setProperty('--cycle', opts.duration + 'ms')
  el.style.width = el.style.height = opts.size + 'px'
  // Ids únicos por cópia: a máscara e o degradê são achados por id.
  const n = ++symbolDrawCount
  if (n > 1) {
    el.querySelector('linearGradient').id = 'symbol-draw-g' + n
    el.querySelector('mask').id = 'symbol-draw-m' + n
    el.querySelector('[mask]')?.setAttribute('mask', 'url(#symbol-draw-m' + n + ')')
    el.querySelector('.symbol-draw__glint')?.setAttribute('fill', 'url(#symbol-draw-g' + n + ')')
  }
  new IntersectionObserver(([e]) => el.style.setProperty('--state', e.isIntersecting ? 'running' : 'paused')).observe(el)
}

document.querySelectorAll('[data-symbol-draw]').forEach((el) => symbolDraw(el))
`,
  }
}
