import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Deslizar para confirmar em HTML, CSS e JavaScript puro (porte de slide-confirm/SlideConfirm.tsx): a alça
 * é um controle deslizante (uma parada de Tab). Arraste até o limite e solte para confirmar; antes disso,
 * ela volta ao começo. Setas andam de 10 em 10 por cento, Home volta e End ou Enter confirmam direto.
 * Refazer devolve a alça ao começo.
 */
const SIZES = { sm: 40, md: 48, lg: 56 } as const
const ARROW = '<path d="M9 6l6 6-6 6" />'
const CHECK = '<path d="M5 12.5l4.5 4.5L19 7.5" />'
const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback)

const port: VanillaPort = (p) => {
  const label = text(p.label, 'Deslize para pagar')
  const doneLabel = text(p.doneLabel, 'Pagamento enviado')
  const raw = Number(p.threshold ?? 90)
  const threshold = Number.isFinite(raw) ? Math.min(100, Math.max(50, raw)) : 90
  const size = p.size === 'sm' || p.size === 'lg' ? p.size : 'md'
  const tone = p.tone === 'danger' ? 'danger' : 'primary'
  const disabled = p.disabled === true
  const h = SIZES[size]
  return {
    html: `<div class="slide-demo">
  <div class="slide slide--${tone}${disabled ? ' slide--disabled' : ''}" data-slide-confirm data-threshold="${threshold}" data-label="${escapeHtml(label)}" data-done-label="${escapeHtml(doneLabel)}" style="--slide-h: ${h}px; --slide: 0">
    <span class="slide__fill" aria-hidden="true"></span>
    <span class="slide__text" aria-hidden="true">${escapeHtml(label)}</span>
    <div class="slide__handle" role="slider" tabindex="${disabled ? -1 : 0}" aria-label="${escapeHtml(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-valuetext="0%"${disabled ? ' aria-disabled="true"' : ''}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ARROW}</svg>
    </div>
  </div>
  <button type="button" class="slide-demo__reset" data-slide-reset disabled>Refazer</button>
</div>`,
    css: `.slide-demo {
  display: flex;
  box-sizing: border-box;
  width: min(384px, 100%);
  flex-direction: column;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.slide-demo__reset {
  align-self: flex-start;
  padding: 4px 8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-subtle);
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
}
.slide-demo__reset:hover { color: var(--color-fg); }
.slide-demo__reset:focus-visible { outline: 2px solid var(--color-ring); }
.slide-demo__reset:disabled { visibility: hidden; }
.slide {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  height: var(--slide-h);
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-muted);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.slide--disabled { opacity: 0.5; }
.slide__fill {
  position: absolute;
  inset: 0 auto 0 0;
  width: 100%;
  opacity: 0.2;
  transform: scaleX(var(--slide));
  transform-origin: left;
  transition: transform 200ms;
}
.slide__text {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 0 56px;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-align: center;
  color: var(--color-fg-muted);
}
.slide__handle {
  position: absolute;
  top: 0;
  left: calc((100% - var(--slide-h)) * var(--slide));
  display: grid;
  box-sizing: border-box;
  width: var(--slide-h);
  height: var(--slide-h);
  margin-top: -1px;
  place-items: center;
  border-radius: 9999px;
  color: var(--color-primary-fg);
  box-shadow: var(--shadow-sm);
  cursor: grab;
  transition: left 200ms;
}
.slide__handle:active { cursor: grabbing; }
.slide__handle:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.slide__handle[aria-disabled='true'] { cursor: not-allowed; }
.slide__handle svg { width: 20px; height: 20px; }
.slide--primary .slide__fill, .slide--primary .slide__handle { background: var(--color-primary); }
.slide--danger .slide__fill, .slide--danger .slide__handle { background: var(--color-error); }
.slide[data-dragging] .slide__fill, .slide[data-dragging] .slide__handle { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .slide__fill, .slide__handle { transition: none; }
}`,
    js: `// Deslizar para confirmar: a alça é um controle deslizante, pelo ponteiro ou pelo teclado (sem biblioteca).
(() => {
  const options = {
    onConfirm: (root) => {}, // a ação confirmada
  }
  const ARROW = '${ARROW}'
  const CHECK = '${CHECK}'

  function slide(root) {
    const handle = root.querySelector('[role="slider"]')
    const icon = handle.querySelector('svg')
    const text = root.querySelector('.slide__text')
    const reset = root.parentElement.querySelector('[data-slide-reset]')
    const threshold = Number(root.dataset.threshold) || 90
    const disabled = handle.hasAttribute('aria-disabled')
    let pct = 0
    let confirmed = false
    let drag = null

    function paint() {
      const value = confirmed ? 100 : pct
      root.style.setProperty('--slide', String(value / 100))
      handle.setAttribute('aria-valuenow', String(Math.round(value)))
      handle.setAttribute('aria-valuetext', confirmed ? root.dataset.doneLabel : Math.round(value) + '%')
      text.textContent = confirmed ? root.dataset.doneLabel : root.dataset.label
      icon.innerHTML = confirmed ? CHECK : ARROW
      if (reset) reset.disabled = !confirmed
    }
    function finish() {
      pct = 100
      confirmed = true
      paint()
      options.onConfirm(root)
    }
    const room = () => Math.max(1, root.clientWidth - handle.offsetWidth)

    handle.addEventListener('pointerdown', (e) => {
      if (disabled || confirmed) return
      handle.setPointerCapture(e.pointerId)
      drag = { startX: e.clientX, startPct: pct }
      root.dataset.dragging = ''
    })
    handle.addEventListener('pointermove', (e) => {
      if (!drag) return
      pct = Math.min(100, Math.max(0, drag.startPct + ((e.clientX - drag.startX) / room()) * 100))
      paint()
    })
    const up = () => {
      if (!drag) return
      drag = null
      delete root.dataset.dragging
      if (pct >= threshold) finish()
      else {
        pct = 0
        paint()
      }
    }
    handle.addEventListener('pointerup', up)
    handle.addEventListener('pointercancel', up)
    handle.addEventListener('keydown', (e) => {
      if (disabled || confirmed) return
      const step = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 10 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -10 : 0
      if (step) {
        e.preventDefault()
        const next = Math.min(100, Math.max(0, pct + step))
        if (next >= 100) finish()
        else {
          pct = next
          paint()
        }
      } else if (e.key === 'Home') {
        e.preventDefault()
        pct = 0
        paint()
      } else if (e.key === 'End' || e.key === 'Enter') {
        e.preventDefault()
        finish()
      }
    })
    reset?.addEventListener('click', () => {
      confirmed = false
      pct = 0
      paint()
      handle.focus() // Refazer some depois do clique: o foco volta para a alça
    })
  }

  document.querySelectorAll('[data-slide-confirm]').forEach(slide)
})()
`,
  }
}

export default port
