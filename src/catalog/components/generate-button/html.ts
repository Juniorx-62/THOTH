import type { VanillaPort } from '../../types'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Botão de gerar em HTML, CSS e JavaScript puro (porte de generate-button/GenerateButton.tsx): passa por
 * pronto, gerando e concluído. Enquanto gera, fica marcado como ocupado (aria-busy), pulsa e vira Cancelar
 * (se puder cancelar), sem tirar o foco dele; o começo e o fim são anunciados numa região de aviso.
 */
const SPARKLE =
  '<svg class="generate__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8zM19 14l.9 2.6L22.5 17.5l-2.6.9L19 21l-.9-2.6-2.6-.9 2.6-.9z" /></svg>'

const text = (v: unknown, fallback: string) => (typeof v === 'string' && v.trim() ? v : fallback)

const port: VanillaPort = (p) => {
  const idleLabel = text(p.idleLabel, 'Gerar resumo')
  const generatingLabel = text(p.generatingLabel, 'Gerando…')
  const doneLabel = text(p.doneLabel, 'Gerar de novo')
  const raw = Number(p.duration)
  // O ritmo de transição do THOTH (150 ms) também chega como duration: abaixo do mínimo do controle, usa o padrão.
  const duration = Number.isFinite(raw) && raw >= 500 ? Math.min(8000, Math.round(raw)) : 2500
  const size = ['sm', 'md', 'lg'].includes(String(p.size)) ? String(p.size) : 'md'
  const cancelable = p.cancelable !== false
  const disabled = p.disabled === true
  return {
    html: `<div class="generate-demo">
  <div class="generate" data-generate data-duration="${duration}" data-idle-label="${escapeHtml(idleLabel)}" data-generating-label="${escapeHtml(generatingLabel)}" data-done-label="${escapeHtml(doneLabel)}" data-subject="O resumo"${cancelable ? ' data-cancelable' : ''}>
    <button type="button" class="generate__button generate__button--${size}"${disabled ? ' disabled' : ''}>
      <span class="generate__inner">${SPARKLE}<span class="generate__label">${escapeHtml(idleLabel)}</span></span>
    </button>
    <span class="generate__sr" aria-live="polite"></span>
  </div>
  <p class="generate-demo__result" data-generate-result></p>
</div>`,
    css: `.generate-demo {
  display: flex;
  box-sizing: border-box;
  width: min(384px, 100%);
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.generate-demo__result { min-height: 20px; margin: 0; font-size: 14px; line-height: 20px; text-align: center; color: var(--color-fg-muted); }
.generate { display: inline-flex; flex-direction: column; gap: 6px; }
.generate__button {
  position: relative;
  display: inline-flex;
  box-sizing: border-box;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow: hidden;
  border: 1px solid transparent;
  border-radius: 14px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 150ms;
}
.generate__button:hover:not(:disabled):not([aria-busy]) { background: var(--color-primary-hover); }
.generate__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.generate__button:disabled { opacity: 0.5; cursor: not-allowed; }
.generate__button--sm { height: 32px; padding: 0 12px; }
.generate__button--md { height: 40px; padding: 0 16px; }
.generate__button--lg { height: 48px; padding: 0 20px; font-size: 16px; line-height: 24px; }
@media (pointer: coarse) { .generate__button { min-height: 44px; } }
.generate__button[aria-busy='true'] {
  border-color: var(--color-border);
  background: var(--color-muted);
  color: var(--color-fg);
  animation: generate-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.generate__button[aria-busy='true'] .generate__icon { animation: generate-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
.generate__inner { position: relative; display: inline-flex; align-items: center; gap: 8px; }
.generate__icon { width: 16px; height: 16px; flex-shrink: 0; }
@keyframes generate-pulse { 50% { opacity: 0.5; } }
${srOnlyCss('.generate__sr')}
@media (prefers-reduced-motion: reduce) {
  .generate__button { transition: none; }
  .generate__button[aria-busy='true'],
  .generate__button[aria-busy='true'] .generate__icon { animation: none; }
}`,
    js: `// Botão de gerar: pronto, gerando (com Cancelar) e concluído, com aviso para leitores de tela (sem biblioteca).
(() => {
  const options = {
    // O trabalho demorado. Chame done() ao terminar; devolva uma função que interrompe (usada no Cancelar).
    work: (done, root) => {
      const timer = setTimeout(done, Number(root.dataset.duration) || 2500)
      return () => clearTimeout(timer)
    },
    result: 'Resumo: três pontos principais, um prazo e um responsável.', // texto mostrado ao concluir
    onDone: (root) => {},
  }

  function generate(root) {
    const button = root.querySelector('.generate__button')
    const label = button.querySelector('.generate__label')
    const live = root.querySelector('[aria-live]')
    const result = root.parentElement.querySelector('[data-generate-result]')
    const cancelable = root.hasAttribute('data-cancelable')
    const d = root.dataset
    let status = 'idle'
    let stop = null

    function set(next) {
      status = next
      const generating = next === 'generating'
      label.textContent = generating ? (cancelable ? 'Cancelar' : d.generatingLabel) : next === 'done' ? d.doneLabel : d.idleLabel
      if (generating) button.setAttribute('aria-busy', 'true')
      else button.removeAttribute('aria-busy')
      live.textContent = generating ? d.generatingLabel : next === 'done' ? d.subject + ' está pronto.' : ''
      if (result) result.textContent = next === 'done' ? options.result : ''
    }

    button.addEventListener('click', () => {
      if (status === 'generating') {
        if (!cancelable) return // sem cancelamento, o clique durante o trabalho não faz nada
        stop?.()
        stop = null
        set('idle')
        return
      }
      set('generating')
      stop = options.work(() => {
        stop = null
        if (status !== 'generating') return
        set('done')
        options.onDone(root)
      }, root)
    })
  }

  document.querySelectorAll('[data-generate]').forEach(generate)
})()
`,
  }
}

export default port
