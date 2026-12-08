import { ArrowDown01Icon, Cancel01Icon, FilterIcon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { jsString } from '../../animations/vanilla/html-text'

/**
 * Barra de filtros em HTML, CSS e JavaScript puro (porte de filter-bar/FilterBar.tsx): busca, um botão por
 * critério que abre uma lista (listbox) com a contagem de cada opção, etiquetas removíveis do que está
 * aplicado, Limpar filtros e o número de resultados anunciado sem interromper. Dentro da lista, setas, Home e
 * End andam, Espaço ou Enter marcam e Esc fecha e devolve o foco ao botão. Critérios com 7 opções ou mais
 * ganham uma busca própria (combobox). Depois de remover uma etiqueta, o foco vai para a seguinte.
 */
const ORDERS = [
  ['4821', 'Ana Souza', '/fotos/pessoas/ana.webp', 'São Paulo', 'paid', 'pix', 189.9],
  ['4820', 'Rafael Lima', '/fotos/pessoas/rafael.webp', 'Curitiba', 'pending', 'boleto', 412.5],
  ['4819', 'Camila Rocha', '/fotos/pessoas/camila.webp', 'Recife', 'paid', 'card', 89],
  ['4818', 'Diego Martins', '/fotos/pessoas/diego.webp', 'São Paulo', 'canceled', 'card', 1250],
  ['4817', 'Juliana Prado', '/fotos/pessoas/juliana.webp', 'Belo Horizonte', 'paid', 'pix', 64.9],
  ['4816', 'Lucas Ferreira', '/fotos/pessoas/lucas.webp', 'Porto Alegre', 'refunded', 'card', 299],
  ['4815', 'Mariana Alves', '/fotos/pessoas/mariana.webp', 'Salvador', 'paid', 'boleto', 540],
  ['4814', 'Pedro Santos', '/fotos/pessoas/pedro.webp', 'Curitiba', 'paid', 'pix', 120],
  ['4813', 'Fernanda Dias', '/fotos/pessoas/fernanda.webp', 'Fortaleza', 'pending', 'pix', 75.4],
  ['4812', 'Thiago Moreira', '/fotos/pessoas/thiago.webp', 'Rio de Janeiro', 'paid', 'card', 980],
  ['4811', 'Beatriz Gomes', '/fotos/pessoas/beatriz.webp', 'Rio de Janeiro', 'canceled', 'pix', 45],
  ['4810', 'Gabriel Nunes', '/fotos/pessoas/gabriel.webp', 'Manaus', 'paid', 'card', 310],
  ['4809', 'Larissa Costa', '/fotos/pessoas/larissa.webp', 'São Paulo', 'pending', 'card', 159.9],
  ['4808', 'Marcos Ribeiro', '/fotos/pessoas/marcos.webp', 'Belo Horizonte', 'paid', 'boleto', 720],
] as const
const STARTS: Record<string, Record<string, string[]>> = {
  none: {},
  applied: { status: ['paid'], city: ['São Paulo', 'Curitiba'] },
  empty: { status: ['refunded'], payment: ['pix'] },
}
const FACETS = [
  { id: 'status', label: 'Status', options: [['paid', 'Pago'], ['pending', 'Pendente'], ['canceled', 'Cancelado'], ['refunded', 'Reembolsado']] },
  { id: 'payment', label: 'Pagamento', options: [['pix', 'Pix'], ['card', 'Cartão'], ['boleto', 'Boleto']] },
  { id: 'city', label: 'Cidade', options: [...new Set(ORDERS.map((o) => o[3] as string))].sort((a, b) => a.localeCompare(b, 'pt-BR')).map((c) => [c, c]) },
]

const port: VanillaPort = (p) => {
  const size = p.size === 'sm' ? 'sm' : 'md'
  const start = STARTS[String(p.start)] ? String(p.start) : 'applied'
  const single = p.paymentMode === 'single'
  const showSearch = p.showSearch !== false
  const showChips = p.showChips !== false
  const showCount = p.showCount !== false
  const disabled = p.disabled === true
  const dis = disabled ? ' disabled' : ''
  const facets = FACETS.map(
    (f) => `      <div class="filter__facet" data-filter-facet="${f.id}"${single && f.id === 'payment' ? ' data-single' : ''}>
        <button type="button" class="filter__trigger" aria-haspopup="listbox" aria-expanded="false"${dis}>
          ${iconSvg(FilterIcon, 'filter__icon')}<span class="filter__name">${f.label}</span><span class="filter__bar" aria-hidden="true" hidden></span><span class="filter__summary" hidden></span>${iconSvg(ArrowDown01Icon, 'filter__icon filter__caret')}
        </button>
      </div>`,
  ).join('\n')
  return {
    html: `<div class="filter-demo">
  <div class="filter filter--${size}" role="group" aria-label="Filtros" data-filter-bar data-value="${JSON.stringify(STARTS[start]).replace(/"/g, '&quot;')}"${showChips ? ' data-chips' : ''}${disabled ? ' data-disabled' : ''}>
    <div class="filter__row">${
      showSearch
        ? `
      <div class="filter__search">
        <label class="filter__sr">Buscar</label>
        ${iconSvg(Search01Icon, 'filter__search-icon')}
        <input type="search" class="filter__input" placeholder="Buscar cliente ou pedido"${dis}>
      </div>`
        : ''
    }
${facets}
      <button type="button" class="filter__clear" data-filter-clear hidden${dis}>${iconSvg(Cancel01Icon, 'filter__icon')} Limpar filtros</button>${
        showCount ? '\n      <p class="filter__count" aria-live="polite" aria-atomic="true" data-filter-count></p>' : ''
      }
    </div>
    <ul class="filter__chips" aria-label="Filtros aplicados" hidden></ul>
  </div>
  <ul class="filter-demo__list" aria-label="Pedidos" data-filter-results></ul>
</div>`,
    css: `.filter-demo { display: flex; width: min(640px, 100%); flex-direction: column; gap: 12px; font-family: system-ui, sans-serif; }
.filter { display: flex; width: 100%; min-width: 0; flex-direction: column; gap: 8px; container-type: inline-size; }
.filter__row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.filter__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.filter--md { --filter-h: 32px; --filter-text: 14px; --filter-line: 20px; }
.filter--sm { --filter-h: 28px; --filter-text: 12px; --filter-line: 16px; }
.filter__search { position: relative; width: 100%; }
@container (min-width: 32rem) { .filter__search { width: 224px; } }
.filter__search-icon { position: absolute; top: 50%; left: 10px; width: 16px; height: 16px; color: var(--color-fg-subtle); pointer-events: none; transform: translateY(-50%); }
.filter__input {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  height: var(--filter-h);
  padding: 0 10px 0 32px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-surface);
  color: var(--color-fg);
  font: inherit;
  font-size: var(--filter-text);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 6%, transparent);
  transition: border-color 150ms, box-shadow 150ms;
}
.filter__input::placeholder { color: var(--color-fg-subtle); }
.filter__input:focus-visible { border-color: var(--color-primary); outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
.filter__input:disabled { cursor: not-allowed; opacity: 0.5; }
@media (pointer: coarse) { .filter__input, .filter__panel-input { font-size: 16px; } }
.filter__facet { position: relative; max-width: 100%; min-width: 0; flex-shrink: 0; }
.filter__trigger, .filter__clear {
  display: inline-flex;
  box-sizing: border-box;
  max-width: 100%;
  min-width: 0;
  height: var(--filter-h);
  align-items: center;
  gap: 6px;
  border-radius: 12px;
  font: inherit;
  font-size: var(--filter-text);
  line-height: var(--filter-line);
  font-weight: 500;
  cursor: pointer;
  transition: background-color 150ms, border-color 150ms, color 150ms;
}
.filter__trigger {
  padding: 0 10px;
  border: 1px solid var(--color-border-strong);
  background: var(--color-surface);
  color: var(--color-fg);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 6%, transparent);
}
.filter__trigger:hover { background: var(--color-muted); }
.filter__trigger[data-active] { border-color: color-mix(in srgb, var(--color-primary) 40%, transparent); background: color-mix(in srgb, var(--color-primary) 10%, transparent); }
.filter__trigger[data-active]:hover { background: color-mix(in srgb, var(--color-primary) 15%, transparent); }
.filter__trigger:focus-visible, .filter__clear:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.filter__trigger:disabled, .filter__clear:disabled { cursor: not-allowed; opacity: 0.5; }
.filter__icon { width: 14px; height: 14px; flex-shrink: 0; color: var(--color-fg-subtle); }
.filter__clear .filter__icon { color: currentColor; }
.filter__caret { transition: transform 150ms; }
.filter__trigger[aria-expanded='true'] .filter__caret { transform: rotate(180deg); }
.filter__name { flex-shrink: 0; }
.filter__bar { width: 1px; height: 14px; flex-shrink: 0; background: var(--color-border-strong); }
.filter__summary { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 400; color: var(--color-fg-muted); }
.filter__bar[hidden], .filter__summary[hidden], .filter__clear[hidden], .filter__chips[hidden] { display: none; }
.filter__clear { flex-shrink: 0; padding: 0 8px; border: 0; background: transparent; color: var(--color-fg-muted); }
.filter__clear:hover:not(:disabled) { background: var(--color-muted); color: var(--color-fg); }
.filter__count { flex-shrink: 0; margin: 0 0 0 auto; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
.filter__chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 0; padding: 0; list-style: none; }
.filter__chip {
  display: inline-flex;
  max-width: 100%;
  min-width: 0;
  align-items: center;
  gap: 4px;
  padding: 2px 2px 2px 10px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-muted);
  font-size: 12px;
  line-height: 16px;
  color: var(--color-fg);
}
.filter__chip-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.filter__chip-facet { color: var(--color-fg-muted); }
.filter__chip-remove {
  display: grid;
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-fg-subtle);
  cursor: pointer;
}
.filter__chip-remove svg { width: 12px; height: 12px; }
.filter__chip-remove:hover:not(:disabled) { background: var(--color-surface); color: var(--color-fg); }
.filter__chip-remove:focus-visible { outline: 2px solid var(--color-ring); }
@media (pointer: coarse) { .filter__chip-remove { width: 28px; height: 28px; } }
.filter__panel {
  position: absolute;
  z-index: 60;
  top: calc(100% + 4px);
  left: 0;
  display: flex;
  box-sizing: border-box;
  width: 240px;
  max-width: calc(100vw - 1rem);
  flex-direction: column;
  border: 1px solid var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface-overlay);
  box-shadow: var(--shadow-lg);
  transform-origin: top left;
  animation: filter-in 180ms cubic-bezier(0.2, 0, 0, 1) both;
}
.filter__panel[hidden] { display: none; }
@keyframes filter-in { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
.filter__panel-search { position: relative; padding: 4px; border-bottom: 1px solid var(--color-border); }
.filter__panel-search .filter__search-icon { left: 12px; width: 14px; height: 14px; }
.filter__panel-input {
  box-sizing: border-box;
  width: 100%;
  height: 28px;
  padding: 0 8px 0 28px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: inherit;
  font-size: 14px;
  outline: none;
}
.filter__panel-input::placeholder { color: var(--color-fg-subtle); }
.filter__list { max-height: 256px; margin: 0; padding: 4px; overflow-y: auto; overscroll-behavior: contain; list-style: none; outline: none; }
.filter__list:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.filter__option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-fg);
  cursor: default;
}
@media (pointer: coarse) { .filter__option { padding: 10px 8px; } }
.filter__option[data-active] { background: var(--color-muted); }
.filter__option[data-zero]:not([aria-selected='true']) { color: var(--color-fg-subtle); }
.filter__box {
  display: grid;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid var(--color-border-strong);
  border-radius: 4px;
  background: var(--color-surface);
  color: var(--color-primary-fg);
  transition: background-color 150ms, border-color 150ms;
}
.filter__box--radio { border-radius: 999px; }
.filter__box svg, .filter__dot { display: none; }
.filter__box svg { width: 12px; height: 12px; }
.filter__dot { width: 6px; height: 6px; border-radius: 999px; background: currentColor; }
.filter__option[aria-selected='true'] .filter__box { border-color: var(--color-primary); background: var(--color-primary); }
.filter__option[aria-selected='true'] .filter__box svg,
.filter__option[aria-selected='true'] .filter__dot { display: block; }
.filter__option-label { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.filter__option-count { font: 400 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; color: var(--color-fg-subtle); }
.filter__empty { padding: 24px 8px; text-align: center; font-size: 14px; color: var(--color-fg-subtle); }
.filter__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-top: 1px solid var(--color-border); }
.filter__foot-count { font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
.filter__foot-clear { padding: 2px 6px; border: 0; border-radius: 4px; background: transparent; color: var(--color-fg); font: 500 12px/16px system-ui, sans-serif; cursor: pointer; }
.filter__foot-clear:hover:not(:disabled) { background: var(--color-muted); }
.filter__foot-clear:focus-visible { outline: 2px solid var(--color-ring); }
.filter__foot-clear:disabled { opacity: 0.4; cursor: default; }
.filter-demo__list { margin: 0; padding: 0; overflow: hidden; border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); list-style: none; }
.filter-demo__list > li + li { border-top: 1px solid var(--color-border); }
.filter-demo__order { display: flex; align-items: center; gap: 12px; padding: 8px 12px; font-size: 14px; line-height: 20px; }
.filter-demo__photo { width: 28px; height: 28px; flex-shrink: 0; border-radius: 999px; object-fit: cover; }
.filter-demo__who { min-width: 0; flex: 1; }
.filter-demo__who span { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.filter-demo__client { color: var(--color-fg); }
.filter-demo__sub { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.filter-demo__status { flex-shrink: 0; font-size: 12px; color: var(--color-fg-muted); }
.filter-demo__total { width: 80px; flex-shrink: 0; text-align: right; font-variant-numeric: tabular-nums; color: var(--color-fg); }
.filter-demo__empty { padding: 24px 12px; text-align: center; font-size: 14px; color: var(--color-fg-muted); }
.filter-demo__more { padding: 8px 12px; font-size: 12px; color: var(--color-fg-subtle); }
@media (prefers-reduced-motion: reduce) {
  .filter__panel { animation: none; }
  .filter__input, .filter__trigger, .filter__clear, .filter__caret, .filter__box { transition: none; }
}`,
    js: `// Barra de filtros: busca, critérios em listas com contagem, etiquetas e Limpar filtros (sem biblioteca).
(() => {
  const options = {
    searchFrom: 7, // um critério com tantas opções ou mais ganha busca própria
    // Os dados da demonstração: troque pelos seus. Cada pedido: [número, cliente, foto, cidade, status, pagamento, total].
    orders: ${JSON.stringify(ORDERS)},
    facets: ${JSON.stringify(FACETS)},
    onChange: (value, search, root) => {}, // { status: ['paid'], ... } e o texto da busca
  }
  const { orders, facets } = options
  const statusLabel = Object.fromEntries(facets[0].options)
  const paymentLabel = Object.fromEntries(facets[1].options)
  const fields = { status: (o) => o[4], payment: (o) => o[5], city: (o) => o[3] }
  const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const normalize = (t) => t.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toLowerCase()
  const selectedText = (n) => (n === 1 ? '1 selecionado' : n + ' selecionados')
  const resultsText = (n) => (n === 0 ? 'Nenhum resultado' : n === 1 ? '1 resultado' : n.toLocaleString('pt-BR') + ' resultados')
  const touchOnly = () => matchMedia('(hover: none) and (pointer: coarse)').matches
  const tick = ${jsString(iconSvg(Tick02Icon, '', 3))}
  const cancel = ${jsString(iconSvg(Cancel01Icon))}
  const searchIcon = ${jsString(iconSvg(Search01Icon, 'filter__search-icon'))}
  const el = (tag, cls, text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text !== undefined) e.textContent = text
    return e
  }
  let uid = 0

  function bar(root) {
    const id = ++uid
    const disabled = root.hasAttribute('data-disabled')
    const demo = root.closest('.filter-demo')
    const results = demo?.querySelector('[data-filter-results]')
    const search = root.querySelector('.filter__input')
    const clear = root.querySelector('[data-filter-clear]')
    const count = root.querySelector('[data-filter-count]')
    const chips = root.querySelector('.filter__chips')
    let value = JSON.parse(root.dataset.value || '{}')
    if (search) {
      search.id = 'filter-' + id + '-search'
      root.querySelector('.filter__search label').htmlFor = search.id
    }
    const text = () => (search ? search.value : '')
    const matches = (o, skip) => {
      const q = text().trim().toLowerCase()
      if (q && !(o[1] + ' ' + o[0]).toLowerCase().includes(q)) return false
      return Object.keys(fields).every((f) => f === skip || !(value[f] && value[f].length) || value[f].includes(fields[f](o)))
    }
    const countOf = (f, v) => orders.filter((o) => matches(o, f) && fields[f](o) === v).length

    const menus = [...root.querySelectorAll('[data-filter-facet]')].map((wrap) => menu(wrap))

    function setValue(next) {
      value = next
      render()
      options.onChange(value, text(), root)
    }

    function render() {
      const applied = facets.flatMap((f) => (value[f.id] || []).map((v) => ({ facet: f, label: (f.options.find((o) => o[0] === v) || [v, v])[1], value: v })))
      clear.hidden = applied.length === 0 && text().trim() === ''
      menus.forEach((m) => m.paint())
      const list = orders.filter((o) => matches(o))
      if (count) count.textContent = resultsText(list.length)
      chips.replaceChildren()
      chips.hidden = !root.hasAttribute('data-chips') || applied.length === 0
      applied.forEach((a, i) => {
        const li = el('li', 'filter__chip')
        const span = el('span', 'filter__chip-text')
        span.append(el('span', 'filter__chip-facet', a.facet.label + ':'), ' ' + a.label)
        const button = el('button', 'filter__chip-remove')
        button.type = 'button'
        button.disabled = disabled
        button.dataset.chipRemove = ''
        button.setAttribute('aria-label', 'Remover filtro ' + a.facet.label + ': ' + a.label)
        button.innerHTML = cancel
        button.addEventListener('click', () => {
          setValue({ ...value, [a.facet.id]: value[a.facet.id].filter((v) => v !== a.value) })
          // O foco vai para a etiqueta que tomou o lugar (ou para o botão do critério).
          const left = chips.querySelectorAll('[data-chip-remove]')
          ;(left[Math.min(i, left.length - 1)] || root.querySelector('[data-filter-facet="' + a.facet.id + '"] .filter__trigger')).focus()
        })
        li.append(span, button)
        chips.append(li)
      })
      if (!results) return
      results.replaceChildren()
      list.slice(0, 4).forEach((o) => {
        const li = el('li', 'filter-demo__order')
        const img = el('img', 'filter-demo__photo')
        Object.assign(img, { src: o[2], alt: '', width: 28, height: 28, loading: 'lazy', decoding: 'async' })
        const who = el('span', 'filter-demo__who')
        who.append(el('span', 'filter-demo__client', o[1]), el('span', 'filter-demo__sub', '#' + o[0] + ' · ' + o[3] + ' · ' + paymentLabel[o[5]]))
        li.append(img, who, el('span', 'filter-demo__status', statusLabel[o[4]]), el('span', 'filter-demo__total', brl(o[6])))
        results.append(li)
      })
      if (list.length === 0) results.append(el('li', 'filter-demo__empty', 'Nenhum pedido com esses filtros. Remova um filtro ou clique em Limpar filtros.'))
      if (list.length > 4) results.append(el('li', 'filter-demo__more', 'E mais ' + (list.length - 4) + ' pedidos'))
    }

    function menu(wrap) {
      const facet = facets.find((f) => f.id === wrap.dataset.filterFacet)
      const multiple = !wrap.hasAttribute('data-single')
      const searchable = facet.options.length >= options.searchFrom
      const trigger = wrap.querySelector('.filter__trigger')
      const summary = trigger.querySelector('.filter__summary')
      const sep = trigger.querySelector('.filter__bar')
      const listId = 'filter-' + id + '-' + facet.id
      let panel = null
      let input = null
      let list = null
      let foot = null
      let footClear = null
      let query = ''
      let active = 0
      let filtered = facet.options
      const selected = () => value[facet.id] || []

      function build() {
        panel = el('div', 'filter__panel')
        panel.hidden = true
        if (searchable) {
          const box = el('div', 'filter__panel-search')
          box.innerHTML = searchIcon
          input = el('input', 'filter__panel-input')
          input.setAttribute('role', 'combobox')
          input.setAttribute('aria-label', 'Buscar: ' + facet.label)
          input.setAttribute('aria-expanded', 'true')
          input.setAttribute('aria-controls', listId)
          input.setAttribute('aria-autocomplete', 'list')
          input.placeholder = 'Buscar ' + facet.label.toLowerCase()
          input.addEventListener('input', () => {
            query = input.value
            active = 0
            paintList()
          })
          input.addEventListener('keydown', onKey)
          box.append(input)
          panel.append(box)
        }
        list = el('ul', 'filter__list')
        list.id = listId
        list.setAttribute('role', 'listbox')
        list.tabIndex = searchable ? -1 : 0
        list.setAttribute('aria-label', facet.label)
        if (multiple) list.setAttribute('aria-multiselectable', 'true')
        list.addEventListener('keydown', onKey)
        const bottom = el('div', 'filter__foot')
        foot = el('span', 'filter__foot-count')
        footClear = el('button', 'filter__foot-clear', 'Limpar seleção')
        footClear.type = 'button'
        footClear.addEventListener('click', () => {
          setValue({ ...value, [facet.id]: [] })
          ;(input || list).focus()
        })
        bottom.append(foot, footClear)
        panel.append(list, bottom)
        panel.addEventListener('focusout', (e) => {
          const next = e.relatedTarget
          if (next && !panel.contains(next) && next !== trigger) close(false)
        })
        panel.addEventListener('keydown', (e) => {
          if (e.key !== 'Escape') return
          e.preventDefault()
          e.stopPropagation()
          close(true)
        })
        wrap.append(panel)
      }

      function paintList() {
        if (!panel) return
        const q = normalize(query.trim())
        filtered = q ? facet.options.filter((o) => normalize(o[1]).includes(q)) : facet.options
        const sel = selected()
        list.replaceChildren()
        filtered.forEach(([v, label], i) => {
          const on = sel.includes(v)
          const n = countOf(facet.id, v)
          const li = el('li', 'filter__option')
          li.id = listId + '-' + i
          li.setAttribute('role', 'option')
          li.setAttribute('aria-selected', String(on))
          if (n === 0) li.dataset.zero = ''
          if (i === active) li.dataset.active = ''
          const box = el('span', 'filter__box' + (multiple ? '' : ' filter__box--radio'))
          box.setAttribute('aria-hidden', 'true')
          if (multiple) box.innerHTML = tick
          else box.append(el('span', 'filter__dot'))
          li.append(box, el('span', 'filter__option-label', label), el('span', 'filter__option-count', String(n)))
          li.addEventListener('pointerdown', (e) => e.preventDefault())
          li.addEventListener('pointermove', () => {
            if (active !== i) {
              active = i
              paintActive()
            }
          })
          li.addEventListener('click', () => toggle(v))
          list.append(li)
        })
        if (filtered.length === 0) list.append(el('li', 'filter__empty', 'Nada encontrado'))
        foot.textContent = sel.length ? selectedText(sel.length) : ''
        footClear.disabled = sel.length === 0
        paintActive()
      }
      function paintActive() {
        list.querySelectorAll('[role="option"]').forEach((o, i) => o.toggleAttribute('data-active', i === active))
        const current = filtered[active] ? listId + '-' + active : null
        const owner = searchable ? input : list
        if (current) owner.setAttribute('aria-activedescendant', current)
        else owner.removeAttribute('aria-activedescendant')
        if (current) document.getElementById(current)?.scrollIntoView({ block: 'nearest' })
      }
      function open() {
        if (!panel) build()
        query = ''
        if (input) input.value = ''
        active = Math.max(0, facet.options.findIndex((o) => selected().includes(o[0])))
        panel.hidden = false
        trigger.setAttribute('aria-expanded', 'true')
        trigger.setAttribute('aria-controls', listId)
        paintList()
        // Sem foco na busca em tela só de toque: o teclado virtual cobriria a lista.
        ;(searchable && !touchOnly() ? input : list).focus({ preventScroll: true })
        document.addEventListener('pointerdown', outside, true)
      }
      function close(focusTrigger) {
        if (!panel || panel.hidden) return
        panel.hidden = true
        trigger.setAttribute('aria-expanded', 'false')
        trigger.removeAttribute('aria-controls')
        document.removeEventListener('pointerdown', outside, true)
        if (focusTrigger) trigger.focus()
      }
      function outside(e) {
        if (!wrap.contains(e.target)) close(false)
      }
      function toggle(v) {
        const sel = selected()
        if (!multiple) {
          setValue({ ...value, [facet.id]: sel[0] === v ? [] : [v] })
          close(true)
          return
        }
        setValue({ ...value, [facet.id]: sel.includes(v) ? sel.filter((x) => x !== v) : [...sel, v] })
      }
      function onKey(e) {
        const n = filtered.length
        const inSearch = e.currentTarget === input
        if (e.key === 'ArrowDown') active = n ? (active + 1) % n : 0
        else if (e.key === 'ArrowUp') active = n ? (active - 1 + n) % n : 0
        else if (e.key === 'Home' && !inSearch) active = 0
        else if (e.key === 'End' && !inSearch) active = Math.max(0, n - 1)
        else if ((e.key === 'Enter' || (e.key === ' ' && !inSearch)) && filtered[active]) {
          e.preventDefault()
          toggle(filtered[active][0])
          return
        } else return
        e.preventDefault()
        paintActive()
      }
      trigger.addEventListener('click', () => (panel && !panel.hidden ? close(false) : open()))
      trigger.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown' && (!panel || panel.hidden)) {
          e.preventDefault()
          open()
        } else if (e.key === 'Escape') close(false)
      })

      return {
        paint() {
          const sel = selected()
          const first = facet.options.find((o) => o[0] === sel[0])
          const text = sel.length === 0 ? '' : sel.length === 1 || !multiple ? (first ? first[1] : sel[0]) : selectedText(sel.length)
          summary.textContent = text
          summary.hidden = sep.hidden = !text
          trigger.toggleAttribute('data-active', sel.length > 0)
          if (panel && !panel.hidden) paintList()
        },
      }
    }

    search?.addEventListener('input', () => {
      render()
      options.onChange(value, text(), root)
    })
    clear.addEventListener('click', () => {
      if (search) search.value = ''
      setValue(Object.fromEntries(facets.map((f) => [f.id, []])))
      ;(search || root.querySelector('.filter__trigger')).focus()
    })
    render()
  }

  document.querySelectorAll('[data-filter-bar]').forEach(bar)
})()
`,
  }
}

export default port
