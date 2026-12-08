import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Bola arrastável em HTML, CSS e JavaScript puro (porte de drag-ball/DragBall.tsx): um botão flutuante que se
 * arrasta e, ao soltar, se acomoda no canto mais próximo da caixa. Arrastar nunca é o único caminho: com a
 * bola em foco, as setas levam ao canto seguinte e o canto novo é anunciado. Com movimento reduzido, pula.
 */
const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left']
const NAMES: Record<string, string> = {
  'top-left': 'canto superior esquerdo',
  'top-right': 'canto superior direito',
  'bottom-left': 'canto inferior esquerdo',
  'bottom-right': 'canto inferior direito',
}

const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label : 'Assistente'
  const corner = CORNERS.includes(String(p.corner)) ? String(p.corner) : 'bottom-right'
  const size = Math.min(72, Math.max(36, Math.round(Number(p.size ?? 48)) || 48))
  const insetRaw = Math.round(Number(p.inset ?? 12))
  const inset = Number.isFinite(insetRaw) ? Math.min(32, Math.max(0, insetRaw)) : 12
  const disabled = p.disabled === true
  const name = escapeHtml(label)
  return {
    html: `<div class="dball-demo">
  <div class="dball" data-drag-ball data-corner="${corner}" data-label="${name}" style="--dball-size: ${size}px; --dball-inset: ${inset}px">
    <button type="button" class="dball__ball" aria-label="${name}, ${NAMES[corner]}. Arraste ou use as setas para mudar de canto."${disabled ? ' disabled' : ''}>
      <span class="dball__glyph" aria-hidden="true">A</span>
    </button>
    <span class="dball__sr" aria-live="polite">${name}: ${NAMES[corner]}.</span>
  </div>
</div>`,
    css: `.dball-demo { width: min(384px, 100%); height: 224px; font-family: system-ui, sans-serif; }
.dball {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  min-height: 192px;
  overflow: hidden;
  border: 1px dashed var(--color-border-strong);
  border-radius: 16px;
  background: color-mix(in srgb, var(--color-muted) 30%, transparent);
}
.dball__ball {
  position: absolute;
  display: grid;
  width: var(--dball-size);
  height: var(--dball-size);
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--color-black) 18%, transparent), 0 4px 6px -4px color-mix(in srgb, var(--color-black) 18%, transparent);
  touch-action: none;
  user-select: none;
  cursor: grab;
  transition: left 300ms ease-out, top 300ms ease-out;
}
.dball[data-corner$='left'] .dball__ball { left: var(--dball-inset); }
.dball[data-corner$='right'] .dball__ball { left: calc(100% - var(--dball-size) - var(--dball-inset)); }
.dball[data-corner^='top'] .dball__ball { top: var(--dball-inset); }
.dball[data-corner^='bottom'] .dball__ball { top: calc(100% - var(--dball-size) - var(--dball-inset)); }
.dball[data-dragging] .dball__ball { cursor: grabbing; transition: none; }
.dball__ball:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.dball__ball:disabled { opacity: 0.5; cursor: default; }
.dball__glyph { font-size: 14px; font-weight: 600; }
${srOnlyCss('.dball__sr')}
@media (prefers-reduced-motion: reduce) {
  .dball__ball { transition: none; }
}`,
    js: `// Bola arrastável: solta no canto mais próximo; as setas mudam de canto pelo teclado (sem biblioteca).
(() => {
  const options = {
    names: { 'top-left': 'canto superior esquerdo', 'top-right': 'canto superior direito', 'bottom-left': 'canto inferior esquerdo', 'bottom-right': 'canto inferior direito' },
    onCornerChange: (corner, root) => {},
  }
  const order = ['top-left', 'top-right', 'bottom-right', 'bottom-left']

  function dragBall(root) {
    const ball = root.querySelector('.dball__ball')
    const live = root.querySelector('[aria-live]')
    const label = root.dataset.label
    let corner = root.dataset.corner
    let drag = null
    let latest = null

    function setCorner(next) {
      corner = next
      root.dataset.corner = next
      ball.style.left = ''
      ball.style.top = ''
      ball.setAttribute('aria-label', label + ', ' + options.names[next] + '. Arraste ou use as setas para mudar de canto.')
      live.textContent = label + ': ' + options.names[next] + '.'
      options.onCornerChange(next, root)
    }
    function place(at) {
      ball.style.left = at.x + 'px'
      ball.style.top = at.y + 'px'
    }
    function up() {
      const at = latest
      if (!drag || !at) return
      drag = null
      latest = null
      const r = root.getBoundingClientRect()
      const size = ball.offsetWidth
      const left = at.x + size / 2 < r.width / 2
      const top = at.y + size / 2 < r.height / 2
      delete root.dataset.dragging
      void ball.offsetWidth // a transição parte do ponto onde a bola foi solta
      setCorner((top ? 'top' : 'bottom') + '-' + (left ? 'left' : 'right'))
    }

    ball.addEventListener('pointerdown', (e) => {
      if (ball.disabled) return
      ball.setPointerCapture(e.pointerId)
      const b = ball.getBoundingClientRect()
      const r = root.getBoundingClientRect()
      // Dividido pela escala: num contêiner reduzido, o pixel da tela não é o do elemento.
      const k = r.width / (root.offsetWidth || r.width) || 1
      drag = { dx: (e.clientX - b.left) / k, dy: (e.clientY - b.top) / k }
      latest = { x: (b.left - r.left) / k, y: (b.top - r.top) / k }
      root.dataset.dragging = ''
      place(latest)
    })
    ball.addEventListener('pointermove', (e) => {
      if (!drag) return
      const r = root.getBoundingClientRect()
      const size = ball.offsetWidth
      const k = r.width / (root.offsetWidth || r.width) || 1
      latest = {
        x: Math.min(r.width / k - size, Math.max(0, (e.clientX - r.left) / k - drag.dx)),
        y: Math.min(r.height / k - size, Math.max(0, (e.clientY - r.top) / k - drag.dy)),
      }
      place(latest)
    })
    ball.addEventListener('pointerup', up)
    ball.addEventListener('pointercancel', up)
    ball.addEventListener('keydown', (e) => {
      if (ball.disabled) return
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (!step) return
      e.preventDefault()
      const i = order.indexOf(corner)
      setCorner(order[(i + step + order.length) % order.length])
    })
  }

  document.querySelectorAll('[data-drag-ball]').forEach(dragBall)
})()
`,
  }
}

export default port
