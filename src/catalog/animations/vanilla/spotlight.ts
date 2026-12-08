import type { VanillaPort } from '../../types'

const ITEMS = ['Prévias automáticas', 'Funções na nuvem', 'Análises', 'Registro de auditoria']

/**
 * Holofote em HTML, CSS e JavaScript puro (porte de Spotlight.tsx): um brilho suave segue o ponteiro dentro do
 * cartão embaixo dele. O pointermove só atualiza duas variáveis CSS (--x e --y); o brilho aparece e some com
 * uma transição de opacidade. Com movimento reduzido, aparece e some na hora.
 */
export const spotlightPort: VanillaPort = (p, t) => ({
  html: `<div class="spotlight" data-spotlight>
${ITEMS.map((title) => `  <div class="spotlight__card">
    <span class="spotlight__glow" aria-hidden="true"></span>
    <span class="spotlight__title">${title}</span>
  </div>`).join('\n')}
</div>`,
  css: `.spotlight {
  --size: ${Number(p.size ?? 220)}px;
  --glow: color-mix(in oklab, #e6d800 ${Number(p.intensity ?? 28)}%, transparent);
  --glow-duration: ${t.duration}ms;
  /* Duas colunas quando cabem (até 21rem), uma em celulares pequenos: nenhum título quebra no meio da palavra. */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
  justify-items: center;
  gap: 12px;
  width: 100%;
  max-width: 21rem;
  font-family: system-ui, sans-serif;
}
.spotlight__card {
  position: relative;
  width: 160px;
  max-width: 100%;
  height: 96px;
  box-sizing: border-box;
  overflow: hidden;
  padding: 12px;
  border: 1px solid #404040;
  border-radius: 12px;
  background: #1c1c1c;
}
.spotlight__glow {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  background: radial-gradient(var(--size) circle at var(--x, 50%) var(--y, 50%), var(--glow), transparent 70%);
  transition: opacity var(--glow-duration) cubic-bezier(0.4, 0, 0.2, 1);
}
.spotlight__card:hover .spotlight__glow {
  opacity: 1;
}
.spotlight__title {
  position: relative;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  overflow-wrap: break-word;
  color: #fafafa;
}
@media (prefers-reduced-motion: reduce) {
  .spotlight__glow {
    transition: none;
  }
}`,
  js: `// Holofote: o ponteiro vira duas variáveis CSS dentro do cartão (sem biblioteca).
const options = {
  size: ${Number(p.size ?? 220)}, // px do brilho
  intensity: ${Number(p.intensity ?? 28)}, // % da cor de destaque no brilho
  duration: ${t.duration}, // ms para o brilho aparecer e sumir
}

function spotlight(grid, opts = options) {
  grid.style.setProperty('--size', opts.size + 'px')
  grid.style.setProperty('--glow', 'color-mix(in oklab, #e6d800 ' + opts.intensity + '%, transparent)')
  grid.style.setProperty('--glow-duration', opts.duration + 'ms')
  grid.querySelectorAll('.spotlight__card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect()
      // Dividido pela escala: num contêiner reduzido, o pixel da tela não é o do elemento.
      const k = r.width / (card.offsetWidth || r.width) || 1
      card.style.setProperty('--x', (e.clientX - r.left) / k + 'px')
      card.style.setProperty('--y', (e.clientY - r.top) / k + 'px')
    })
  })
}

document.querySelectorAll('[data-spotlight]').forEach((grid) => spotlight(grid))
`,
})
