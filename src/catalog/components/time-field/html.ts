import { AlertCircleIcon, Cancel01Icon, Clock01Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Campo de hora em HTML, CSS e JavaScript puro (porte de time-field/TimeField.tsx): um grupo com nome em que
 * horas, minutos (e segundos, e AM/PM) são controles giratórios (role="spinbutton") separados, cada um uma
 * parada do Tab. ↑ e ↓ mudam a parte (os minutos no intervalo escolhido), Home e End vão aos extremos, ← e →
 * passam de parte, números preenchem e pulam para a próxima, Backspace apaga e volta, colar "14:30" preenche
 * tudo. Fora do horário ou do intervalo, uma mensagem ligada ao grupo diz o que fazer. O valor sai sempre
 * em 24 horas, também num campo escondido para o formulário.
 */
const pad = (n: number) => String(n).padStart(2, '0')

const port: VanillaPort = (p) => {
  const cycle = p.hourCycle === '12' || p.hourCycle === 12 ? 12 : 24
  const step = [5, 15, 30].includes(Number(p.minuteStep)) ? Number(p.minuteStep) : 1
  const seconds = p.withSeconds === true
  const limits = p.limits === true
  const required = p.required === true
  const disabled = p.disabled === true
  const value = typeof p.value === 'string' ? p.value.trim() : '09:30'
  const label = 'Horário de chegada'
  const hint = limits ? 'Recebemos das 08:00 às 18:00.' : 'Digite os números ou use as setas ↑ e ↓.'

  const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(value)
  const h24 = m ? Number(m[1]) : null
  const parts: Record<string, string> = {
    hour: h24 === null ? '' : pad(cycle === 24 ? h24 : h24 % 12 || 12),
    minute: m ? m[2] : '',
    second: m ? (m[3] ?? '00') : '',
    period: h24 === null ? '' : h24 >= 12 ? 'PM' : 'AM',
  }
  const segments = ['hour', 'minute', ...(seconds ? ['second'] : []), ...(cycle === 12 ? ['period'] : [])]
  const names: Record<string, string> = { hour: 'Horas', minute: 'Minutos', second: 'Segundos', period: 'AM ou PM' }
  const inputs = segments
    .map((seg, i) => {
      const period = seg === 'period'
      const sep = i > 0 ? `<span class="tfield__sep${period ? ' tfield__sep--period' : ''}" aria-hidden="true">${period ? '' : ':'}</span>` : ''
      return `      <span class="tfield__part">${sep}<input class="tfield__seg${period ? ' tfield__seg--period' : ''}" data-seg="${seg}" role="spinbutton" aria-label="${names[seg]}" inputmode="${period ? 'text' : 'numeric'}" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="${i === segments.length - 1 ? 'done' : 'next'}" placeholder="${period ? 'AM' : '--'}" value="${parts[seg]}"${disabled ? ' disabled' : ''}></span>`
    })
    .join('\n')

  return {
    html: `<div class="tfield-demo">
  <div class="tfield${disabled ? ' tfield--disabled' : ''}" data-time-field data-value="${escapeHtml(value)}" data-cycle="${cycle}" data-step="${step}"${seconds ? ' data-seconds' : ''}${limits ? ' data-min="08:00" data-max="18:00"' : ''}${required ? ' data-required' : ''}>
    <label class="tfield__label">${label}${required ? '<span class="tfield__required" aria-hidden="true">*</span>' : ''}</label>
    <div class="tfield__box" role="group">
      ${iconSvg(Clock01Icon, 'tfield__clock')}
${inputs}
      <button type="button" class="tfield__clear" aria-label="Limpar ${label.toLowerCase()}" hidden>${iconSvg(Cancel01Icon)}</button><span class="tfield__spacer"></span>
    </div>
    <p class="tfield__msg" aria-live="polite" data-hint="${escapeHtml(hint)}">${iconSvg(AlertCircleIcon, 'tfield__msg-icon')}<span class="tfield__msg-text">${escapeHtml(hint)}</span></p>
    <input type="hidden" name="horario" value="">
  </div>
  <p class="tfield-demo__out">Valor entregue: <code data-time-output>null</code></p>
</div>`,
    css: `.tfield-demo {
  display: flex;
  box-sizing: border-box;
  width: fit-content;
  min-width: min(260px, 100%);
  max-width: 100%;
  flex-direction: column;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.tfield-demo__out { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.tfield-demo__out code { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--color-fg); }
.tfield { display: flex; flex-direction: column; gap: 6px; }
.tfield__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.tfield__required { margin-left: 2px; color: var(--color-fg-subtle); }
.tfield__box {
  display: flex;
  box-sizing: border-box;
  width: fit-content;
  max-width: 100%;
  height: 32px;
  align-items: center;
  padding: 0 4px 0 10px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-fg);
  font-size: 14px;
  box-shadow: var(--shadow-xs);
  cursor: text;
  transition: border-color 150ms, box-shadow 150ms;
}
@media (pointer: coarse) { .tfield__box { font-size: 16px; } }
.tfield__box:hover { border-color: color-mix(in srgb, var(--color-fg-subtle) 60%, transparent); }
.tfield__box:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
.tfield--invalid .tfield__box, .tfield--invalid .tfield__box:hover { border-color: var(--color-error); }
.tfield--invalid .tfield__box:focus-within { border-color: var(--color-error); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-error) 20%, transparent); }
.tfield--disabled .tfield__box { pointer-events: none; opacity: 0.5; }
.tfield__clock { width: 16px; height: 16px; flex-shrink: 0; margin-right: 8px; color: var(--color-fg-subtle); }
.tfield__part { display: flex; align-items: center; }
.tfield__sep { padding: 0 1px; color: var(--color-fg-subtle); }
.tfield__sep--period { width: 6px; padding: 0; }
.tfield__seg {
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-family: system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  text-align: center;
  caret-color: transparent;
  outline: none;
}
.tfield__seg--period { width: 32px; }
.tfield__seg::selection { background: transparent; }
.tfield__seg::placeholder { color: var(--color-fg-subtle); }
.tfield__seg:focus { background: var(--color-primary); color: var(--color-primary-fg); }
.tfield__seg:focus::placeholder { color: color-mix(in srgb, var(--color-primary-fg) 70%, transparent); }
.tfield__clear {
  display: grid;
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  margin-left: 6px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--color-fg-subtle);
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.tfield__clear:hover { background: var(--color-muted); color: var(--color-fg); }
.tfield__clear:focus-visible { outline: 2px solid var(--color-ring); }
.tfield__clear[hidden] { display: none; }
.tfield__clear svg { width: 14px; height: 14px; }
.tfield__spacer { width: 6px; }
.tfield__clear:not([hidden]) + .tfield__spacer { display: none; }
.tfield__msg { display: flex; margin: 0; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.tfield__msg[hidden] { display: none; }
.tfield__msg-icon { display: none; width: 14px; height: 14px; margin-top: 1px; flex-shrink: 0; }
.tfield--invalid .tfield__msg { color: var(--color-error); }
.tfield--invalid .tfield__msg-icon { display: block; }
@media (prefers-reduced-motion: reduce) {
  .tfield__box, .tfield__clear { transition: none; }
}`,
    js: `// Campo de hora: horas, minutos e segundos como controles giratórios, pelas setas e pelos números (sem biblioteca).
(() => {
  const options = {
    onValueChange: (value, root) => {}, // "HH:MM" (ou "HH:MM:SS") em 24 horas, ou null enquanto incompleto
  }
  const pad = (n) => String(n).padStart(2, '0')
  const toMinutes = (t) => {
    const [h = 0, m = 0, s = 0] = t.split(':').map(Number)
    return h * 60 + m + s / 60
  }
  const words = (n, one, many) => n + ' ' + (n === 1 ? one : many)
  const NAMES = { hour: 'as horas', minute: 'os minutos', second: 'os segundos', period: 'AM ou PM' }
  let uid = 0

  function timeField(root) {
    const d = root.dataset
    const cycle = d.cycle === '12' ? 12 : 24
    const step = Number(d.step) || 1
    const withSeconds = root.hasAttribute('data-seconds')
    const required = root.hasAttribute('data-required')
    const min = d.min
    const max = d.max
    const box = root.querySelector('[role="group"]')
    const label = root.querySelector('.tfield__label')
    const inputs = [...box.querySelectorAll('[data-seg]')]
    const refs = Object.fromEntries(inputs.map((el) => [el.dataset.seg, el]))
    const segments = inputs.map((el) => el.dataset.seg)
    const disabled = inputs[0].disabled
    const clear = box.querySelector('.tfield__clear')
    const msg = root.querySelector('.tfield__msg')
    const msgText = msg.querySelector('.tfield__msg-text')
    const hidden = root.querySelector('input[type="hidden"]')
    const output = root.parentElement.querySelector('[data-time-output]')
    const id = 'time-field-' + ++uid
    label.id = id + '-label'
    label.htmlFor = id + '-hour'
    box.setAttribute('aria-labelledby', label.id)
    msg.id = id + '-msg'
    inputs.forEach((el) => (el.id = id + '-' + el.dataset.seg))

    function parse(value) {
      const m = value && value.match(/^(\\d{1,2}):(\\d{2})(?::(\\d{2}))?$/)
      if (!m) return { hour: null, minute: null, second: null, period: null }
      const h = Number(m[1])
      return { hour: cycle === 24 ? h : h % 12 || 12, minute: Number(m[2]), second: m[3] ? Number(m[3]) : 0, period: cycle === 12 ? (h >= 12 ? 'PM' : 'AM') : null }
    }
    let parts = parse(d.value)
    let touched = false
    let pending = null // primeiro número digitado numa parte, à espera do segundo
    let sent

    const toValue = (p) => {
      if (p.hour === null || p.minute === null || (withSeconds && p.second === null) || (cycle === 12 && p.period === null)) return null
      const h = cycle === 24 ? p.hour : (p.hour % 12) + (p.period === 'PM' ? 12 : 0)
      return pad(h) + ':' + pad(p.minute) + (withSeconds ? ':' + pad(p.second ?? 0) : '')
    }
    const range = (seg) => (seg === 'hour' ? (cycle === 24 ? [0, 23] : [1, 12]) : seg === 'minute' && step > 1 ? [0, 60 - step] : [0, 59])
    const limitHour = (t) => {
      if (!t) return undefined
      const h = Number(t.split(':')[0])
      return cycle === 24 ? h : h % 12 || 12
    }
    const valueText = (seg) => {
      const n = parts[seg]
      if (n === null) return 'vazio'
      if (seg === 'period') return n
      return seg === 'hour' ? words(n, 'hora', 'horas') : seg === 'minute' ? words(n, 'minuto', 'minutos') : words(n, 'segundo', 'segundos')
    }

    function message(current) {
      const filled = segments.some((s) => parts[s] !== null)
      const outside = current !== null && ((!!min && toMinutes(current) < toMinutes(min)) || (!!max && toMinutes(current) > toMinutes(max)))
      if (outside) return min && max ? 'Escolha um horário entre ' + min + ' e ' + max + '.' : min ? 'Escolha um horário a partir de ' + min + '.' : 'Escolha um horário até ' + max + '.'
      if (current !== null && step > 1 && (parts.minute ?? 0) % step !== 0) {
        const grid = 60 / step <= 4 ? Array.from({ length: 60 / step }, (_, i) => pad(i * step)).join(', ').replace(/, (\\d+)$/, ' ou $1') : 'múltiplos de ' + step
        return 'Os minutos vão de ' + step + ' em ' + step + ': use ' + grid + '.'
      }
      if (touched && filled && current === null) return 'Falta preencher ' + segments.filter((s) => parts[s] === null).map((s) => NAMES[s]).join(' e ') + '.'
      if (touched && required && !filled) return 'Informe um horário.'
      return ''
    }

    function render() {
      const current = toValue(parts)
      const problem = message(current)
      const text = problem || msg.dataset.hint || ''
      inputs.forEach((el) => {
        const seg = el.dataset.seg
        const n = parts[seg]
        el.value = n === null ? '' : seg === 'period' ? n : pad(n)
        if (seg !== 'period') {
          const [lo, hi] = range(seg)
          el.setAttribute('aria-valuemin', lo)
          el.setAttribute('aria-valuemax', hi)
          if (n === null) el.removeAttribute('aria-valuenow')
          else el.setAttribute('aria-valuenow', n)
        }
        el.setAttribute('aria-valuetext', valueText(seg))
        if (problem) el.setAttribute('aria-invalid', 'true')
        else el.removeAttribute('aria-invalid')
      })
      root.classList.toggle('tfield--invalid', !!problem)
      msgText.textContent = text
      msg.hidden = !text
      if (text) box.setAttribute('aria-describedby', msg.id)
      else box.removeAttribute('aria-describedby')
      clear.hidden = disabled || !segments.some((s) => parts[s] !== null)
      hidden.value = current ?? ''
      if (output) output.textContent = current ?? 'null'
    }
    function commit(next) {
      parts = next
      render()
      const v = toValue(next)
      if (v === sent) return
      sent = v
      options.onValueChange(v, root)
    }
    function focusSegment(from, offset) {
      pending = null
      const next = segments[segments.indexOf(from) + offset]
      if (next) refs[next].focus()
    }
    function stepSeg(seg, dir) {
      pending = null
      if (seg === 'period') return commit({ ...parts, period: parts.period === 'AM' ? 'PM' : 'AM' })
      const [lo, hi] = range(seg)
      const inc = seg === 'minute' ? step : 1
      const cur = parts[seg]
      let next
      if (cur === null) next = dir > 0 ? (seg === 'hour' ? (limitHour(min) ?? lo) : lo) : seg === 'hour' ? (limitHour(max) ?? hi) : hi
      else {
        // Primeiro encaixa na grade: 07 de 15 em 15 sobe para 15 ou desce para 00.
        next = dir > 0 ? Math.floor(cur / inc) * inc + inc : Math.ceil(cur / inc) * inc - inc
        if (next > hi) next = lo
        if (next < lo) next = hi
      }
      commit({ ...parts, [seg]: next })
    }
    function typeDigit(seg, digit) {
      const [lo, hi] = seg === 'minute' ? [0, 59] : range(seg)
      const before = pending?.seg === seg ? pending.text : ''
      let text = before + digit
      if (Number(text) > hi) text = digit
      const n = Number(text)
      // Completa com dois números ou quando nenhum segundo número caberia ("7" nos minutos vira 07).
      const done = text.length === 2 || n * 10 > hi
      pending = done ? null : { seg, text }
      if (n >= lo) commit({ ...parts, [seg]: n })
      if (done && n >= lo) focusSegment(seg, 1)
    }

    inputs.forEach((el) => {
      const seg = el.dataset.seg
      el.addEventListener('keydown', (e) => {
        const k = e.key
        // Tab, Enter (envia o formulário), Esc e atalhos seguem como sempre.
        if (e.ctrlKey || e.metaKey || e.altKey || k === 'Tab' || k === 'Enter' || k === 'Escape') return
        if (k === 'ArrowUp' || k === 'ArrowDown') stepSeg(seg, k === 'ArrowUp' ? 1 : -1)
        else if (k === 'ArrowRight' || k === ':' || k === '.') focusSegment(seg, 1)
        else if (k === 'ArrowLeft') focusSegment(seg, -1)
        else if ((k === 'Home' || k === 'End') && seg !== 'period') {
          const [lo, hi] = range(seg)
          commit({ ...parts, [seg]: k === 'Home' ? lo : hi })
        } else if (k === 'Backspace' || k === 'Delete') {
          pending = null
          if (parts[seg] === null && k === 'Backspace') focusSegment(seg, -1)
          else commit({ ...parts, [seg]: null })
        } else if (seg === 'period' && /^[ap]$/i.test(k)) {
          commit({ ...parts, period: k.toLowerCase() === 'a' ? 'AM' : 'PM' })
          focusSegment(seg, 1)
        } else if (seg !== 'period' && /^\\d$/.test(k)) typeDigit(seg, k)
        else if (k.length > 1) return // outras teclas com nome (F5, PageUp…) ficam como estão
        // Tratada aqui; qualquer outro caractere é ignorado e nada chega ao campo.
        e.preventDefault()
      })
      // Teclados virtuais podem pular o keydown: lê o caractere do evento input.
      el.addEventListener('input', (e) => {
        if (e.inputType && e.inputType.startsWith('delete')) {
          pending = null
          return commit({ ...parts, [seg]: null })
        }
        const ch = (e.data ?? el.value).slice(-1)
        if (seg === 'period') {
          if (/[ap]/i.test(ch)) commit({ ...parts, period: ch.toLowerCase() === 'a' ? 'AM' : 'PM' })
          else render()
        } else if (/\\d/.test(ch)) typeDigit(seg, ch)
        else render()
      })
      el.addEventListener('focus', () => {
        pending = null
        el.select()
      })
      el.addEventListener('mouseup', (e) => e.preventDefault())
    })

    // Colar um horário inteiro ("14:30", "14h30", "09:15:00") preenche todas as partes.
    box.addEventListener('paste', (e) => {
      const m = (e.clipboardData?.getData('text') || '').trim().match(/^(\\d{1,2})\\s*[:hH.]\\s*(\\d{2})(?:\\s*[:.]\\s*(\\d{2}))?/)
      if (!m || Number(m[1]) > 23 || Number(m[2]) > 59 || Number(m[3] ?? 0) > 59) return
      e.preventDefault()
      pending = null
      commit(parse(pad(Number(m[1])) + ':' + m[2] + (withSeconds ? ':' + (m[3] ?? '00') : '')))
    })
    root.addEventListener('focusout', (e) => {
      if (root.contains(e.relatedTarget)) return
      pending = null
      touched = true
      render()
    })
    // Clicar no espaço vazio (o relógio, os dois-pontos) foca a primeira parte vazia.
    box.addEventListener('pointerdown', (e) => {
      if (disabled || e.target.closest('input, button')) return
      e.preventDefault()
      refs[segments.find((s) => parts[s] === null) ?? segments[0]].focus()
    })
    clear.addEventListener('click', () => {
      pending = null
      commit({ hour: null, minute: null, second: null, period: null })
      refs.hour.focus()
    })

    sent = toValue(parts)
    render()
  }

  document.querySelectorAll('[data-time-field]').forEach(timeField)
})()
`,
  }
}

export default port
