import { StarIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Avaliação em HTML, CSS e JavaScript puro (porte de rating/Rating.tsx): estrelas como grupo de botões de
 * opção (uma parada de Tab, setas mudam a nota, Home e End vão aos extremos, Delete apaga quando pode),
 * prévia ao passar o mouse, meias estrelas e um texto por nota. Somente leitura vira uma imagem com a nota
 * no nome, sem script.
 */
const WORDS = ['Péssima', 'Ruim', 'Regular', 'Boa', 'Ótima']
const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
const stars = (n: number) => `${number.format(n)} ${n < 2 ? 'estrela' : 'estrelas'}`

const port: VanillaPort = (p) => {
  const max = Math.min(10, Math.max(3, Math.round(Number(p.max ?? 5))))
  const allowHalf = p.allowHalf === true
  const step = allowHalf ? 0.5 : 1
  const value = Math.min(max, Math.max(0, Math.round(Number(p.value ?? 4) / step) * step))
  const readOnly = p.readOnly === true
  const disabled = p.disabled === true
  const size = ['sm', 'md', 'lg'].includes(String(p.size)) ? String(p.size) : 'md'
  const labels = p.words !== false && max === 5 ? WORDS : undefined
  const showValue = p.showValue === true
  const label = readOnly ? 'Nota média da loja' : 'Como foi a sua entrega?'
  const word = (v: number) => (labels && v > 0 ? labels[Math.ceil(v) - 1] : undefined)
  const optionName = (v: number) => [stars(v), word(v)].filter(Boolean).join(', ')
  const tabStop = value > 0 ? value : step
  const readout = [showValue && value > 0 ? number.format(value) : '', word(value) ?? ''].filter(Boolean).join(' · ')
  const icon = (i: number) =>
    `<span class="rating__icon" aria-hidden="true">${iconSvg(StarIcon, '', 1.5)}<span class="rating__fill" style="width: ${Math.min(1, Math.max(0, value - i)) * 100}%">${iconSvg(StarIcon, '', 1.5)}</span></span>`
  const starsHtml = Array.from({ length: max }, (_, i) => {
    if (readOnly) return `      <span class="rating__star">${icon(i)}</span>`
    const halves = allowHalf ? [i + 0.5, i + 1] : [i + 1]
    const hits = halves
      .map(
        (v, h) =>
          `<span role="radio" class="rating__hit${halves.length === 1 ? '' : h === 0 ? ' rating__hit--left' : ' rating__hit--right'}" aria-checked="${v === value}" aria-label="${optionName(v)}"${disabled ? ' aria-disabled="true"' : ''} tabindex="${!disabled && v === tabStop ? 0 : -1}" data-value="${v}"></span>`,
      )
      .join('')
    return `      <span class="rating__star">${icon(i)}${hits}</span>`
  }).join('\n')
  const group = readOnly
    ? `<div class="rating__stars" role="img" aria-label="${escapeHtml(`${label}: ${number.format(value)} de ${max}${word(value) ? `, ${word(value)}` : ''}`)}">`
    : `<div class="rating__stars" role="radiogroup" aria-label="${label}"${disabled ? ' aria-disabled="true"' : ''} data-rating-group>`
  const note = readOnly ? 'Média de 128 avaliações' : value > 0 ? `Nota escolhida: ${number.format(value)} de ${max}` : 'Nenhuma nota ainda'
  return {
    html: `<div class="rating rating--${size}${disabled ? ' rating--disabled' : ''}" data-rating data-value="${value}" data-max="${max}" data-step="${step}"${p.clearable !== false ? ' data-clearable' : ''}${readOnly ? ' data-readonly' : ''}${labels ? ` data-words="${labels.join('|')}"` : ''}${showValue ? ' data-show-value' : ''}>
  <span class="rating__label">${label}</span>
  <div class="rating__row">
    ${group}
${starsHtml}
    </div>${labels || showValue ? `\n    <span class="rating__readout" aria-hidden="true" data-rating-readout>${readout}</span>` : ''}
  </div>
  <input type="hidden" name="nota" value="${value}">
  <p class="rating__note" data-rating-note>${note}</p>
</div>`,
    css: `.rating {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  font-family: system-ui, sans-serif;
}
.rating__label { font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.rating__row { display: flex; align-items: center; gap: 8px; }
.rating__stars { display: flex; align-items: center; margin: -4px; }
.rating--disabled .rating__stars { opacity: 0.5; }
.rating__star {
  position: relative;
  display: inline-flex;
  padding: 4px;
  border-radius: 12px;
  transition: transform 150ms;
}
.rating__stars[role='radiogroup']:not([aria-disabled]) .rating__star:hover { transform: scale(1.1); }
.rating__star:has(:focus-visible) { outline: 2px solid var(--color-ring); outline-offset: -1px; }
.rating__icon { position: relative; display: inline-flex; color: color-mix(in srgb, var(--color-fg-subtle) 45%, transparent); }
.rating__fill {
  position: absolute;
  inset: 0 auto 0 0;
  overflow: hidden;
  color: var(--color-accent);
  transition: color 150ms;
}
.rating__fill svg path { fill: currentColor; }
.rating[data-hovering] .rating__fill { color: color-mix(in srgb, var(--color-accent) 75%, transparent); }
.rating__icon svg { flex-shrink: 0; max-width: none; }
.rating--sm .rating__icon svg { width: 16px; height: 16px; }
.rating--md .rating__icon svg { width: 24px; height: 24px; }
.rating--lg .rating__icon svg { width: 32px; height: 32px; }
.rating__hit { position: absolute; inset: 0; cursor: pointer; outline: none; }
.rating__hit--left { right: 50%; }
.rating__hit--right { left: 50%; }
.rating__hit[aria-disabled='true'] { cursor: not-allowed; }
.rating__readout { min-width: 4ch; color: var(--color-fg-muted); font-variant-numeric: tabular-nums; }
.rating--sm .rating__readout { font-size: 12px; }
.rating--md .rating__readout { font-size: 14px; }
.rating--lg .rating__readout { font-size: 16px; }
.rating__note { margin: 2px 0 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
@media (prefers-reduced-motion: reduce) {
  .rating__star,
  .rating__fill { transition: none; }
  .rating__stars[role='radiogroup']:not([aria-disabled]) .rating__star:hover { transform: none; }
}`,
    js: `// Avaliação: estrelas como grupo de botões de opção, com prévia ao passar o mouse (sem biblioteca).
(() => {
  const options = {
    onChange: (value, root) => {}, // a nota nova (0 quando apagada)
  }
  const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })
  let uid = 0

  function rating(root) {
    const group = root.querySelector('[data-rating-group]')
    if (!group || root.hasAttribute('data-readonly')) return // somente leitura: só a imagem
    const label = root.querySelector('.rating__label')
    label.id ||= 'rating-label-' + ++uid
    group.removeAttribute('aria-label')
    group.setAttribute('aria-labelledby', label.id)
    const max = Number(root.dataset.max)
    const step = Number(root.dataset.step)
    const words = root.dataset.words ? root.dataset.words.split('|') : null
    const disabled = group.hasAttribute('aria-disabled')
    const radios = [...group.querySelectorAll('[role="radio"]')]
    const fills = [...group.querySelectorAll('.rating__fill')]
    const readout = root.querySelector('[data-rating-readout]')
    const input = root.querySelector('input[type="hidden"]')
    const note = root.querySelector('[data-rating-note]')
    let value = Number(root.dataset.value)
    let hover = null
    const word = (v) => (words && v > 0 ? words[Math.ceil(v) - 1] : '')

    function paint() {
      const shown = hover ?? value
      fills.forEach((fill, i) => (fill.style.width = Math.min(1, Math.max(0, shown - i)) * 100 + '%'))
      if (hover === null) delete root.dataset.hovering
      else root.dataset.hovering = ''
      if (readout) readout.textContent = [root.hasAttribute('data-show-value') && shown > 0 ? number.format(shown) : '', word(shown)].filter(Boolean).join(' · ')
    }
    function set(next, focus) {
      value = next
      root.dataset.value = String(next)
      const stop = next > 0 ? next : step
      radios.forEach((r) => {
        const v = Number(r.dataset.value)
        r.setAttribute('aria-checked', String(v === next))
        r.tabIndex = v === stop ? 0 : -1
      })
      if (input) input.value = String(next)
      if (note) note.textContent = next > 0 ? 'Nota escolhida: ' + number.format(next) + ' de ' + max : 'Nenhuma nota ainda'
      paint()
      if (focus) radios.find((r) => Number(r.dataset.value) === Math.max(next, step))?.focus()
      options.onChange(next, root)
    }

    if (disabled) return
    radios.forEach((r) => {
      r.addEventListener('pointerenter', () => {
        hover = Number(r.dataset.value)
        paint()
      })
      r.addEventListener('click', () => {
        const v = Number(r.dataset.value)
        hover = null // apagar com o ponteiro parado em cima mostra o vazio na hora
        set(root.hasAttribute('data-clearable') && v === value ? 0 : v, false)
      })
      r.addEventListener('keydown', (e) => {
        let next
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') next = Math.min(max, value + step)
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') next = Math.max(step, value - step)
        else if (e.key === 'Home') next = step
        else if (e.key === 'End') next = max
        else if (e.key === ' ' || e.key === 'Enter') next = Number(r.dataset.value)
        else if ((e.key === 'Delete' || e.key === 'Backspace') && root.hasAttribute('data-clearable')) next = 0
        else return
        e.preventDefault()
        hover = null
        set(next, true)
      })
    })
    group.addEventListener('pointerleave', () => {
      hover = null
      paint()
    })
  }

  document.querySelectorAll('[data-rating]').forEach(rating)
})()
`,
  }
}

export default port
