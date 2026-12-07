import type { VanillaPort } from '../../types'

const TARGETS = ['Comprar agora', 'Saber mais', 'Salvar para depois']
const CORNERS = [
  { id: 'tl', dx: 0, dy: 0 },
  { id: 'tr', dx: 1, dy: 0 },
  { id: 'bl', dx: 0, dy: 1 },
  { id: 'br', dx: 1, dy: 1 },
]

/**
 * Cursor-alvo em HTML, CSS e JavaScript puro (porte de TargetCursor.tsx): uma mira de quatro cantos segue o mouse
 * e, sobre um botão, se encaixa em volta dele como uma trava de alvo. Cada canto só se move por transform, com uma
 * transição curta do CSS; o pointermove escreve as posições direto no estilo. O cursor de verdade continua visível
 * e os botões são botões comuns: a mira é enfeite, ausente no toque e com movimento reduzido.
 */
export const targetCursorPort: VanillaPort = (p) => ({
  html: `<div class="target-cursor" data-target-cursor>
  <div class="target-cursor__info">
    <img src="/fotos/premium/fone-escuro.webp" alt="Fone Aurora Pro, preto" width="72" height="72" loading="lazy" decoding="async">
    <div>
      <p class="target-cursor__name">Fone Aurora Pro</p>
      <p class="target-cursor__price">R$ 1.290 · em 10x sem juros</p>
    </div>
  </div>
  <div class="target-cursor__actions">
${TARGETS.map((label, i) => `    <button type="button" data-target class="target-cursor__button${i === 0 ? ' target-cursor__button--primary' : ''}">${label}</button>`).join('\n')}
  </div>
${CORNERS.map((c) => `  <span class="target-cursor__corner target-cursor__corner--${c.id}" aria-hidden="true"></span>`).join('\n')}
</div>`,
  css: `.target-cursor {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 16px;
  box-sizing: border-box;
  width: min(480px, 100%);
  max-width: 100%;
  min-height: 224px;
  padding: 24px;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  font-family: system-ui, sans-serif;
}
.target-cursor__info {
  display: flex;
  align-items: center;
  gap: 16px;
}
.target-cursor__info img {
  width: 72px;
  height: 72px;
  border-radius: 12px;
  object-fit: cover;
  background: #2a2a2a;
}
.target-cursor__name {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: #f6f6f0;
}
.target-cursor__price {
  margin: 2px 0 0;
  font-size: 13px;
  line-height: 18px;
  color: #bdbdb6;
}
.target-cursor__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
}
.target-cursor__button {
  height: 44px;
  padding: 0 16px;
  border: 1px solid #7a7a7a;
  border-radius: 6px;
  background: #2a2a2a;
  color: #f6f6f0;
  font: 500 14px/1 system-ui, sans-serif;
  cursor: pointer;
}
.target-cursor__button:hover {
  background: #333;
}
.target-cursor__button--primary {
  border-color: #fff21a;
  background: #fff21a;
  color: #171717;
}
.target-cursor__button--primary:hover {
  background: #fff21a;
  filter: brightness(1.1);
}
.target-cursor__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.target-cursor__corner {
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
  width: 10px;
  height: 10px;
  border: 0 solid #fff21a;
  opacity: 0;
  pointer-events: none;
  transition: transform 150ms ease-out, opacity 150ms ease-out;
}
.target-cursor__corner--tl { border-top-width: 2px; border-left-width: 2px; }
.target-cursor__corner--tr { border-top-width: 2px; border-right-width: 2px; }
.target-cursor__corner--bl { border-bottom-width: 2px; border-left-width: 2px; }
.target-cursor__corner--br { border-bottom-width: 2px; border-right-width: 2px; }
@media (prefers-reduced-motion: reduce) {
  .target-cursor__corner { display: none; }
}`,
  js: `// Cursor-alvo: quatro cantos seguem o mouse e travam em volta do botão sob ele (sem biblioteca).
const options = {
  size: ${Number(p.size ?? 36)}, // px da mira livre, longe dos botões
}

const CORNER = 10
const OFFSETS = [[0, 0], [1, 0], [0, 1], [1, 1]] // cima-esquerda, cima-direita, baixo-esquerda, baixo-direita

function targetCursor(area, opts = options) {
  const corners = [...area.querySelectorAll('.target-cursor__corner')]
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const place = (x, y, w, h) =>
    corners.forEach((el, i) => {
      el.style.transform = 'translate(' + (x + OFFSETS[i][0] * (w - CORNER)) + 'px, ' + (y + OFFSETS[i][1] * (h - CORNER)) + 'px)'
    })
  const show = (on) => corners.forEach((el) => (el.style.opacity = on ? '1' : '0'))

  area.addEventListener('pointermove', (e) => {
    if (reduce() || e.pointerType !== 'mouse') return // só com mouse: no toque não há o que seguir
    const a = area.getBoundingClientRect()
    const k = a.width / (area.offsetWidth || a.width) // a área pode estar escalada
    const hit = e.target.closest('[data-target]')
    if (hit) {
      const r = hit.getBoundingClientRect()
      place((r.left - a.left) / k - 6, (r.top - a.top) / k - 6, r.width / k + 12, r.height / k + 12)
    } else place((e.clientX - a.left) / k - opts.size / 2, (e.clientY - a.top) / k - opts.size / 2, opts.size, opts.size)
    show(true)
  })
  area.addEventListener('pointerleave', () => show(false))
}

document.querySelectorAll('[data-target-cursor]').forEach((area) => targetCursor(area))
`,
})
