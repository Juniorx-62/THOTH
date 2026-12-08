import { AlertCircleIcon, Cancel01Icon, PencilEdit01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Texto editável em HTML, CSS e JavaScript puro (porte de editable/Editable.tsx): o texto vira campo no
 * lugar. Clique nele, ou foque e pressione Enter, para editar; Enter salva e Esc cancela (Ctrl+Enter, ⌘+Enter
 * no Mac, salva várias linhas). Valida antes de salvar, salva ao sair do campo (se ligado) e devolve o foco
 * ao texto quando a edição termina pelo teclado ou pelos botões.
 */
const NAME = 'Campanha de Dia dos Pais'
const DESCRIPTION = 'Peças para Instagram e e-mail marketing.\nEntrega das artes até 07/08.'

const port: VanillaPort = (p) => {
  const multiline = p.multiline === true
  const size = ['sm', 'md', 'lg'].includes(String(p.size)) ? String(p.size) : 'lg'
  const showLabel = p.showLabel === true
  const disabled = p.disabled === true
  const actions = p.showActions === true || multiline
  const value = p.empty === true ? '' : multiline ? DESCRIPTION : NAME
  const label = multiline ? 'Descrição' : 'Nome do projeto'
  const placeholder = multiline ? 'Adicionar uma descrição' : 'Dê um nome ao projeto'
  const field = multiline
    ? '<textarea class="editable__field" rows="2"></textarea>'
    : '<input type="text" class="editable__field" maxlength="60" enterkeyhint="done">'
  return {
    html: `<div class="editable-demo">
  <span class="editable-demo__eyebrow">Projeto · Marketing</span>
  <div class="editable editable--${size}" data-editable data-label="${label}" data-placeholder="${placeholder}"${multiline ? ' data-multiline' : ''}${p.validate !== false ? ` data-validate="${multiline ? 'description' : 'name'}"` : ''}${p.submitOnBlur !== false ? ' data-submit-on-blur' : ''}>${showLabel ? `\n    <span class="editable__caption" data-editable-caption>${label}</span>` : ''}
    <button type="button" class="editable__view" aria-label="${escapeHtml(`${label}: ${value || 'vazio'}. Editar`)}"${disabled ? ' disabled' : ''}>
      <span class="editable__text${value ? '' : ' editable__text--empty'}">${escapeHtml(value || placeholder)}</span>${disabled ? '' : iconSvg(PencilEdit01Icon, 'editable__pencil')}
    </button>
    <div class="editable__edit" hidden>
      <label class="${showLabel ? 'editable__caption' : 'editable__sr'}">${label}</label>
      ${field}
      <p class="editable__error" hidden>${iconSvg(AlertCircleIcon)}<span></span></p>
      <div class="editable__bar">
        <p class="editable__hint">${multiline ? 'Ctrl+Enter salva' : 'Enter salva'} · Esc cancela</p>${
          actions
            ? `
        <div class="editable__actions">
          <button type="button" class="editable__button editable__button--ghost" data-editable-cancel>${iconSvg(Cancel01Icon)} Cancelar</button>
          <button type="button" class="editable__button editable__button--primary" data-editable-save>${iconSvg(Tick02Icon)} Salvar</button>
        </div>`
            : ''
        }
      </div>
    </div>
    <span class="editable__sr" aria-live="polite"></span>
  </div>
  <p class="editable-demo__note" data-editable-note>Clique no texto, ou use Tab e Enter, para editar.</p>
</div>`,
    css: `.editable-demo {
  display: flex;
  box-sizing: border-box;
  width: min(420px, 100%);
  flex-direction: column;
  gap: 12px;
  padding: 16px 20px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  font-family: system-ui, sans-serif;
}
.editable-demo__eyebrow { font: 500 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0.06em; text-transform: uppercase; color: var(--color-fg-subtle); }
.editable-demo__note { margin: 0; padding-top: 12px; border-top: 1px solid var(--color-border); font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.editable { display: flex; min-width: 0; flex-direction: column; gap: 4px; }
.editable__caption { font-size: 12px; line-height: 16px; font-weight: 500; color: var(--color-fg-muted); }
.editable__caption[hidden] { display: none; }
.editable--sm { font-size: 14px; line-height: 20px; }
.editable--md { font-size: 16px; line-height: 24px; }
.editable--lg { font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -0.01em; }
.editable__view {
  display: flex;
  box-sizing: border-box;
  width: calc(100% + 16px);
  min-width: 0;
  margin: 0 -8px;
  padding: 4px 8px;
  align-items: flex-start;
  gap: 8px;
  border: 1px solid transparent;
  border-radius: 12px;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: text;
  transition: background-color 150ms;
}
.editable__view:hover:not(:disabled) { background: var(--color-muted); }
.editable__view:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 0; }
.editable__view:disabled { opacity: 0.6; cursor: not-allowed; }
.editable__view[hidden], .editable__edit[hidden] { display: none; }
.editable__text { min-width: 0; flex: 1; overflow-wrap: anywhere; color: var(--color-fg); }
.editable[data-multiline] .editable__text { white-space: pre-wrap; }
.editable__text--empty { font-style: italic; color: var(--color-fg-subtle); }
.editable__pencil { width: 14px; height: 14px; margin-top: 4px; flex-shrink: 0; color: var(--color-fg-subtle); opacity: 0; transition: opacity 150ms; }
.editable--lg .editable__pencil { width: 16px; height: 16px; margin-top: 6px; }
.editable__view:hover .editable__pencil,
.editable__view:focus-visible .editable__pencil { opacity: 1; }
@media (pointer: coarse) { .editable__pencil { opacity: 1; } }
.editable__edit { display: flex; flex-direction: column; gap: 6px; }
.editable__field {
  box-sizing: border-box;
  width: calc(100% + 16px);
  min-width: 0;
  margin: 0 -8px;
  padding: 4px 8px;
  border: 1px solid var(--color-primary);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: inherit;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent);
  outline: none;
}
textarea.editable__field { resize: none; overflow: hidden; }
.editable__field::placeholder { color: var(--color-fg-subtle); }
.editable__field[aria-invalid='true'] { border-color: var(--color-error); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-error) 20%, transparent); }
@media (pointer: coarse) { .editable--sm .editable__field, .editable--sm .editable__view { font-size: 16px; line-height: 24px; } }
.editable__error { display: flex; margin: 0; align-items: flex-start; gap: 6px; font: 400 12px/16px system-ui, sans-serif; letter-spacing: 0; color: var(--color-error); }
.editable__error[hidden] { display: none; }
.editable__error svg { width: 14px; height: 14px; margin-top: 1px; flex-shrink: 0; }
.editable__bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
.editable__hint { margin: 0; font: 400 12px/16px system-ui, sans-serif; letter-spacing: 0; color: var(--color-fg-subtle); }
.editable__actions { display: flex; align-items: center; gap: 6px; }
.editable__button {
  display: inline-flex;
  height: 28px;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  font: 500 12px/16px system-ui, sans-serif;
  letter-spacing: 0;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.editable__button svg { width: 14px; height: 14px; }
.editable__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.editable__button--ghost { background: transparent; color: var(--color-fg-muted); }
.editable__button--ghost:hover { background: var(--color-muted); color: var(--color-fg); }
.editable__button--primary { background: var(--color-primary); color: var(--color-primary-fg); }
.editable__button--primary:hover { background: var(--color-primary-hover); }
${srOnlyCss('.editable__sr')}
@media (prefers-reduced-motion: reduce) {
  .editable__view, .editable__pencil, .editable__button { transition: none; }
}`,
    js: `// Texto editável: vira campo no lugar; Enter salva, Esc cancela (sem biblioteca).
(() => {
  const options = {
    // Devolvem a mensagem que impede salvar, ou nada quando o texto está bom (data-validate escolhe).
    validate: {
      name: (v) => (!v ? 'O nome não pode ficar vazio.' : v.length < 3 ? 'Use pelo menos 3 letras no nome.' : undefined),
      description: (v) => (v.length > 280 ? 'Use no máximo 280 caracteres. Agora são ' + v.length + '.' : undefined),
    },
    onChange: (value, root) => {}, // o texto salvo
  }
  let uid = 0
  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

  function editable(root) {
    const view = root.querySelector('.editable__view')
    const text = view.querySelector('.editable__text')
    const edit = root.querySelector('.editable__edit')
    const field = edit.querySelector('.editable__field')
    const fieldLabel = edit.querySelector('label')
    const error = edit.querySelector('.editable__error')
    const errorText = error.querySelector('span')
    const hint = edit.querySelector('.editable__hint')
    const caption = root.querySelector('[data-editable-caption]')
    const live = root.querySelector('[aria-live]')
    const note = root.parentElement.querySelector('[data-editable-note]')
    const multiline = root.hasAttribute('data-multiline')
    const check = options.validate[root.dataset.validate] ?? (() => undefined)
    const id = ++uid
    field.id = 'editable-field-' + id
    fieldLabel.htmlFor = field.id
    error.id = 'editable-error-' + id
    hint.id = 'editable-hint-' + id
    if (multiline) hint.textContent = (mac ? '⌘' : 'Ctrl') + '+Enter salva · Esc cancela'
    let value = text.classList.contains('editable__text--empty') ? '' : text.textContent
    let editing = false
    let saves = 0
    let liveTimer = 0

    function grow() {
      if (!multiline) return
      field.style.height = 'auto'
      field.style.height = field.scrollHeight + 2 + 'px'
    }
    function showError(message) {
      error.hidden = !message
      errorText.textContent = message || ''
      if (message) field.setAttribute('aria-invalid', 'true')
      else field.removeAttribute('aria-invalid')
      field.setAttribute('aria-describedby', message ? error.id + ' ' + hint.id : hint.id)
    }
    function setMode(on) {
      editing = on
      edit.hidden = !on
      view.hidden = on
      if (caption) caption.hidden = on
    }
    function start() {
      if (view.disabled) return
      field.value = value
      showError('')
      setMode(true)
      grow()
      field.focus()
      if (multiline) field.setSelectionRange(field.value.length, field.value.length)
      else field.select()
    }
    function finish(refocus) {
      setMode(false)
      if (refocus) view.focus()
    }
    function save(refocus) {
      const next = multiline ? field.value.replace(/\\s+$/, '') : field.value.trim()
      const problem = check(next)
      if (problem) {
        showError(problem)
        if (refocus) field.focus()
        return
      }
      const changed = next !== value
      value = next
      text.textContent = value || root.dataset.placeholder
      text.classList.toggle('editable__text--empty', !value)
      view.setAttribute('aria-label', root.dataset.label + ': ' + (value || 'vazio') + '. Editar')
      finish(refocus)
      if (!changed) return
      saves += 1
      if (note) note.textContent = saves === 1 ? '1 alteração salva' : saves + ' alterações salvas'
      live.textContent = 'Alteração salva'
      clearTimeout(liveTimer)
      liveTimer = setTimeout(() => (live.textContent = ''), 2000)
      options.onChange(value, root)
    }
    function cancel(refocus) {
      showError('')
      finish(refocus)
    }

    view.addEventListener('click', start)
    field.addEventListener('input', () => {
      grow()
      if (!error.hidden) showError(check(multiline ? field.value : field.value.trim()))
    })
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        cancel(true)
      } else if (e.key === 'Enter' && !e.isComposing && (!multiline || e.ctrlKey || e.metaKey)) {
        e.preventDefault()
        save(true)
      }
    })
    root.querySelector('[data-editable-cancel]')?.addEventListener('click', () => cancel(true))
    root.querySelector('[data-editable-save]')?.addEventListener('click', () => save(true))
    // Sair do campo salva (com data-submit-on-blur); ir para Salvar ou Cancelar não é sair.
    edit.addEventListener('focusout', (e) => {
      if (!editing || edit.contains(e.relatedTarget)) return
      if (root.hasAttribute('data-submit-on-blur')) save(false)
    })
  }

  document.querySelectorAll('[data-editable]').forEach(editable)
})()
`,
  }
}

export default port
