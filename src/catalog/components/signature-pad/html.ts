import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Campo de assinatura em HTML, CSS e JavaScript puro (porte de signature-pad/SignaturePad.tsx): desenha num
 * <canvas> com a API 2D, nítido em telas densas (devicePixelRatio) e acompanhando a largura da caixa. O canvas
 * é só a imagem (role="img"); quem não usa ponteiro assina pelo botão "Digitar o nome", um campo de texto comum.
 */
const port: VanillaPort = (p) => {
  const label = typeof p.label === 'string' && p.label.trim() ? p.label : 'Assinatura'
  const height = Math.min(280, Math.max(100, Math.round(Number(p.height ?? 160)) || 160))
  const allowTyped = p.allowTyped !== false
  const disabled = p.disabled === true
  const off = disabled ? ' disabled' : ''
  return {
    html: `<div class="sig-demo">
  <div class="sig${disabled ? ' sig--disabled' : ''}" data-signature-pad data-height="${height}">
    <div class="sig__head">
      <span class="sig__label">${escapeHtml(label)}</span>
      <div class="sig__tools">${allowTyped ? `\n        <button type="button" class="sig__button" data-sig-mode${off}>Digitar o nome</button>` : ''}
        <button type="button" class="sig__button" data-sig-clear disabled>Limpar</button>
      </div>
    </div>
    <div class="sig__draw" data-sig-draw>
      <canvas class="sig__canvas" role="img" aria-description="Área para desenhar a assinatura.${allowTyped ? ' Para assinar sem desenhar, use o botão Digitar o nome.' : ''}" style="height: ${height}px"></canvas>
      <span class="sig__hint" aria-hidden="true">Assine aqui</span>
      <span class="sig__line" aria-hidden="true"></span>
    </div>${
      allowTyped
        ? `
    <div class="sig__type" data-sig-type hidden>
      <input class="sig__input" type="text" placeholder="Digite seu nome completo"${off}>
      <p class="sig__preview" aria-hidden="true" style="height: ${height - 56}px"><span class="sig__empty">Prévia da assinatura</span></p>
    </div>`
        : ''
    }
  </div>
  <p class="sig-demo__status" aria-live="polite" data-sig-status>Nenhuma assinatura ainda.</p>
</div>`,
    css: `.sig-demo { display: flex; box-sizing: border-box; width: min(384px, 100%); flex-direction: column; gap: 8px; font-family: system-ui, sans-serif; }
.sig-demo__status { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.sig { display: flex; width: 100%; flex-direction: column; gap: 8px; }
.sig__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.sig__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.sig__tools { display: flex; gap: 4px; }
.sig__button {
  padding: 4px 8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-subtle);
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.sig__button:hover:not(:disabled) { background: var(--color-muted); color: var(--color-fg); }
.sig__button:focus-visible { outline: 2px solid var(--color-ring); }
.sig__button:disabled { opacity: 0.4; cursor: default; }
@media (pointer: coarse) { .sig__button { min-height: 44px; } }
.sig__draw {
  position: relative;
  overflow: hidden;
  border: 1px dashed var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-fg);
}
.sig__draw[hidden], .sig__type[hidden], .sig__hint[hidden] { display: none; }
.sig--disabled .sig__draw { opacity: 0.5; }
.sig__canvas { display: block; width: 100%; touch-action: none; cursor: crosshair; }
.sig--disabled .sig__canvas { cursor: default; }
.sig__hint { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; font-size: 14px; color: var(--color-fg-subtle); }
.sig__line { position: absolute; right: 16px; bottom: 32px; left: 16px; height: 1px; pointer-events: none; background: var(--color-border); }
.sig__type { display: flex; flex-direction: column; gap: 8px; }
.sig__input {
  box-sizing: border-box;
  height: 44px;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: 16px system-ui, sans-serif;
  outline: none;
}
.sig__input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent); }
.sig__input::placeholder { color: var(--color-fg-subtle); }
.sig__preview {
  display: grid;
  margin: 0;
  place-items: center;
  overflow: hidden;
  border: 1px dashed var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: italic 30px/36px cursive;
}
.sig__empty { font: normal 14px/20px system-ui, sans-serif; color: var(--color-fg-subtle); }
@media (prefers-reduced-motion: reduce) {
  .sig__button { transition: none; }
}`,
    js: `// Campo de assinatura: desenhe no canvas ou digite o nome (sem biblioteca).
(() => {
  const options = {
    lineWidth: 2.5,
    texts: { drawn: 'Assinatura desenhada', empty: 'Área para desenhar a assinatura.', typedHint: ' Para assinar sem desenhar, use o botão Digitar o nome.' },
    status: { none: 'Nenhuma assinatura ainda.', drawn: 'Assinatura desenhada pronta para enviar.', typed: 'Assinatura digitada pronta para enviar.' },
    // PNG em data URL quando desenhada, "texto:Nome" quando digitada, null quando limpa.
    onChange: (value, root) => {},
  }
  let uid = 0

  function signaturePad(root) {
    const label = root.querySelector('.sig__label')
    const canvas = root.querySelector('.sig__canvas')
    const draw = root.querySelector('[data-sig-draw]')
    const hint = root.querySelector('.sig__hint')
    const type = root.querySelector('[data-sig-type]')
    const input = root.querySelector('.sig__input')
    const preview = root.querySelector('.sig__preview')
    const modeButton = root.querySelector('[data-sig-mode]')
    const clearButton = root.querySelector('[data-sig-clear]')
    const status = root.parentElement.querySelector('[data-sig-status]')
    const disabled = root.classList.contains('sig--disabled')
    const height = Number(root.dataset.height) || 160
    const ctx = canvas.getContext('2d')
    label.id ||= 'sig-label-' + ++uid
    canvas.setAttribute('aria-labelledby', label.id)
    if (input) input.setAttribute('aria-labelledby', label.id)
    let mode = 'draw'
    let inked = false
    let last = null

    function emit(value) {
      if (status) status.textContent = value ? (value.startsWith('texto:') ? options.status.typed : options.status.drawn) : options.status.none
      options.onChange(value, root)
    }
    function sync() {
      hint.hidden = inked
      canvas.setAttribute('aria-description', inked ? options.texts.drawn : options.texts.empty + (modeButton ? options.texts.typedHint : ''))
      clearButton.disabled = disabled || (mode === 'draw' ? !inked : !input.value)
    }
    // Bitmap nítido em telas densas, acompanhando a largura da caixa (redimensionar apaga, como no React).
    function fit() {
      const dpr = window.devicePixelRatio || 1
      const width = canvas.getBoundingClientRect().width
      if (!width) return
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineWidth = options.lineWidth
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      inked = false
      sync()
    }
    function point(e) {
      const r = canvas.getBoundingClientRect()
      // Dividido pela escala: num contêiner reduzido, o pixel da tela não é o do elemento.
      const k = r.width / (canvas.offsetWidth || r.width) || 1
      return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }
    }
    function up() {
      if (!last) return
      last = null
      emit(canvas.toDataURL('image/png'))
    }
    function clear() {
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.restore()
      inked = false
      if (input) {
        input.value = ''
        renderPreview()
      }
      sync()
      emit(null)
    }
    function renderPreview() {
      preview.textContent = ''
      if (input.value) preview.textContent = input.value
      else {
        const empty = document.createElement('span')
        empty.className = 'sig__empty'
        empty.textContent = 'Prévia da assinatura'
        preview.append(empty)
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      if (disabled) return
      canvas.setPointerCapture(e.pointerId)
      last = point(e)
    })
    canvas.addEventListener('pointermove', (e) => {
      if (!last) return
      const p = point(e)
      ctx.strokeStyle = getComputedStyle(canvas).color
      ctx.beginPath()
      ctx.moveTo(last.x, last.y)
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
      last = p
      if (!inked) {
        inked = true
        sync()
      }
    })
    canvas.addEventListener('pointerup', up)
    canvas.addEventListener('pointercancel', up)
    clearButton.addEventListener('click', clear)
    modeButton?.addEventListener('click', () => {
      clear()
      mode = mode === 'draw' ? 'type' : 'draw'
      draw.hidden = mode !== 'draw'
      type.hidden = mode !== 'type'
      modeButton.textContent = mode === 'draw' ? 'Digitar o nome' : 'Desenhar'
      if (mode === 'draw') fit()
      sync()
    })
    input?.addEventListener('input', () => {
      renderPreview()
      sync()
      emit(input.value ? 'texto:' + input.value : null)
    })
    new ResizeObserver(() => {
      if (mode === 'draw') fit()
    }).observe(canvas)
    fit()
  }

  document.querySelectorAll('[data-signature-pad]').forEach(signaturePad)
})()
`,
  }
}

export default port
