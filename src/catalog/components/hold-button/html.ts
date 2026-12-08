import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Botão de segurar em HTML, CSS e JavaScript puro (porte de hold-button/HoldButton.tsx): segure com o
 * mouse, o toque, Espaço ou Enter e um preenchimento corre pelo botão; soltar antes do fim cancela e o
 * preenchimento volta três vezes mais rápido. No fim, confirma uma vez e mostra "Pronto" por 1,5 s.
 * Perder o foco cancela. Um aviso (role="status") diz quando começa e quando confirma.
 */
const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback)

const port: VanillaPort = (p) => {
  const tone = p.tone === 'primary' ? 'primary' : 'danger'
  const raw = Number(p.duration)
  // O ritmo de transição do THOTH (150 ms) também chega como duration: abaixo do mínimo do controle, usa o padrão.
  const duration = Number.isFinite(raw) && raw >= 400 ? Math.min(3000, Math.round(raw)) : 1200
  const label = text(p.label, 'Segure para excluir')
  const holdingLabel = text(p.holdingLabel, 'Segure…')
  return {
    html: `<button type="button" class="hold hold--${tone}" data-hold data-duration="${duration}" data-holding-label="${escapeHtml(holdingLabel)}" data-done-label="Pronto">
  <span class="hold__fill" aria-hidden="true"></span>
  <span class="hold__label">${escapeHtml(label)}</span>
  <span class="hold__sr" role="status"></span>
</button>`,
    css: `.hold {
  position: relative;
  isolation: isolate;
  display: inline-flex;
  box-sizing: border-box;
  height: 40px;
  min-width: 176px;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  padding: 0 16px;
  border: 1px solid;
  border-radius: 14px;
  background: transparent;
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  outline: none;
}
@media (pointer: coarse) { .hold { height: 44px; } }
.hold--danger { border-color: color-mix(in srgb, var(--color-error) 40%, transparent); color: var(--color-error); }
.hold--primary { border-color: color-mix(in srgb, var(--color-primary) 40%, transparent); color: var(--color-primary-emphasis); }
.hold:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.hold:disabled { pointer-events: none; opacity: 0.5; }
.hold__fill {
  position: absolute;
  inset: 0 auto 0 0;
  z-index: -1;
  width: 0;
  opacity: 0.25;
}
.hold--danger .hold__fill { background: var(--color-error); }
.hold--primary .hold__fill { background: var(--color-primary); }
${srOnlyCss('.hold__sr')}
/* O preenchimento é a própria interação (mostra quanto falta segurar): continua com movimento reduzido. */
@media (prefers-reduced-motion: reduce) {
  .hold { transition: none; }
}`,
    js: `// Botão de segurar: o preenchimento corre enquanto segura; no fim, confirma uma vez (sem biblioteca).
(() => {
  const options = {
    onConfirm: (root) => {}, // a ação que pede a confirmação
    doneFor: 1500, // ms mostrando "Pronto" antes de voltar ao começo
  }

  function hold(root) {
    const fill = root.querySelector('.hold__fill')
    const label = root.querySelector('.hold__label')
    const status = root.querySelector('[role="status"]')
    const rest = label.textContent
    const duration = Number(root.dataset.duration) || 1200
    let state = 'idle'
    let progress = 0
    let raf = 0

    const paint = () => (fill.style.width = progress * 100 + '%')
    function set(next) {
      state = next
      const text = next === 'done' ? root.dataset.doneLabel : next === 'holding' ? root.dataset.holdingLabel : ''
      label.textContent = text || rest
      status.textContent = text
    }

    function begin() {
      if (root.disabled || state === 'holding') return
      set('holding')
      cancelAnimationFrame(raf)
      const start = performance.now()
      const from = progress >= 1 ? 0 : progress
      const tick = (now) => {
        progress = Math.min(1, from + (now - start) / duration)
        paint()
        if (progress >= 1) {
          set('done')
          options.onConfirm(root)
          setTimeout(() => {
            if (state !== 'done') return
            progress = 0
            paint()
            set('idle')
          }, options.doneFor)
          return
        }
        raf = requestAnimationFrame(tick)
      }
      raf = requestAnimationFrame(tick)
    }
    function release() {
      if (state !== 'holding') return
      cancelAnimationFrame(raf)
      set('idle')
      // Volta mais rápido do que encheu.
      const t0 = performance.now()
      const p0 = progress
      const drain = (now) => {
        if (state !== 'idle') return
        progress = Math.max(0, p0 - (now - t0) / (duration / 3))
        paint()
        if (progress > 0) raf = requestAnimationFrame(drain)
      }
      raf = requestAnimationFrame(drain)
    }

    root.addEventListener('pointerdown', (e) => {
      root.setPointerCapture(e.pointerId)
      begin()
    })
    root.addEventListener('pointerup', release)
    root.addEventListener('pointercancel', release)
    root.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
        e.preventDefault()
        begin()
      } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault()
    })
    root.addEventListener('keyup', (e) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault()
        release()
      }
    })
    root.addEventListener('blur', release)
    root.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  document.querySelectorAll('[data-hold]').forEach(hold)
})()
`,
  }
}

export default port
