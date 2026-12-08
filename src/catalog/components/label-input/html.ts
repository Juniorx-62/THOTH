import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Rótulo flutuante em HTML, CSS e JavaScript puro (porte de label-input/LabelInput.tsx): o rótulo é um
 * <label> de verdade que começa dentro da caixa e sobe para a borda com o campo em foco ou preenchido (só
 * CSS, por :placeholder-shown). O script liga rótulo, texto de apoio e erro ao campo com ids gerados, e o
 * erro é anunciado (role="alert").
 */
const text = (v: unknown, fallback: string) => (typeof v === 'string' ? v : fallback)

const port: VanillaPort = (p) => {
  const label = text(p.label, 'E-mail').trim() || 'E-mail'
  const initial = text(p.initial, '')
  const hint = text(p.hint, 'Usamos só para enviar o recibo.').trim()
  const error = text(p.error, '').trim()
  const type = p.type === 'text' || p.type === 'password' ? p.type : 'email'
  const disabled = p.disabled === true
  const note = error || hint
  return {
    html: `<div class="float-demo">
  <div class="float-field${error ? ' float-field--error' : ''}" data-label-input>
    <div class="float-field__box">
      <input class="float-field__input" type="${type}" name="${type === 'password' ? 'senha' : type === 'email' ? 'email' : 'texto'}" value="${escapeHtml(initial)}" placeholder=" "${type === 'email' ? ' autocomplete="email"' : type === 'password' ? ' autocomplete="current-password"' : ''}${error ? ' aria-invalid="true"' : ''}${disabled ? ' disabled' : ''}>
      <label class="float-field__label">${escapeHtml(label)}</label>
    </div>${note ? `\n    <p class="float-field__note"${error ? ' role="alert"' : ''}>${escapeHtml(note)}</p>` : ''}
  </div>
</div>`,
    css: `.float-demo { box-sizing: border-box; width: min(384px, 100%); font-family: system-ui, sans-serif; }
.float-field { display: flex; width: 100%; flex-direction: column; gap: 6px; }
.float-field__box { position: relative; }
.float-field__input {
  box-sizing: border-box;
  width: 100%;
  height: 56px;
  padding: 20px 12px 4px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: 400 16px/24px system-ui, sans-serif;
  outline: none;
  transition: border-color 150ms, box-shadow 150ms;
}
.float-field__input:hover { border-color: var(--color-border-strong); }
.float-field__input:focus { border-color: var(--color-primary); box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent); }
.float-field__input:disabled { cursor: not-allowed; opacity: 0.5; }
.float-field--error .float-field__input,
.float-field--error .float-field__input:hover { border-color: var(--color-error); }
.float-field--error .float-field__input:focus { border-color: var(--color-primary); }
.float-field__label {
  position: absolute;
  top: 50%;
  left: 12px;
  font-size: 16px;
  line-height: 24px;
  color: var(--color-fg-subtle);
  pointer-events: none;
  transform: translateY(-50%);
  transform-origin: left;
  transition: transform 150ms;
}
.float-field__input:focus + .float-field__label,
.float-field__input:not(:placeholder-shown) + .float-field__label { transform: translateY(calc(-50% - 1.35rem)) scale(0.75); }
.float-field--error .float-field__label { color: var(--color-error); }
.float-field__note { margin: 0; padding: 0 4px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.float-field--error .float-field__note { color: var(--color-error); }
@media (prefers-reduced-motion: reduce) {
  .float-field__input, .float-field__label { transition: none; }
}`,
    js: `// Rótulo flutuante: liga o rótulo, o texto de apoio e o erro ao campo, com ids gerados (sem biblioteca).
(() => {
  const options = {
    onInput: (value, root) => {}, // o texto a cada mudança
  }
  let uid = 0

  function labelInput(root) {
    const input = root.querySelector('.float-field__input')
    const label = root.querySelector('.float-field__label')
    const note = root.querySelector('.float-field__note')
    const id = ++uid
    input.id ||= 'label-input-' + id
    label.htmlFor = input.id
    if (note) {
      note.id ||= 'label-input-note-' + id
      input.setAttribute('aria-describedby', note.id)
    }
    input.addEventListener('input', () => options.onInput(input.value, root))
  }

  document.querySelectorAll('[data-label-input]').forEach(labelInput)
})()
`,
  }
}

export default port
