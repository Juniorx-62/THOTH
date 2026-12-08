import { AlertCircleIcon, Cancel01Icon, Copy01Icon, Link02Icon, Mail01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Grupo de campo em HTML, CSS e JavaScript puro (porte de input-group/InputGroup.tsx): campo de texto com
 * partes coladas, como textos fixos ("https://", "R$"), ícones e botões (copiar, buscar). Os textos fixos
 * entram na descrição do campo (aria-describedby), os ícones ficam fora da leitura e o contorno de foco
 * envolve o grupo. O script gera os ids, copia com aviso falado e responde à busca.
 */
type Preset = 'site' | 'money' | 'search' | 'copy' | 'email'

const INVITE = 'https://thoth.app/convite/7KQ2-M9XA'
const PRESETS: Record<Preset, { label: string; initial: string; error: string; hint?: string }> = {
  site: { label: 'Endereço da loja', initial: 'doce-de-leite-da-vovo', error: 'Use só letras minúsculas, números e hífens.', hint: 'Letras minúsculas, números e hífens.' },
  money: { label: 'Orçamento mensal', initial: '2.500,00', error: 'O orçamento mínimo é R$ 100,00.', hint: 'Valor máximo que a campanha pode gastar.' },
  search: { label: 'Buscar pedidos', initial: '', error: 'Digite pelo menos 3 caracteres para buscar.' },
  copy: { label: 'Link de convite', initial: INVITE, error: 'Este link expirou. Gere um novo convite.', hint: 'Quem abrir o link entra na equipe Marketing.' },
  email: { label: 'E-mail corporativo', initial: 'ana.souza', error: 'Esse e-mail já está em uso. Tente outro.' },
}

const port: VanillaPort = (p) => {
  const preset: Preset = ['money', 'search', 'copy', 'email'].includes(String(p.preset)) ? (p.preset as Preset) : 'site'
  const size = p.size === 'sm' || p.size === 'lg' ? p.size : 'md'
  const hasError = p.error === true
  const disabled = p.disabled === true
  const data = PRESETS[preset]
  const message = hasError ? data.error : data.hint
  const readOnly = preset === 'copy'
  const off = disabled ? ' disabled' : ''

  const prefix = preset === 'site' ? 'https://' : preset === 'money' ? 'R$' : ''
  const suffix = preset === 'site' ? '.com.br' : preset === 'money' ? 'por mês' : preset === 'email' ? '@empresa.com.br' : ''
  const startIcon = preset === 'search' ? Search01Icon : preset === 'copy' ? Link02Icon : preset === 'email' ? Mail01Icon : undefined
  const attrs = {
    site: ' type="text" name="loja" placeholder="minha-loja" autocapitalize="off" spellcheck="false"',
    money: ' type="text" name="orcamento" inputmode="decimal" placeholder="0,00"',
    search: ' type="search" name="busca" placeholder="Número do pedido ou nome do cliente"',
    copy: ' type="text" name="convite" readonly data-igroup-select',
    email: ' type="text" name="usuario" placeholder="nome.sobrenome" autocapitalize="off" spellcheck="false"',
  }[preset]
  const action =
    preset === 'search'
      ? `<button type="submit" class="igroup__button igroup__button--primary"${off}>Buscar</button>`
      : preset === 'copy'
        ? `<button type="button" class="igroup__button igroup__button--ghost" data-igroup-copy data-label="Copiar link"${off}>${iconSvg(Copy01Icon, 'igroup__copy-icon igroup__copy-icon--idle')}${iconSvg(Tick02Icon, 'igroup__copy-icon igroup__copy-icon--copied')}${iconSvg(Cancel01Icon, 'igroup__copy-icon igroup__copy-icon--failed')}<span class="igroup__button-text">Copiar link</span></button>
        <span class="igroup__sr" aria-live="polite"></span>`
        : ''

  const group = `<div class="igroup igroup--${size}${hasError ? ' igroup--error' : ''}${disabled ? ' igroup--disabled' : ''}${readOnly ? ' igroup--readonly' : ''}" data-input-group>
    <label class="${preset === 'search' ? 'igroup__sr' : 'igroup__label'}">${data.label}</label>
    <div class="igroup__box">${prefix ? `\n      <span class="igroup__addon igroup__addon--pre" data-igroup-prefix>${escapeHtml(prefix)}</span>` : ''}
      <div class="igroup__field">${startIcon ? iconSvg(startIcon, 'igroup__icon') : ''}
        <input class="igroup__input${preset === 'money' ? ' igroup__input--numeric' : ''}"${attrs} value="${escapeHtml(data.initial)}"${hasError ? ' aria-invalid="true"' : ''}${off}>
      </div>${suffix ? `\n      <span class="igroup__addon igroup__addon--suf" data-igroup-suffix>${escapeHtml(suffix)}</span>` : ''}${action ? `\n      <div class="igroup__actions">\n        ${action}\n      </div>` : ''}
    </div>${message ? `\n    <p class="igroup__msg" data-igroup-msg>${hasError ? iconSvg(AlertCircleIcon, 'igroup__msg-icon') : ''}${escapeHtml(message)}</p>` : ''}
  </div>`

  return {
    html:
      preset === 'search'
        ? `<form class="igroup-demo igroup-demo--search" role="search" data-igroup-search>
  ${group}
  <p class="igroup-demo__note" aria-live="polite" data-igroup-result>Experimente: 10482 ou Rafael Lima</p>
</form>`
        : `<div class="igroup-demo">
  ${group}
</div>`,
    css: `.igroup-demo { box-sizing: border-box; width: min(380px, 100%); font-family: system-ui, sans-serif; }
.igroup-demo--search { display: flex; flex-direction: column; gap: 8px; }
.igroup-demo__note { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.igroup { display: flex; min-width: 0; flex-direction: column; gap: 6px; }
.igroup__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.igroup__box {
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  align-items: stretch;
  overflow: hidden;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-surface);
  box-shadow: var(--shadow-xs);
  transition: border-color 150ms, box-shadow 150ms;
}
.igroup--sm .igroup__box { height: 28px; font-size: 14px; }
.igroup--md .igroup__box { height: 32px; font-size: 14px; }
.igroup--lg .igroup__box { height: 40px; font-size: 16px; }
@media (pointer: coarse) { .igroup .igroup__box { font-size: 16px; } }
.igroup__box:hover { border-color: color-mix(in srgb, var(--color-fg-subtle) 60%, transparent); }
.igroup__box:has(input:focus-visible) { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
.igroup--error .igroup__box, .igroup--error .igroup__box:hover { border-color: var(--color-error); }
.igroup--error .igroup__box:has(input:focus-visible) { border-color: var(--color-error); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-error) 20%, transparent); }
.igroup--disabled .igroup__box { cursor: not-allowed; opacity: 0.5; }
.igroup--readonly .igroup__box { background: var(--color-background-subtle); }
.igroup__addon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  padding: 0 10px;
  background: var(--color-background-subtle);
  color: var(--color-fg-muted);
  white-space: nowrap;
  user-select: none;
}
.igroup__addon--pre { border-right: 1px solid var(--color-border); }
.igroup__addon--suf { border-left: 1px solid var(--color-border); }
.igroup__field { display: flex; min-width: 0; flex: 1; align-items: center; }
.igroup__icon { width: 16px; height: 16px; flex-shrink: 0; margin-left: 10px; color: var(--color-fg-subtle); pointer-events: none; }
.igroup__input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 100%;
  flex: 1;
  padding: 0 10px;
  border: 0;
  background: transparent;
  color: var(--color-fg);
  font: inherit;
  font-family: system-ui, sans-serif;
}
.igroup__input--numeric { font-variant-numeric: tabular-nums; }
.igroup__input::placeholder { color: var(--color-fg-subtle); }
.igroup__input:focus { outline: none; }
.igroup__input:disabled { cursor: not-allowed; }
.igroup__input::-webkit-search-cancel-button { cursor: pointer; }
.igroup__actions { display: flex; flex-shrink: 0; align-items: stretch; border-left: 1px solid var(--color-border); }
.igroup__button {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 12px;
  border: 0;
  background: transparent;
  font-family: system-ui, sans-serif;
  font-size: inherit;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.igroup__button svg { width: 16px; height: 16px; flex-shrink: 0; }
.igroup__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.igroup__button:disabled { pointer-events: none; opacity: 0.5; }
.igroup__button--ghost { color: var(--color-fg-muted); }
.igroup__button--ghost:hover { background: var(--color-muted); color: var(--color-fg); }
.igroup__button--primary { background: var(--color-primary); color: var(--color-primary-fg); }
.igroup__button--primary:hover { background: var(--color-primary-hover); }
.igroup__button--primary:focus-visible { outline-color: var(--color-primary-fg); }
.igroup__copy-icon { display: none; }
.igroup__button:not([data-status]) .igroup__copy-icon--idle,
.igroup__button[data-status='copied'] .igroup__copy-icon--copied,
.igroup__button[data-status='failed'] .igroup__copy-icon--failed { display: inline; }
.igroup__button[data-status='copied'] { color: var(--color-success); }
.igroup__button[data-status='failed'] { color: var(--color-error); }
.igroup__msg { display: flex; margin: 0; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.igroup--error .igroup__msg { color: var(--color-error); }
.igroup__msg-icon { width: 14px; height: 14px; margin-top: 1px; flex-shrink: 0; }
${srOnlyCss('.igroup__sr')}
@media (prefers-reduced-motion: reduce) {
  .igroup__box, .igroup__button { transition: none; }
}`,
    js: `// Grupo de campo: liga rótulo, textos fixos e mensagem ao campo; copiar com aviso e busca (sem biblioteca).
(() => {
  const options = {
    copied: 'Copiado para a área de transferência',
    failed: 'Não foi possível copiar. Selecione o texto e copie manualmente.',
    resetAfter: 1800, // ms até o botão de copiar voltar ao normal
    onSearch: (query, form) => {}, // a busca enviada
  }
  let uid = 0

  function inputGroup(root) {
    const input = root.querySelector('.igroup__input')
    const label = root.querySelector('label')
    const id = 'igroup-' + ++uid
    input.id ||= id
    label.htmlFor = input.id
    // Os textos fixos e a mensagem entram na descrição: "https:// … .com.br" é lido junto com o campo.
    const described = []
    for (const [sel, suffix] of [['[data-igroup-prefix]', '-pre'], ['[data-igroup-suffix]', '-suf'], ['[data-igroup-msg]', '-msg']]) {
      const el = root.querySelector(sel)
      if (!el) continue
      el.id ||= id + suffix
      described.push(el.id)
    }
    if (described.length) input.setAttribute('aria-describedby', described.join(' '))
    if (input.hasAttribute('data-igroup-select')) input.addEventListener('focus', () => input.select())

    const copy = root.querySelector('[data-igroup-copy]')
    if (copy) {
      const text = copy.querySelector('.igroup__button-text')
      const live = root.querySelector('.igroup__actions [aria-live]')
      let timer = 0
      copy.addEventListener('click', async () => {
        let ok = true
        try {
          await navigator.clipboard.writeText(input.value)
        } catch {
          ok = false
        }
        copy.dataset.status = ok ? 'copied' : 'failed'
        text.textContent = ok ? 'Copiado' : 'Não copiou'
        live.textContent = ok ? options.copied : options.failed
        clearTimeout(timer)
        timer = setTimeout(() => {
          delete copy.dataset.status
          text.textContent = copy.dataset.label
          live.textContent = ''
        }, options.resetAfter)
      })
    }
  }

  document.querySelectorAll('[data-input-group]').forEach(inputGroup)
  document.querySelectorAll('[data-igroup-search]').forEach((form) => {
    const input = form.querySelector('.igroup__input')
    const result = form.querySelector('[data-igroup-result]')
    form.addEventListener('submit', (e) => {
      e.preventDefault()
      const query = input.value.trim()
      if (result) result.textContent = query ? 'Mostrando pedidos para “' + query + '”' : 'Experimente: 10482 ou Rafael Lima'
      options.onSearch(query, form)
    })
  })
})()
`,
  }
}

export default port
