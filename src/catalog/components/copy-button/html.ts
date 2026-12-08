import { Cancel01Icon, Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Botão de copiar em HTML, CSS e JavaScript puro (porte de button/CopyButton.tsx): copia o texto de
 * data-copy-value, troca o ícone por um visto (ou um X, se a área de transferência recusar), avisa
 * por uma região aria-live e volta ao normal depois de 1,6 s. Só ícone, o nome vem do aria-label.
 */
const port: VanillaPort = (p) => {
  const value = String(p.value ?? 'bun add motion')
  const showLabel = p.showLabel !== false
  const variant = p.variant === 'ghost' ? 'ghost' : 'secondary'
  const size = p.size === 'sm' ? 'sm' : 'md'
  return {
    html: `<div class="copy-demo">
  <code class="copy-demo__code">${escapeHtml(value)}</code>
  <button type="button" class="copy-button copy-button--${variant} copy-button--${size}${showLabel ? ' copy-button--label' : ''}" data-copy-button data-copy-value="${escapeHtml(value)}"${showLabel ? '' : ' aria-label="Copiar"'}>
    <span class="copy-button__icons" aria-hidden="true">
      <span data-copy-icon="idle">${iconSvg(Copy01Icon)}</span>
      <span data-copy-icon="copied" hidden>${iconSvg(Tick02Icon)}</span>
      <span data-copy-icon="failed" hidden>${iconSvg(Cancel01Icon)}</span>
    </span>${showLabel ? '\n    <span data-copy-text>Copiar</span>' : ''}
    <span class="copy-button__sr" aria-live="polite"></span>
  </button>
</div>`,
    css: `.copy-demo {
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 4px 4px 4px 12px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}
.copy-demo__code {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 14px/20px ui-monospace, SFMono-Regular, Menlo, monospace;
  color: var(--color-fg-muted);
}
.copy-button {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 12px;
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  transition: color 150ms, background-color 150ms, border-color 150ms;
}
.copy-button--md { height: 32px; width: 32px; }
.copy-button--sm { height: 28px; width: 28px; font-size: 12px; line-height: 16px; }
.copy-button--label.copy-button--md { width: auto; padding: 0 10px; }
.copy-button--label.copy-button--sm { width: auto; padding: 0 8px; }
.copy-button--ghost { background: transparent; color: var(--color-fg-muted); }
.copy-button--ghost:hover { background: var(--color-muted); color: var(--color-fg); }
.copy-button--secondary { border-color: var(--color-border); background: var(--color-secondary); color: var(--color-secondary-fg); }
.copy-button--secondary:hover { background: var(--color-secondary-hover); }
.copy-button[data-status='copied'] { color: var(--color-success); }
.copy-button[data-status='failed'] { color: var(--color-error); }
.copy-button:focus-visible {
  outline: 2px solid var(--color-ring);
  outline-offset: 2px;
}
.copy-button__icons {
  position: relative;
  display: grid;
  width: 14px;
  height: 14px;
  place-items: center;
}
.copy-button__icons > span {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}
.copy-button__icons > span[hidden] { display: none; }
.copy-button__icons svg { width: 14px; height: 14px; }
.copy-button[data-changed] .copy-button__icons > span:not([hidden]) {
  animation: copy-button-in 160ms cubic-bezier(0.2, 0, 0, 1);
}
@keyframes copy-button-in {
  from { opacity: 0; transform: scale(0.6); filter: blur(2px); }
}
${srOnlyCss('.copy-button__sr')}
@media (prefers-reduced-motion: reduce) {
  .copy-button { transition: none; }
  .copy-button[data-changed] .copy-button__icons > span:not([hidden]) { animation: none; }
}`,
    js: `// Botão de copiar: copia o texto de data-copy-value e confirma (sem biblioteca).
(() => {
  const options = {
    resetAfter: 1600, // ms até voltar ao ícone de copiar
    label: 'Copiar',
    texts: { copied: 'Copiado', failed: 'Falhou' },
    announce: { copied: 'Copiado para a área de transferência', failed: 'Não foi possível copiar' },
  }

  function copyButton(button) {
    const text = button.querySelector('[data-copy-text]')
    const live = button.querySelector('[aria-live]')
    let timer = 0

    function show(status) {
      button.dataset.changed = ''
      if (status === 'idle') delete button.dataset.status
      else button.dataset.status = status
      button.querySelectorAll('[data-copy-icon]').forEach((icon) => (icon.hidden = icon.dataset.copyIcon !== status))
      if (text) text.textContent = status === 'idle' ? options.label : options.texts[status]
      live.textContent = status === 'idle' ? '' : options.announce[status]
    }

    button.addEventListener('click', async () => {
      let ok = true
      try {
        await navigator.clipboard.writeText(button.dataset.copyValue ?? '')
      } catch {
        ok = false
      }
      show(ok ? 'copied' : 'failed')
      button.dispatchEvent(new CustomEvent('copy-button:copied', { bubbles: true, detail: { ok } }))
      clearTimeout(timer)
      timer = setTimeout(() => show('idle'), options.resetAfter)
    })
  }

  document.querySelectorAll('[data-copy-button]').forEach(copyButton)
})()
`,
  }
}

export default port
