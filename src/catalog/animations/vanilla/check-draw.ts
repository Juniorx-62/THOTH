import type { VanillaPort } from '../../types'

/**
 * Check animado em HTML, CSS e JavaScript puro (porte de CheckDraw.tsx): uma caixa de seleção cuja marca é
 * desenhada traço a traço (stroke-dashoffset com pathLength="1", em transição CSS) em vez de aparecer de uma vez;
 * a caixa se preenche junto. É uma caixa de seleção de verdade para a tecnologia assistiva (role e aria-checked).
 * Com movimento reduzido, a marca aparece e some de uma vez.
 */
export const checkDrawPort: VanillaPort = (_p, t) => ({
  html: `<button type="button" role="checkbox" aria-checked="true" class="check-draw" data-check-draw>
  <span class="check-draw__box">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" pathLength="1" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  </span>
  Publicar a nova versão
</button>`,
  css: `.check-draw {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #fafafa;
  font: 14px/1.4 system-ui, sans-serif;
  cursor: pointer;
}
.check-draw:hover {
  background: #262626;
}
.check-draw:focus-visible {
  outline: 2px solid #e6d800;
  outline-offset: 2px;
}
.check-draw__box {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  box-sizing: border-box;
  flex-shrink: 0;
  border: 1px solid #3a3a3a;
  border-radius: 6px;
  background: #171717;
  transition: background-color 200ms, border-color 200ms;
}
.check-draw[aria-checked='true'] .check-draw__box {
  border-color: #22c55e;
  background: #22c55e;
}
.check-draw svg {
  width: 16px;
  height: 16px;
}
/* A marca: o traço inteiro (pathLength="1") escondido pelo deslocamento, e revelado ao marcar. */
.check-draw path {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  opacity: 0;
  transition-property: stroke-dashoffset, opacity;
  transition-duration: var(--check-duration, ${t.duration}ms);
  transition-timing-function: var(--check-easing, ${t.easing});
  transition-delay: var(--check-delay, ${t.delay}ms);
}
.check-draw[aria-checked='true'] path {
  stroke-dashoffset: 0;
  opacity: 1;
}
/* Movimento reduzido: a marca aparece e some de uma vez. */
@media (prefers-reduced-motion: reduce) {
  .check-draw path {
    transition: none;
  }
}`,
  js: `// Check animado: alterna a caixa; o CSS desenha a marca (sem biblioteca).
const options = {
  duration: ${t.duration}, // ms do traço sendo desenhado (e apagado)
  delay: ${t.delay}, // ms
  easing: '${t.easing}',
}

function checkDraw(button, opts = options) {
  // As opções viram variáveis do CSS (a transição do traço).
  button.style.setProperty('--check-duration', opts.duration + 'ms')
  button.style.setProperty('--check-delay', opts.delay + 'ms')
  button.style.setProperty('--check-easing', opts.easing)
  button.addEventListener('click', () => {
    const checked = button.getAttribute('aria-checked') !== 'true'
    button.setAttribute('aria-checked', String(checked))
    button.dispatchEvent(new CustomEvent('checkchange', { detail: { checked }, bubbles: true }))
  })
}

document.querySelectorAll('[data-check-draw]').forEach((button) => checkDraw(button))
`,
})
