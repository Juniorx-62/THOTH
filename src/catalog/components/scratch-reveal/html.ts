import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Raspadinha em HTML, CSS e JavaScript puro (porte de scratch-reveal/ScratchReveal.tsx): o conteúdo fica sob
 * uma película prateada desenhada num <canvas> (API 2D, devicePixelRatio até 2) que se raspa com o mouse ou o
 * dedo. Quando a parte raspada passa do limite, o resto esmaece. O botão "Revelar agora" faz o mesmo pelo
 * teclado, e o conteúdo continua no texto da página o tempo todo.
 */
const port: VanillaPort = (p) => {
  const threshold = Math.min(0.9, Math.max(0.2, Number(p.threshold ?? 0.55) || 0.55))
  const brush = Math.min(80, Math.max(16, Math.round(Number(p.brush ?? 36)) || 36))
  const hint = typeof p.hint === 'string' && p.hint.trim() ? p.hint : 'Raspe para revelar'
  return {
    html: `<div class="scratch-demo">
  <div class="scratch" role="group" aria-label="Cupom de desconto" data-scratch-reveal data-threshold="${threshold}" data-brush="${brush}">
    <div class="scratch__box">
      <div class="scratch-coupon">
        <p class="scratch-coupon__eyebrow">Seu cupom</p>
        <p class="scratch-coupon__title">20% de desconto</p>
        <p class="scratch-coupon__code">AURORA20 · válido até 30/11</p>
      </div>
      <canvas class="scratch__cover" aria-hidden="true"></canvas>
      <span class="scratch__hint" aria-hidden="true">${escapeHtml(hint)}</span>
    </div>
    <div class="scratch__bar">
      <button type="button" class="scratch__button">Revelar agora</button>
      <span class="scratch__status" role="status">O conteúdo está coberto</span>
    </div>
  </div>
</div>`,
    css: `.scratch-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.scratch { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.scratch__box {
  position: relative;
  box-sizing: border-box;
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  color: var(--color-fg);
}
.scratch__cover {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: crosshair;
  touch-action: pan-y;
  transition: opacity 500ms;
}
.scratch[data-revealed] .scratch__cover { pointer-events: none; opacity: 0; }
.scratch__hint {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
  font-size: 14px;
  font-weight: 500;
  color: color-mix(in srgb, var(--color-black) 88%, var(--color-white));
}
.scratch[data-started] .scratch__hint, .scratch[data-revealed] .scratch__hint { display: none; }
.scratch__bar { display: flex; align-items: center; gap: 12px; }
.scratch__button {
  padding: 4px 10px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-muted);
  font: 12px/16px system-ui, sans-serif;
  cursor: pointer;
  transition: border-color 150ms, color 150ms;
}
.scratch__button:hover { border-color: var(--color-border-strong); color: var(--color-fg); }
.scratch__button:focus-visible { outline: 2px solid var(--color-ring); }
.scratch__status { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.scratch-coupon { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 40px 24px; text-align: center; }
.scratch-coupon p { margin: 0; }
.scratch-coupon__eyebrow { font-size: 12px; line-height: 16px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--color-fg-subtle); }
.scratch-coupon__title { font-size: 30px; line-height: 36px; font-weight: 600; color: var(--color-fg); }
.scratch-coupon__code { font: 14px/20px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--color-fg-muted); }
@media (prefers-reduced-motion: reduce) {
  .scratch__cover, .scratch__button { transition: none; }
}`,
    js: `// Raspadinha: película em canvas que se raspa com o ponteiro, e um botão que revela tudo (sem biblioteca).
(() => {
  const options = {
    // Película prateada opaca, igual nos dois temas (o texto de baixo nunca aparece através dela).
    foil: ['#d6d9de', '#a9aeb6', '#cfd2d8'],
    stripes: '#ffffff',
    texts: { reveal: 'Revelar agora', cover: 'Cobrir de novo', covered: 'O conteúdo está coberto', revealed: 'Conteúdo revelado' },
    onReveal: (root) => {}, // uma vez, quando a película some
  }
  let uid = 0

  function scratchReveal(root) {
    const box = root.querySelector('.scratch__box')
    const canvas = root.querySelector('.scratch__cover')
    const button = root.querySelector('.scratch__button')
    const status = root.querySelector('.scratch__status')
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    const threshold = Number(root.dataset.threshold) || 0.55
    const brush = Number(root.dataset.brush) || 36
    status.id ||= 'scratch-status-' + ++uid
    root.setAttribute('aria-describedby', status.id)
    let last = null
    let done = false
    let started = false

    function paintCover() {
      const { width, height } = box.getBoundingClientRect()
      if (!width || !height) return
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.globalCompositeOperation = 'source-over'
      const foil = ctx.createLinearGradient(0, 0, width, height)
      foil.addColorStop(0, options.foil[0])
      foil.addColorStop(0.5, options.foil[1])
      foil.addColorStop(1, options.foil[2])
      ctx.fillStyle = foil
      ctx.fillRect(0, 0, width, height)
      ctx.globalAlpha = 0.22
      ctx.fillStyle = options.stripes
      for (let x = -height; x < width; x += 14) {
        ctx.beginPath()
        ctx.moveTo(x, height)
        ctx.lineTo(x + height, 0)
        ctx.lineTo(x + height + 6, 0)
        ctx.lineTo(x + 6, height)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.setTransform(1, 0, 0, 1, 0, 0)
    }
    function setStarted(on) {
      started = on
      if (on) root.dataset.started = ''
      else delete root.dataset.started
    }
    function finish() {
      if (done) return
      done = true
      root.dataset.revealed = ''
      button.textContent = options.texts.cover
      status.textContent = options.texts.revealed
      options.onReveal(root)
    }
    function reset() {
      done = false
      last = null
      delete root.dataset.revealed
      setStarted(false)
      button.textContent = options.texts.reveal
      status.textContent = options.texts.covered
      paintCover()
    }
    // Uma grade grossa basta: um a cada 16 pixels do canal alfa.
    function measure() {
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
      let clear = 0
      let total = 0
      for (let i = 3; i < data.length; i += 64) {
        total++
        if (data[i] === 0) clear++
      }
      if (total && clear / total >= threshold) finish()
    }
    function scratch(e) {
      if (done) return
      const rect = canvas.getBoundingClientRect()
      const dpr = canvas.width / rect.width
      const x = (e.clientX - rect.left) * dpr
      const y = (e.clientY - rect.top) * dpr
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = brush * dpr
      ctx.beginPath()
      const from = last ?? { x, y }
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(x, y)
      ctx.stroke()
      last = { x, y }
      if (!started) setStarted(true)
    }

    canvas.addEventListener('pointerdown', (e) => {
      canvas.setPointerCapture(e.pointerId)
      last = null
      scratch(e)
    })
    canvas.addEventListener('pointermove', (e) => {
      if (e.buttons) scratch(e)
    })
    canvas.addEventListener('pointerup', () => {
      last = null
      measure()
    })
    canvas.addEventListener('pointercancel', () => (last = null))
    button.addEventListener('click', () => (done ? reset() : finish()))
    // Repintar apaga o que foi raspado: só quando a largura muda e nada foi raspado ainda.
    let size = box.getBoundingClientRect().width
    new ResizeObserver(([entry]) => {
      const w = entry.contentRect.width
      if (w !== size && !done && !started) paintCover()
      size = w
    }).observe(box)
    paintCover()
  }

  document.querySelectorAll('[data-scratch-reveal]').forEach(scratchReveal)
})()
`,
  }
}

export default port
