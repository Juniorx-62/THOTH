import { AlertCircleIcon, MinusSignIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Grupo de caixas de seleção em HTML, CSS e JavaScript puro (porte de checkbox-group/CheckboxGroup.tsx):
 * fieldset com legenda, “Selecionar todos” no estado parcial (indeterminate), limite de quantas marcar
 * (as outras continuam alcançáveis e explicam o limite), contador falado e erro para o grupo todo.
 * As caixas são as nativas, só com outro visual: Espaço marca, Tab passa.
 */
interface Option {
  value: string
  label: string
  description?: string
  disabled?: boolean
}

const sets: Record<string, { label: string; hint: string; initial: string[]; options: Option[] }> = {
  notifications: {
    label: 'Quais e-mails você quer receber?',
    hint: 'Você pode mudar isso quando quiser.',
    initial: ['pedidos', 'seguranca'],
    options: [
      { value: 'pedidos', label: 'Pedidos e entregas', description: 'Confirmação, envio e entrega de cada compra.' },
      { value: 'ofertas', label: 'Ofertas e promoções', description: 'No máximo um e-mail por semana.' },
      { value: 'novidades', label: 'Novidades do aplicativo', description: 'Recursos novos e melhorias.' },
      { value: 'seguranca', label: 'Alertas de segurança', description: 'Sempre enviados: novos acessos e troca de senha.', disabled: true },
    ],
  },
  interests: {
    label: 'Áreas de interesse',
    hint: 'Usamos para sugerir cursos para você.',
    initial: ['design', 'dados'],
    options: [
      { value: 'design', label: 'Design', description: 'Interfaces, marca e ilustração.' },
      { value: 'programacao', label: 'Programação', description: 'Sites, aplicativos e automação.' },
      { value: 'dados', label: 'Dados', description: 'Planilhas, painéis e análises.' },
      { value: 'marketing', label: 'Marketing', description: 'Redes sociais, anúncios e e-mail.' },
      { value: 'vendas', label: 'Vendas', description: 'Negociação e atendimento ao cliente.' },
    ],
  },
  days: {
    label: 'Dias para entrega',
    hint: 'Marque os dias em que alguém pode receber o pedido.',
    initial: ['seg', 'qua', 'sex'],
    options: [
      { value: 'seg', label: 'Segunda' },
      { value: 'ter', label: 'Terça' },
      { value: 'qua', label: 'Quarta' },
      { value: 'qui', label: 'Quinta' },
      { value: 'sex', label: 'Sexta' },
      { value: 'sab', label: 'Sábado', description: 'Até 13h' },
    ],
  },
}

const box = (input: string) =>
  `<span class="cbg__box">${input}${iconSvg(Tick02Icon, 'cbg__mark cbg__mark--check', 3)}${iconSvg(MinusSignIcon, 'cbg__mark cbg__mark--mixed', 3)}</span>`

const port: VanillaPort = (p) => {
  const set = sets[String(p.content)] ?? sets.notifications
  const max = Math.max(0, Math.round(Number(p.max ?? 0)))
  const horizontal = p.orientation === 'horizontal'
  const withDescriptions = p.descriptions !== false
  const error = p.error === true
  const disabled = p.disabled === true
  const initial = error ? [] : set.initial
  const options = set.options.map((o) => ({ ...o, description: withDescriptions ? o.description : undefined }))
  const enabled = options.filter((o) => !o.disabled)
  const locked = initial.filter((v) => options.some((o) => o.value === v && o.disabled)).length
  const showAll = p.selectAll !== false && enabled.length > 0 && (max === 0 || max >= enabled.length + locked)
  const count = initial.length
  const full = max > 0 && count >= max
  const option = (o: Option) => {
    const on = initial.includes(o.value)
    const blocked = full && !on && !o.disabled
    return `      <label class="cbg__option${o.disabled ? ' cbg__option--disabled' : ''}">
        ${box(`<input type="checkbox" name="${set === sets.days ? 'dias' : set === sets.interests ? 'interesses' : 'emails'}" value="${o.value}"${on ? ' checked' : ''}${o.disabled ? ' disabled' : ''}${blocked ? ' aria-disabled="true"' : ''}${error ? ' aria-invalid="true"' : ''}>`)}
        <span class="cbg__text"><span class="cbg__label">${escapeHtml(o.label)}</span>${o.description ? `<span class="cbg__desc">${escapeHtml(o.description)}</span>` : ''}</span>
      </label>`
  }
  const counter = max > 0 ? `${count} de ${max} ${count === 1 ? 'escolhida' : 'escolhidas'}` : ''
  return {
    html: `<div class="cbg-demo">
  <fieldset class="cbg${horizontal ? ' cbg--horizontal' : ''}" data-checkbox-group${max > 0 ? ` data-max="${max}"` : ''}${error ? ' data-required' : ''}${disabled ? ' disabled' : ''}>
    <legend class="cbg__legend">${escapeHtml(set.label)}${error ? '<span class="cbg__required" aria-hidden="true">*</span>' : ''}</legend>
    <p class="cbg__hint" data-cbg-hint>${escapeHtml(set.hint)}</p>${
      showAll
        ? `
    <div class="cbg__all">
      <label class="cbg__option cbg__option--all">
        ${box(`<input type="checkbox" data-cbg-all${error ? ' aria-invalid="true"' : ''}>`)}
        <span class="cbg__text"><span class="cbg__label">Selecionar todos</span></span>
      </label>
    </div>`
        : ''
    }
    <div class="cbg__list${showAll && !horizontal ? ' cbg__list--indented' : ''}">
${options.map(option).join('\n')}
    </div>
    <div class="cbg__footer">${max > 0 ? `\n      <p class="cbg__count" aria-live="polite" data-cbg-count>${counter}</p>` : ''}
      <p class="cbg__error" data-cbg-error${error ? '' : ' hidden'}>${iconSvg(AlertCircleIcon)}<span>Escolha pelo menos uma opção para continuar.</span></p>
    </div>
  </fieldset>
</div>`,
    css: `.cbg-demo { width: min(${horizontal ? 460 : 360}px, 100%); font-family: system-ui, sans-serif; }
.cbg { min-width: 0; margin: 0; padding: 0; border: 0; }
.cbg__legend { padding: 0; margin-bottom: 4px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.cbg__required { margin-left: 2px; color: var(--color-fg-subtle); }
.cbg__hint { margin: 0 0 12px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.cbg__all { margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--color-border); }
.cbg__list { display: flex; flex-direction: column; gap: 12px; }
.cbg__list--indented { padding-left: 26px; }
.cbg--horizontal .cbg__list { flex-flow: row wrap; gap: 12px 24px; }
.cbg__option { display: flex; min-width: 0; align-items: flex-start; gap: 10px; cursor: pointer; }
.cbg__option:has(input:disabled),
.cbg__option:has(input[aria-disabled='true']) { opacity: 0.5; cursor: not-allowed; }
.cbg__box { position: relative; display: inline-grid; width: 16px; height: 16px; margin-top: 2px; flex-shrink: 0; place-items: center; }
.cbg__box input {
  position: absolute;
  inset: 0;
  width: 16px;
  height: 16px;
  margin: 0;
  appearance: none;
  border: 1px solid var(--color-border-strong);
  border-radius: 5px;
  background: var(--color-surface);
  cursor: inherit;
  transition: background-color 150ms, border-color 150ms;
}
.cbg__box input:hover { border-color: var(--color-fg-subtle); }
.cbg__box input:checked,
.cbg__box input:indeterminate { border-color: var(--color-primary); background: var(--color-primary); }
.cbg__box input:checked:hover { border-color: var(--color-primary-hover); background: var(--color-primary-hover); }
.cbg__box input[aria-invalid='true'] { border-color: var(--color-error); }
.cbg__box input:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.cbg__mark {
  position: relative;
  width: 12px;
  height: 12px;
  color: var(--color-primary-fg);
  pointer-events: none;
  opacity: 0;
  transform: scale(0.5);
  transition: opacity 150ms, transform 150ms;
}
.cbg__mark--mixed { position: absolute; }
.cbg__box input:checked:not(:indeterminate) ~ .cbg__mark--check,
.cbg__box input:indeterminate ~ .cbg__mark--mixed { opacity: 1; transform: none; }
.cbg__text { display: flex; min-width: 0; flex-direction: column; gap: 2px; }
.cbg__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.cbg__option--all .cbg__label { font-weight: 600; }
.cbg__desc { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.cbg__footer { display: flex; flex-direction: column; gap: 4px; margin-top: 12px; }
.cbg__footer:not(:has(> :not([hidden]))) { display: none; }
.cbg__count { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); font-variant-numeric: tabular-nums; }
.cbg__count[data-limit] { color: var(--color-warning); }
.cbg__error { display: flex; margin: 0; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 16px; color: var(--color-error); }
.cbg__error[hidden] { display: none; }
.cbg__error svg { width: 14px; height: 14px; margin-top: 1px; flex-shrink: 0; }
@media (prefers-reduced-motion: reduce) {
  .cbg__box input,
  .cbg__mark { transition: none; }
}`,
    js: `// Grupo de caixas de seleção: "Selecionar todos" parcial, limite e erro do grupo (sem biblioteca).
(() => {
  const options = {
    error: 'Escolha pelo menos uma opção para continuar.',
    onChange: (values, root) => {}, // os valores marcados
  }
  let uid = 0
  const ensureId = (el, prefix) => (el.id ||= prefix + '-' + ++uid)

  function checkboxGroup(root) {
    const all = root.querySelector('[data-cbg-all]')
    const boxes = [...root.querySelectorAll('.cbg__list input[type="checkbox"]')]
    const count = root.querySelector('[data-cbg-count]')
    const error = root.querySelector('[data-cbg-error]')
    const max = root.dataset.max ? Number(root.dataset.max) : Infinity
    let limitHit = false

    // Ligações para leitores de tela, com ids únicos (vários grupos na mesma página).
    boxes.forEach((input) => {
      const desc = input.closest('label').querySelector('.cbg__desc')
      if (desc) input.setAttribute('aria-describedby', ensureId(desc, 'cbg-desc'))
      ensureId(input, 'cbg-box')
    })
    if (all) all.setAttribute('aria-controls', boxes.filter((b) => !b.disabled).map((b) => b.id).join(' '))
    const described = [root.querySelector('[data-cbg-hint]'), count, error].filter(Boolean).map((el) => ensureId(el, 'cbg-msg'))
    root.setAttribute('aria-describedby', described.join(' '))

    function sync() {
      const enabled = boxes.filter((b) => !b.disabled)
      const checked = boxes.filter((b) => b.checked)
      const full = checked.length >= max
      if (!full) limitHit = false
      boxes.forEach((b) => {
        if (full && !b.checked && !b.disabled) b.setAttribute('aria-disabled', 'true')
        else b.removeAttribute('aria-disabled')
      })
      if (all) {
        const on = enabled.filter((b) => b.checked).length
        all.checked = on === enabled.length && on > 0
        all.indeterminate = on > 0 && on < enabled.length
      }
      if (count) {
        const n = checked.length
        count.textContent = n + ' de ' + max + ' ' + (n === 1 ? 'escolhida' : 'escolhidas') + (limitHit ? '. Desmarque uma opção para escolher outra.' : '')
        if (limitHit) count.dataset.limit = ''
        else delete count.dataset.limit
      }
      const missing = root.hasAttribute('data-required') && checked.length === 0
      if (error) error.hidden = !missing
      ;[all, ...boxes].forEach((b) => {
        if (!b) return
        if (missing) b.setAttribute('aria-invalid', 'true')
        else b.removeAttribute('aria-invalid')
      })
    }

    boxes.forEach((b) =>
      b.addEventListener('click', (e) => {
        // No limite: a caixa continua alcançável, mas não marca, e o contador explica.
        if (b.getAttribute('aria-disabled') === 'true') {
          e.preventDefault()
          limitHit = true
          sync()
        }
      }),
    )
    root.addEventListener('change', (e) => {
      if (e.target === all) {
        const enabled = boxes.filter((b) => !b.disabled)
        const turnOn = !enabled.every((b) => b.checked)
        enabled.forEach((b) => (b.checked = turnOn))
      }
      limitHit = false
      sync()
      options.onChange(boxes.filter((b) => b.checked).map((b) => b.value), root)
    })
    sync()
  }

  document.querySelectorAll('[data-checkbox-group]').forEach(checkboxGroup)
})()
`,
  }
}

export default port
