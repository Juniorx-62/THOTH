import { ArchiveIcon, Cancel01Icon, Delete02Icon, Download01Icon, TruckIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Barra de ações em HTML, CSS e JavaScript puro (porte de action-bar/ActionBar.tsx, com a lista de pedidos
 * da demonstração): aparece quando há itens marcados, diz quantos, oferece as ações para todos e limpa a
 * seleção com o X ou com Esc. É uma barra de ferramentas: uma parada de Tab, e ← → Home End andam entre os
 * botões. Os nomes das ações viram ícones quando não cabem. Se a barra some com o foco dentro, ele volta
 * para onde estava ou para a caixa de selecionar todos. Arquivar e Excluir removem na hora e oferecem
 * Desfazer num aviso.
 */
const ORDERS = [
  { id: '10482', customer: 'Ana Souza', city: 'São Paulo, SP', total: 'R$ 249,90', status: 'Pago' },
  { id: '10481', customer: 'Rafael Lima', city: 'Recife, PE', total: 'R$ 89,00', status: 'Aguardando' },
  { id: '10480', customer: 'Beatriz Santos', city: 'Curitiba, PR', total: 'R$ 1.120,00', status: 'Pago' },
  { id: '10479', customer: 'Carlos Pereira', city: 'Belo Horizonte, MG', total: 'R$ 312,40', status: 'Enviado' },
  { id: '10478', customer: 'Juliana Ribeiro', city: 'Porto Alegre, RS', total: 'R$ 58,90', status: 'Pago' },
  { id: '10477', customer: 'Marcos Oliveira', city: 'Salvador, BA', total: 'R$ 734,15', status: 'Aguardando' },
  { id: '10476', customer: 'Fernanda Costa', city: 'Fortaleza, CE', total: 'R$ 199,00', status: 'Enviado' },
  { id: '10475', customer: 'Pedro Almeida', city: 'Goiânia, GO', total: 'R$ 425,80', status: 'Pago' },
]
const TONE: Record<string, string> = { Pago: 'success', Aguardando: 'warning', Enviado: 'info' }

const port: VanillaPort = (p) => {
  const initial = Math.min(8, Math.max(0, Math.round(Number(p.initial ?? 3)) || 0))
  const showTotal = p.total !== false
  const labels = p.labels !== false
  const escape = p.escape !== false
  const rows = ORDERS.map(
    (o, i) => `        <li class="ab-row" data-order="${o.id}" data-status="${o.status}">
          <label class="ab-row__label">
            <input type="checkbox" class="ab-row__box" aria-label="Pedido ${o.id}, ${o.customer}"${i < initial ? ' checked' : ''}>
            <span class="ab-row__main"><span class="ab-row__name">${o.customer}</span><span class="ab-row__meta">#${o.id} · ${o.city}</span></span>
            <span class="ab-row__side"><span class="ab-row__total">${o.total}</span><span class="ab-status ab-status--${TONE[o.status]}" data-status-badge>${o.status}</span></span>
          </label>
        </li>`,
  ).join('\n')
  const action = (id: string, label: string, icon: string, danger = false) =>
    `          <button type="button" class="actionbar__button${danger ? ' actionbar__button--danger' : ''}" data-bar-item data-action="${id}" tabindex="-1">${icon}<span class="actionbar__name">${label}</span></button>`
  return {
    html: `<div class="ab-demo" data-action-bar-demo>
  <div class="ab-head">
    <label class="ab-head__all"><input type="checkbox" class="ab-row__box" aria-label="Selecionar todos os pedidos" data-select-all></label>
    <span class="ab-head__title">Pedidos de hoje</span>
    <span class="ab-head__count" data-order-count>8 pedidos</span>
  </div>
  <div class="ab-scroll">
    <ul class="ab-list">
${rows}
    </ul>
    <div class="ab-empty" hidden>
      <p class="ab-empty__title">Nenhum pedido nesta lista</p>
      <p class="ab-empty__text">Os pedidos que chegarem hoje aparecem aqui. Use Desfazer no aviso para trazer de volta os que você removeu.</p>
    </div>
    <div class="actionbar" data-action-bar${escape ? ' data-escape' : ''}${labels ? '' : ' data-icons-only'}${showTotal ? ' data-show-total' : ''}>
      <p class="actionbar__sr" aria-live="polite" aria-atomic="true"></p>
      <div class="actionbar__bar" role="toolbar" aria-label="Ações para os itens selecionados" inert>
        <span class="actionbar__info">
          <span class="actionbar__badge"><span data-bar-count>0</span></span>
          <span class="actionbar__text"><span class="actionbar__of" data-bar-of></span><span data-bar-label>selecionados</span></span>
        </span>${
          showTotal
            ? `
        <button type="button" class="actionbar__button actionbar__button--all" data-bar-item data-select-all-button tabindex="-1"><span class="actionbar__wide">Selecionar todos (<span data-bar-total>8</span>)</span><span class="actionbar__narrow">Todos</span></button>`
            : ''
        }
        <span class="actionbar__sep" aria-hidden="true"></span>
        <div class="actionbar__actions">
${action('despachar', 'Despachar', iconSvg(TruckIcon))}
${action('exportar', 'Exportar', iconSvg(Download01Icon))}
${action('arquivar', 'Arquivar', iconSvg(ArchiveIcon))}
${action('excluir', 'Excluir', iconSvg(Delete02Icon), true)}
        </div>
        <button type="button" class="actionbar__button actionbar__clear" data-bar-item data-bar-clear tabindex="-1"${escape ? ' aria-keyshortcuts="Escape" title="Limpar seleção (Esc)"' : ' title="Limpar seleção"'}><span class="actionbar__sr">Limpar seleção</span>${escape ? '<kbd class="actionbar__kbd" aria-hidden="true">Esc</kbd>' : ''}${iconSvg(Cancel01Icon)}</button>
      </div>
    </div>
  </div>
  <div class="ab-toast" role="status" aria-live="polite" hidden><span class="ab-toast__text"></span><button type="button" class="ab-toast__undo" hidden>Desfazer</button></div>
</div>`,
    css: `.ab-demo {
  position: relative;
  box-sizing: border-box;
  width: min(896px, 100%);
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  font-family: system-ui, sans-serif;
}
.ab-head { display: flex; align-items: center; gap: 12px; padding: 10px 16px; border-bottom: 1px solid var(--color-border); }
.ab-head__all { display: inline-grid; width: 24px; height: 24px; margin: -4px; flex-shrink: 0; place-items: center; cursor: pointer; }
.ab-head__title { font-size: 14px; line-height: 20px; font-weight: 600; color: var(--color-fg); }
.ab-head__count { margin-left: auto; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.ab-scroll { position: relative; height: 340px; overflow-y: auto; }
.ab-list { margin: 0; padding: 0; list-style: none; }
.ab-row + .ab-row { border-top: 1px solid var(--color-border); }
.ab-row__label { display: flex; align-items: center; gap: 12px; padding: 10px 16px; cursor: pointer; transition: background-color 150ms; }
.ab-row__label:hover { background: color-mix(in srgb, var(--color-muted) 40%, transparent); }
.ab-row__label:has(:checked) { background: color-mix(in srgb, var(--color-primary) 8%, transparent); }
.ab-row__box { width: 16px; height: 16px; margin: 0; flex-shrink: 0; accent-color: var(--color-primary); cursor: pointer; }
.ab-row__box:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.ab-row__main { display: flex; min-width: 0; flex: 1; flex-direction: column; }
.ab-row__name { overflow: hidden; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); text-overflow: ellipsis; white-space: nowrap; }
.ab-row__meta { overflow: hidden; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); text-overflow: ellipsis; white-space: nowrap; }
.ab-row__side { display: flex; flex-shrink: 0; flex-direction: column; align-items: flex-end; gap: 4px; }
.ab-row__total { font-size: 14px; line-height: 20px; color: var(--color-fg); font-variant-numeric: tabular-nums; }
.ab-status { display: inline-flex; height: 20px; align-items: center; padding: 0 6px; border-radius: 8px; font-size: 11px; font-weight: 500; }
.ab-status--success { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.ab-status--warning { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.ab-status--info { background: color-mix(in srgb, var(--color-info) 14%, transparent); color: var(--color-info); }
.ab-empty { display: grid; height: 100%; box-sizing: border-box; place-items: center; padding: 24px; text-align: center; }
.ab-empty[hidden] { display: none; }
.ab-empty__title { margin: 0 0 8px; font-size: 14px; font-weight: 500; color: var(--color-fg); }
.ab-empty__text { max-width: 320px; margin: 0; font-size: 14px; color: var(--color-fg-muted); }
.ab-toast {
  position: absolute;
  top: 56px;
  right: 12px;
  z-index: 50;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-surface-overlay);
  color: var(--color-fg);
  font-size: 14px;
  box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--color-fg) 15%, transparent);
}
.ab-toast[hidden] { display: none; }
.ab-toast__undo { padding: 4px 8px; border: 0; border-radius: 8px; background: var(--color-muted); color: var(--color-fg); font: 500 12px/16px system-ui, sans-serif; cursor: pointer; }
.ab-toast__undo[hidden] { display: none; }
.ab-toast__undo:focus-visible { outline: 2px solid var(--color-ring); }
.actionbar { position: sticky; bottom: 12px; z-index: 40; display: flex; justify-content: center; padding: 0 12px; pointer-events: none; }
.actionbar__bar {
  container: bar / inline-size;
  display: flex;
  box-sizing: border-box;
  width: 100%;
  max-width: 896px;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  padding: 6px;
  border: 1px solid var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface-overlay);
  box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--color-fg) 15%, transparent);
  opacity: 0;
  transform: translateY(16px) scale(0.98);
  visibility: hidden;
  transition: opacity 240ms, transform 360ms cubic-bezier(0.34, 1.3, 0.64, 1), visibility 0s 360ms;
}
.actionbar[data-open] .actionbar__bar { pointer-events: auto; opacity: 1; transform: none; visibility: visible; transition: opacity 240ms, transform 360ms cubic-bezier(0.34, 1.3, 0.64, 1), visibility 0s; }
.actionbar__info { display: flex; min-width: 0; flex-shrink: 1; align-items: center; gap: 8px; padding: 0 4px 0 8px; font-size: 14px; font-weight: 500; color: var(--color-fg); }
.actionbar__badge {
  display: grid;
  height: 24px;
  min-width: 24px;
  box-sizing: border-box;
  place-items: center;
  overflow: hidden;
  padding: 0 6px;
  border-radius: 8px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.actionbar__badge > span { animation: actionbar-count 180ms cubic-bezier(0.2, 0, 0, 1); }
@keyframes actionbar-count { from { transform: translateY(-10px); opacity: 0; } }
.actionbar__text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.actionbar__of { color: var(--color-fg-subtle); }
.actionbar__button {
  display: inline-flex;
  height: 32px;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: 500 14px/20px system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.actionbar__button svg { width: 16px; height: 16px; flex-shrink: 0; }
.actionbar__button:hover { background: var(--color-muted); }
.actionbar__button:focus-visible { outline: 2px solid var(--color-ring); }
.actionbar__button:disabled { pointer-events: none; opacity: 0.4; }
.actionbar__button--danger { color: color-mix(in oklab, var(--color-error) 82%, var(--color-fg)); }
.actionbar__button--danger:hover { background: color-mix(in srgb, var(--color-error) 12%, transparent); }
.actionbar__button--all { color: var(--color-primary-emphasis); }
.actionbar__narrow { display: none; }
.actionbar__sep { width: 1px; height: 20px; margin: 0 4px; flex-shrink: 0; background: var(--color-border-strong); }
.actionbar__actions { display: flex; min-width: 0; flex: 1; align-items: center; gap: 2px; overflow: hidden; }
.actionbar[data-icons-only] .actionbar__actions .actionbar__button,
.actionbar[data-compact] .actionbar__actions .actionbar__button { width: 32px; padding: 0; }
.actionbar__clear { margin-left: auto; gap: 4px; padding: 0 8px; color: var(--color-fg-muted); }
.actionbar__clear:hover { color: var(--color-fg); }
.actionbar__kbd { padding: 0 4px; border: 1px solid var(--color-border); border-radius: 4px; color: var(--color-fg-subtle); font: 10px/16px ui-monospace, SFMono-Regular, Menlo, monospace; }
${srOnlyCss('.actionbar__sr,\n.actionbar[data-icons-only] .actionbar__name,\n.actionbar[data-compact] .actionbar__name')}
/* Barras estreitas: o texto da contagem vira só leitura de tela; muito estreitas, duas linhas. */
@container bar (max-width: 447px) {
  .actionbar__text { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
  .actionbar__wide, .actionbar__kbd { display: none; }
  .actionbar__narrow { display: inline; }
}
@container bar (max-width: 383px) {
  .actionbar__text { position: static; width: auto; height: auto; clip: auto; }
  .actionbar__sep { display: none; }
  .actionbar__actions { order: 99; flex-basis: 100%; padding-top: 4px; border-top: 1px solid var(--color-border); }
}
@media (prefers-reduced-motion: reduce) {
  .actionbar__bar,
  .actionbar[data-open] .actionbar__bar { transform: none; transition: opacity 120ms, visibility 0s; }
  .actionbar__badge > span { animation: none; }
  .ab-row__label, .actionbar__button { transition: none; }
}`,
    js: `// Barra de ações: aparece com itens marcados, age em todos de uma vez e limpa com Esc (sem biblioteca).
(() => {
  const options = {
    formatCount: (n) => n + ' ' + (n === 1 ? 'selecionado' : 'selecionados'),
    toastMs: 5000, // quanto tempo o aviso com Desfazer fica na tela
    onAction: (action, ids, root) => {}, // o data-action e os pedidos marcados
  }
  const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many)
  const isTyping = (el) => el instanceof HTMLElement && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))

  function actionBarDemo(root) {
    const list = root.querySelector('.ab-list')
    const empty = root.querySelector('.ab-empty')
    const all = root.querySelector('[data-select-all]')
    const orderCount = root.querySelector('[data-order-count]')
    const wrap = root.querySelector('[data-action-bar]')
    const bar = wrap.querySelector('[role="toolbar"]')
    const live = wrap.querySelector('[aria-live]')
    const of = wrap.querySelector('[data-bar-of]')
    const labelText = wrap.querySelector('[data-bar-label]')
    const totalText = wrap.querySelector('[data-bar-total]')
    const selectAllButton = wrap.querySelector('[data-select-all-button]')
    const actionsBox = wrap.querySelector('.actionbar__actions')
    const toast = root.querySelector('.ab-toast')
    const toastText = toast.querySelector('.ab-toast__text')
    const undo = toast.querySelector('.ab-toast__undo')
    const showTotal = wrap.hasAttribute('data-show-total')
    let current = 0
    let cameFrom = null
    let wasOpen = false
    let lastCount = -1
    let toastTimer = 0
    let undoFn = null

    const rows = () => [...list.children]
    const boxOf = (li) => li.querySelector('input')
    const selected = () => rows().filter((li) => boxOf(li).checked)
    const items = () => [...bar.querySelectorAll('[data-bar-item]')].filter((b) => !b.hidden)

    function showToast(text, onUndo) {
      toastText.textContent = text
      undoFn = onUndo || null
      undo.hidden = !onUndo
      toast.hidden = false
      clearTimeout(toastTimer)
      toastTimer = setTimeout(() => (toast.hidden = true), options.toastMs)
    }

    function roving() {
      const buttons = items()
      if (buttons[current]?.disabled || current >= buttons.length) current = Math.max(0, buttons.findIndex((b) => !b.disabled))
      buttons.forEach((b, i) => (b.tabIndex = i === current && !b.disabled ? 0 : -1))
    }

    // Os nomes das ações aparecem enquanto cabem; quando não cabem, viram ícones (com dica).
    let needed = 0
    function fit() {
      if (wrap.hasAttribute('data-icons-only') || !wasOpen) return
      if (!wrap.hasAttribute('data-compact')) {
        needed = actionsBox.scrollWidth
        if (actionsBox.scrollWidth > actionsBox.clientWidth + 1) wrap.dataset.compact = ''
      } else if (actionsBox.clientWidth >= needed) delete wrap.dataset.compact
      const compact = wrap.hasAttribute('data-compact') || wrap.hasAttribute('data-icons-only')
      actionsBox.querySelectorAll('button').forEach((b) => (compact ? (b.title = b.textContent.trim()) : b.removeAttribute('title')))
    }

    function update() {
      const total = rows().length
      const chosen = selected()
      const count = chosen.length
      const open = count > 0
      orderCount.textContent = plural(total, 'pedido', 'pedidos')
      all.checked = total > 0 && count === total
      all.indeterminate = count > 0 && count < total
      all.disabled = total === 0
      list.hidden = total === 0
      empty.hidden = total > 0
      const label = options.formatCount(count)
      if (open) {
        if (count !== lastCount) {
          const badge = wrap.querySelector('[data-bar-count]')
          const fresh = badge.cloneNode(false) // um elemento novo recomeça a animação do número
          fresh.textContent = String(count)
          badge.replaceWith(fresh)
        }
        live.textContent = label
        of.textContent = showTotal ? 'de ' + total + ' ' : ''
        labelText.textContent = label.replace(/^\\d+\\s*/, '')
        if (totalText) totalText.textContent = String(total)
        if (selectAllButton) selectAllButton.hidden = count >= total
        const despachar = bar.querySelector('[data-action="despachar"]')
        despachar.disabled = chosen.every((li) => li.dataset.status === 'Enviado')
      } else live.textContent = ''
      lastCount = count
      wasOpen = open
      if (open) {
        wrap.dataset.open = ''
        bar.inert = false
      } else {
        // A barra fecha com o foco dentro: o foco volta para onde a pessoa estava.
        const hadFocus = bar.contains(document.activeElement)
        delete wrap.dataset.open
        if (hadFocus) {
          const back = cameFrom && cameFrom.isConnected ? cameFrom : all
          back.focus()
        }
        bar.inert = true
      }
      roving()
      fit()
    }

    function clear() {
      rows().forEach((li) => (boxOf(li).checked = false))
      update()
    }
    function remove(done) {
      const chosen = selected()
      const before = rows()
      chosen.forEach((li) => li.remove())
      boxOfAll(false)
      update()
      showToast(plural(chosen.length, 'pedido ' + done[0], 'pedidos ' + done[1]), () => {
        list.replaceChildren(...before)
        boxOfAll(false)
        update()
      })
    }
    const boxOfAll = (on) => rows().forEach((li) => (boxOf(li).checked = on))

    list.addEventListener('change', update)
    all.addEventListener('change', () => {
      boxOfAll(all.checked)
      update()
    })
    undo.addEventListener('click', () => {
      undoFn?.()
      toast.hidden = true
    })
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('[data-bar-item]')
      if (!b) return
      const ids = selected().map((li) => li.dataset.order)
      if (b.hasAttribute('data-bar-clear')) return clear()
      if (b.hasAttribute('data-select-all-button')) {
        boxOfAll(true)
        return update()
      }
      const action = b.dataset.action
      options.onAction(action, ids, root)
      if (action === 'despachar') {
        selected().forEach((li) => {
          li.dataset.status = 'Enviado'
          const badge = li.querySelector('[data-status-badge]')
          badge.textContent = 'Enviado'
          badge.className = 'ab-status ab-status--info'
        })
        showToast(plural(ids.length, 'pedido despachado', 'pedidos despachados'))
        update()
      } else if (action === 'exportar') showToast(plural(ids.length, 'pedido exportado', 'pedidos exportados') + ' para planilha')
      else if (action === 'arquivar') remove(['arquivado', 'arquivados'])
      else if (action === 'excluir') remove(['excluído', 'excluídos'])
    })
    bar.addEventListener('focusin', (e) => {
      if (e.relatedTarget && !bar.contains(e.relatedTarget)) cameFrom = e.relatedTarget
      const i = items().indexOf(e.target)
      if (i >= 0) {
        current = i
        roving()
      }
    })
    // Teclas de barra de ferramentas: ← → andam entre os botões, Home e End vão aos extremos.
    bar.addEventListener('keydown', (e) => {
      const buttons = items().filter((b) => !b.disabled)
      const i = buttons.indexOf(document.activeElement)
      let next = -1
      if (e.key === 'ArrowRight') next = (i + 1) % buttons.length
      else if (e.key === 'ArrowLeft') next = (i - 1 + buttons.length) % buttons.length
      else if (e.key === 'Home') next = 0
      else if (e.key === 'End') next = buttons.length - 1
      else return
      e.preventDefault()
      buttons[next]?.focus()
    })
    // Esc em qualquer lugar limpa a seleção, menos quando um campo ou um menu usou a tecla antes.
    if (wrap.hasAttribute('data-escape')) {
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape' || e.defaultPrevented || !wrap.hasAttribute('data-open')) return
        if (isTyping(e.target)) return
        if (root.closest('[inert]')) return
        clear()
      })
    }
    new ResizeObserver(fit).observe(actionsBox)
    update()
  }

  document.querySelectorAll('[data-action-bar-demo]').forEach(actionBarDemo)
})()
`,
  }
}

export default port
