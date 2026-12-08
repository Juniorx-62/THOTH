import { AlertCircleIcon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Campo com máscara em HTML, CSS e JavaScript puro (porte de mask-input/MaskInput.tsx): formata enquanto se
 * digita CPF, CNPJ (também com letras), CEP, telefone, cartão, data e placa. O cursor fica no lugar ao editar
 * o meio, Backspace pula os caracteres fixos, colar com ou sem formatação funciona, e com data-validate confere
 * os dígitos (CPF, CNPJ, cartão), se a data existe e o que falta ao sair do campo. O formato vem de data-mask.
 */
const kinds: Record<string, { label: string; hint: string; placeholder: string; inputMode: string; autoComplete?: string; letters?: boolean }> = {
  cpf: { label: 'CPF', hint: 'Digite só os números. Os pontos e o traço entram sozinhos.', placeholder: '000.000.000-00', inputMode: 'numeric' },
  cnpj: { label: 'CNPJ da empresa', hint: 'Aceita também o CNPJ com letras, o novo formato da Receita Federal.', placeholder: '00.000.000/0000-00', inputMode: 'text', letters: true },
  cep: { label: 'CEP', hint: 'Oito números, como 01310-100.', placeholder: '00000-000', inputMode: 'numeric', autoComplete: 'postal-code' },
  phone: { label: 'Celular ou telefone fixo', hint: 'Com DDD. O formato muda sozinho para celular ou fixo.', placeholder: '(00) 00000-0000', inputMode: 'tel', autoComplete: 'tel-national' },
  card: { label: 'Número do cartão', hint: 'Visa, Mastercard, Elo, Hipercard ou American Express.', placeholder: '0000 0000 0000 0000', inputMode: 'numeric', autoComplete: 'cc-number' },
  date: { label: 'Data de nascimento', hint: 'Dia, mês e ano, como 15/11/1990.', placeholder: 'dd/mm/aaaa', inputMode: 'numeric' },
  plate: { label: 'Placa do carro', hint: 'Modelo Mercosul (BRA2E19) ou antigo (ABC-1234).', placeholder: 'ABC1D23', inputMode: 'text', letters: true },
}

const port: VanillaPort = (p) => {
  const mask = String(p.mask) in kinds ? String(p.mask) : 'cpf'
  const k = kinds[mask]
  const value = String(p.value ?? '')
  const required = p.required === true
  const showValues = p.showValues !== false
  return {
    html: `<div class="mask-demo">
  <div class="mask" data-mask-input data-mask="${mask}"${p.validate !== false ? ' data-validate' : ''}>
    <label class="mask__field">
      <span class="mask__label">${k.label}${required ? '<span class="mask__required" aria-hidden="true">*</span>' : ''}</span>
      <span class="mask__control">
        <input type="text" class="mask__input" name="${mask}" value="${escapeHtml(value)}" placeholder="${k.placeholder}" inputmode="${k.inputMode}" autocomplete="${k.autoComplete ?? 'off'}" autocapitalize="${k.letters ? 'characters' : 'off'}" autocorrect="off" spellcheck="false"${required ? ' required' : ''}${p.disabled === true ? ' disabled' : ''}>
        <span class="mask__ok" aria-hidden="true" hidden>${iconSvg(CheckmarkCircle02Icon)}</span>
      </span>
    </label>
    <p class="mask__message" aria-live="polite" data-hint="${escapeHtml(k.hint)}">${iconSvg(AlertCircleIcon, 'mask__alert')}<span>${escapeHtml(k.hint)}</span></p>
  </div>${
    showValues
      ? `
  <dl class="mask-demo__values">
    <dt>Sem máscara</dt>
    <dd data-mask-show="raw">(vazio)</dd>
    <dt>Formatado</dt>
    <dd data-mask-show="formatted">(vazio)</dd>
  </dl>`
      : ''
  }
</div>`,
    css: `.mask-demo { display: flex; width: min(320px, 100%); flex-direction: column; gap: 16px; font-family: system-ui, sans-serif; }
.mask { display: flex; flex-direction: column; gap: 6px; }
.mask__field { display: flex; flex-direction: column; gap: 6px; }
.mask__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.mask__required { margin-left: 2px; color: var(--color-fg-subtle); }
.mask__control { position: relative; display: flex; align-items: center; }
.mask__input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: 32px;
  padding: 0 10px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: 14px/20px system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  transition: border-color 150ms, box-shadow 150ms;
}
@media (pointer: coarse) { .mask__input { font-size: 16px; } }
.mask__input::placeholder { color: var(--color-fg-subtle); }
.mask__input:hover { border-color: color-mix(in srgb, var(--color-fg-subtle) 60%, transparent); }
.mask__input:focus-visible { border-color: var(--color-primary); outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
.mask__input[aria-invalid='true'] { border-color: var(--color-error); }
.mask__input[aria-invalid='true']:focus-visible { box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-error) 20%, transparent); }
.mask__input:disabled { opacity: 0.5; cursor: not-allowed; }
.mask__input:read-only { background: var(--color-background-subtle); }
.mask[data-ok] .mask__input { padding-right: 36px; }
.mask__ok { position: absolute; right: 10px; display: inline-flex; color: var(--color-success); pointer-events: none; }
.mask__ok[hidden] { display: none; }
.mask__ok svg { width: 16px; height: 16px; }
.mask__message { display: flex; margin: 0; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.mask__alert { display: none; width: 14px; height: 14px; margin-top: 1px; flex-shrink: 0; }
.mask__message[data-error] { color: var(--color-error); }
.mask__message[data-error] .mask__alert { display: block; }
.mask-demo__values {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 4px 12px;
  margin: 0;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-background-subtle);
  font-size: 12px;
  line-height: 16px;
}
.mask-demo__values dt { color: var(--color-fg-subtle); }
.mask-demo__values dd { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--color-fg); }
@media (prefers-reduced-motion: reduce) {
  .mask__input { transition: none; }
}`,
    js: `// Campo com máscara: CPF, CNPJ, CEP, telefone, cartão, data e placa enquanto se digita (sem biblioteca).
(() => {
  const options = {
    onChange: (raw, formatted, root) => {}, // o valor sem máscara e o formatado
    onComplete: (raw, formatted, root) => {}, // quando a máscara se completa (ex.: buscar o CEP)
  }

  // 9 = dígito, A = letra, * = letra ou dígito; o resto é fixo (aparece, mas não entra no valor).
  const patterns = {
    cpf: () => '999.999.999-99',
    cnpj: () => '**.***.***/****-99', // a Receita também emite CNPJ com letras nos 12 primeiros
    cep: () => '99999-999',
    phone: (raw) => (raw[2] === '9' ? '(99) 99999-9999' : '(99) 9999-9999'), // celular tem 9 dígitos
    card: (raw) => (/^3[47]/.test(raw) ? '9999 999999 99999' : /^3(0[0-5]|[68])/.test(raw) ? '9999 999999 9999' : '9999 9999 9999 9999'),
    date: () => '99/99/9999',
    plate: (raw) => (/^[A-Z]{3}\\d[A-Z]/.test(raw) ? 'AAA9A99' : 'AAA-9*99'), // Mercosul ou antiga
  }
  const isSlot = (c) => c === '9' || c === 'A' || c === '*'
  const fits = (slot, ch) => (slot === '9' ? /\\d/.test(ch) : slot === 'A' ? /[A-Z]/.test(ch) : /[0-9A-Z]/.test(ch))
  const slots = (kind, raw) => patterns[kind](raw).split('').filter(isSlot)
  const capacity = (kind, raw) => slots(kind, raw).length
  const countRaw = (text) => text.replace(/[^0-9A-Za-z]/g, '').length

  function unmask(text, kind) {
    let raw = ''
    for (const ch of text.toUpperCase().replace(/[^0-9A-Z]/g, '')) {
      const next = slots(kind, raw + ch)
      if (raw.length >= next.length) break
      if (fits(next[raw.length], ch)) raw += ch
    }
    return raw
  }
  function formatMask(raw, kind) {
    const value = unmask(raw, kind)
    let out = ''
    let i = 0
    for (const c of patterns[kind](value)) {
      if (i >= value.length) break
      out += isSlot(c) ? value[i++] : c
    }
    return out
  }
  const caretAfter = (formatted, n) => {
    if (n <= 0) return 0
    let seen = 0
    for (let i = 0; i < formatted.length; i++) if (/[0-9A-Z]/.test(formatted[i]) && ++seen === n) return i + 1
    return formatted.length
  }

  function isValidCpf(raw) {
    if (!/^\\d{11}$/.test(raw) || /^(\\d)\\1{10}$/.test(raw)) return false
    const digit = (len) => {
      let sum = 0
      for (let i = 0; i < len; i++) sum += Number(raw[i]) * (len + 1 - i)
      const rest = (sum * 10) % 11
      return rest === 10 ? 0 : rest
    }
    return digit(9) === Number(raw[9]) && digit(10) === Number(raw[10])
  }
  function isValidCnpj(raw) {
    if (!/^[0-9A-Z]{12}\\d{2}$/.test(raw) || /^(.)\\1{13}$/.test(raw)) return false
    const digit = (len) => {
      const weights = len === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
      const rest = weights.reduce((acc, w, i) => acc + (raw.charCodeAt(i) - 48) * w, 0) % 11
      return rest < 2 ? 0 : 11 - rest
    }
    return digit(12) === Number(raw[12]) && digit(13) === Number(raw[13])
  }
  function isValidCard(raw) {
    let sum = 0
    for (let i = 0; i < raw.length; i++) {
      let d = Number(raw[raw.length - 1 - i])
      if (i % 2 === 1) d = d * 2 > 9 ? d * 2 - 9 : d * 2
      sum += d
    }
    return sum % 10 === 0
  }
  function isValidDate(raw) {
    const d = Number(raw.slice(0, 2))
    const m = Number(raw.slice(2, 4))
    const y = Number(raw.slice(4))
    const date = new Date(y, m - 1, d)
    return y >= 1900 && date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d
  }

  const info = {
    cpf: { the: 'o CPF', check: isValidCpf, invalid: 'Esse CPF não é válido. Confira se todos os números estão certos.' },
    cnpj: { the: 'o CNPJ', letters: true, check: isValidCnpj, invalid: 'Esse CNPJ não é válido. Confira os caracteres digitados.' },
    cep: { the: 'o CEP' },
    phone: { the: 'o telefone' },
    card: { the: 'o número do cartão', check: isValidCard, invalid: 'Esse número de cartão não é válido. Confira os dígitos.' },
    date: { the: 'a data', check: isValidDate, invalid: 'Essa data não existe. Confira o dia e o mês.' },
    plate: { the: 'a placa', letters: true },
  }
  /** Colado em outros formatos comuns: "+55 11 98765-4321", "2026-11-15". */
  const fromPaste = (kind, text) => {
    const t = text.trim()
    if (kind === 'phone') return t.replace(/\\D/g, '').replace(/^(00)?55(?=\\d{10,11}$)/, '')
    const iso = kind === 'date' ? t.match(/^(\\d{4})-(\\d{2})-(\\d{2})/) : null
    return iso ? iso[3] + iso[2] + iso[1] : t
  }

  let uid = 0
  function maskInput(root) {
    const kind = root.dataset.mask
    const m = info[kind]
    const input = root.querySelector('input')
    const message = root.querySelector('.mask__message')
    const messageText = message.querySelector('span')
    const ok = root.querySelector('.mask__ok')
    const demo = root.parentElement
    const validate = root.hasAttribute('data-validate')
    message.id ||= 'mask-msg-' + ++uid
    input.setAttribute('aria-describedby', message.id)
    let raw = unmask(input.value, kind)
    let touched = false

    function render() {
      const formatted = formatMask(raw, kind)
      if (input.value !== formatted) input.value = formatted
      const size = capacity(kind, raw)
      const complete = raw.length === size
      const missing = size - raw.length
      const unit = m.letters ? (missing === 1 ? 'caractere' : 'caracteres') : missing === 1 ? 'número' : 'números'
      const wrong = complete && m.check && !m.check(raw)
      const error = !validate
        ? ''
        : wrong
          ? m.invalid
          : touched && raw.length > 0 && !complete
            ? (missing === 1 ? 'Falta ' : 'Faltam ') + missing + ' ' + unit + ' para completar ' + m.the + '.'
            : touched && input.required && raw.length === 0
              ? 'Preencha ' + m.the + '.'
              : ''
      messageText.textContent = error || message.dataset.hint
      if (error) {
        message.dataset.error = ''
        input.setAttribute('aria-invalid', 'true')
      } else {
        delete message.dataset.error
        input.removeAttribute('aria-invalid')
      }
      const good = validate && complete && !!m.check && !error
      ok.hidden = !good
      if (good) root.dataset.ok = ''
      else delete root.dataset.ok
      demo.querySelectorAll('[data-mask-show]').forEach((el) => {
        el.textContent = (el.dataset.maskShow === 'raw' ? raw : formatted) || '(vazio)'
      })
    }
    /** Grava o texto formatado e o cursor na hora, e avisa quem usa. */
    function apply(next, before) {
      const changed = next !== raw
      raw = next
      render()
      if (document.activeElement === input) {
        const caret = caretAfter(input.value, before)
        input.setSelectionRange(caret, caret)
      }
      if (!changed) return
      options.onChange(raw, input.value, root)
      if (raw.length === capacity(kind, raw)) options.onComplete(raw, input.value, root)
    }

    input.addEventListener('input', (e) => {
      const typed = input.value
      const formatted = formatMask(raw, kind)
      const caret = input.selectionStart ?? typed.length
      const type = e.inputType || ''
      let next = unmask(typed, kind)
      let before = unmask(typed.slice(0, caret), kind).length
      // Backspace ou Delete sobre um caractere fixo (".", "-", "/") não tirou nada do valor:
      // tira o caractere ao lado.
      if (next === raw && typed.length < formatted.length && type.startsWith('delete')) {
        if (type === 'deleteContentBackward' && before > 0) {
          next = unmask(raw.slice(0, before - 1) + raw.slice(before), kind)
          before -= 1
        } else if (type === 'deleteContentForward') {
          next = unmask(raw.slice(0, before) + raw.slice(before + 1), kind)
        }
      }
      apply(next, before)
    })
    input.addEventListener('paste', (e) => {
      const text = e.clipboardData?.getData('text')
      if (!text) return
      e.preventDefault()
      const formatted = input.value
      const start = countRaw(formatted.slice(0, input.selectionStart ?? formatted.length))
      const end = countRaw(formatted.slice(0, input.selectionEnd ?? formatted.length))
      const head = raw.slice(0, start) + fromPaste(kind, text)
      const next = unmask(head + raw.slice(end), kind)
      apply(next, Math.min(next.length, unmask(head, kind).length))
    })
    input.addEventListener('blur', () => {
      touched = true
      render()
    })
    render()
  }

  document.querySelectorAll('[data-mask-input]').forEach(maskInput)
})()
`,
  }
}

export default port
