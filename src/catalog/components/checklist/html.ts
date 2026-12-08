import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Lista de verificação em HTML, CSS e JavaScript puro (porte de checklist/Checklist.tsx): cada linha é uma
 * caixa de seleção de verdade com rótulo (Tab percorre, Espaço marca), a contagem é uma região de aviso e a
 * barra de progresso tem valor e texto. Com "concluídos no fim", marcar um item o leva para o fim da lista.
 */
const ITEMS = [
  { id: 'a', label: 'Confirmar o e-mail' },
  { id: 'b', label: 'Adicionar a equipe', note: 'Convites seguem por e-mail' },
  { id: 'c', label: 'Conectar o domínio' },
  { id: 'd', label: 'Revisar as permissões' },
  { id: 'e', label: 'Publicar o site' },
]

const port: VanillaPort = (p) => {
  const title = typeof p.title === 'string' && p.title.trim() ? p.title : 'Primeiros passos'
  const doneCount = Math.min(5, Math.max(0, Math.round(Number(p.doneCount ?? 2)) || 0))
  const showProgress = p.showProgress !== false
  const doneLast = p.doneLast === true
  const disabled = p.disabled === true
  const items = ITEMS.map((item, n) => ({ ...item, done: n < doneCount }))
  const shown = doneLast ? [...items.filter((i) => !i.done), ...items.filter((i) => i.done)] : items
  const total = items.length
  const t = escapeHtml(title)
  const rows = shown
    .map(
      (item) => `    <li class="checklist__item" data-checklist-item="${item.id}">
      <label class="checklist__row">
        <input type="checkbox" class="checklist__box"${item.done ? ' checked' : ''}${disabled ? ' disabled' : ''}>
        <span class="checklist__text">
          <span class="checklist__label">${escapeHtml(item.label)}</span>${item.note ? `\n          <span class="checklist__note">${escapeHtml(item.note)}</span>` : ''}
        </span>
      </label>
    </li>`,
    )
    .join('\n')
  return {
    html: `<div class="cl-demo">
  <section class="checklist${disabled ? ' checklist--disabled' : ''}" data-checklist${doneLast ? ' data-done-last' : ''}>
    <div class="checklist__head">
      <h3 class="checklist__title">${t}</h3>${showProgress ? `\n      <p class="checklist__count" aria-live="polite" data-checklist-count>${doneCount} de ${total}</p>` : ''}
    </div>${
      showProgress
        ? `
    <div class="checklist__track" role="progressbar" aria-label="Progresso de ${t}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${doneCount}" aria-valuetext="${doneCount} de ${total} concluídas" data-checklist-bar>
      <div class="checklist__fill" style="transform: scaleX(${doneCount / total})"></div>
    </div>`
        : ''
    }
    <ul class="checklist__list">
${rows}
    </ul>
  </section>
</div>`,
    css: `.cl-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.checklist { display: flex; width: 100%; flex-direction: column; gap: 12px; }
.checklist__head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
.checklist__title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 600; color: var(--color-fg); }
.checklist__count { margin: 0; font-size: 12px; line-height: 16px; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
.checklist__track { height: 6px; width: 100%; overflow: hidden; border-radius: 9999px; background: var(--color-muted); }
.checklist__fill {
  height: 100%;
  width: 100%;
  transform-origin: left;
  border-radius: 9999px;
  background: var(--color-primary);
  transition: transform 300ms;
}
.checklist__list { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.checklist__item { border-bottom: 1px solid var(--color-border); }
.checklist__item:last-child { border-bottom: 0; }
.checklist__row { display: flex; align-items: flex-start; gap: 12px; padding: 10px 0; cursor: pointer; }
@media (pointer: coarse) { .checklist__row { padding: 14px 0; } }
.checklist--disabled .checklist__row { cursor: not-allowed; opacity: 0.5; }
.checklist__box { width: 16px; height: 16px; margin: 2px 0 0; flex-shrink: 0; accent-color: var(--color-primary); }
.checklist__box:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.checklist__text { display: flex; min-width: 0; flex-direction: column; }
.checklist__label { font-size: 14px; line-height: 20px; color: var(--color-fg); }
.checklist__box:checked + .checklist__text .checklist__label { color: var(--color-fg-subtle); text-decoration: line-through; }
.checklist__note { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
@media (prefers-reduced-motion: reduce) {
  .checklist__fill { transition: none; }
}`,
    js: `// Lista de verificação: contagem e barra de progresso que acompanham as caixas marcadas (sem biblioteca).
(() => {
  const options = {
    onToggle: (id, done, root) => {}, // o item (data-checklist-item) e o estado novo
  }
  let uid = 0

  function checklist(root) {
    const title = root.querySelector('.checklist__title')
    title.id ||= 'checklist-title-' + ++uid
    root.setAttribute('aria-labelledby', title.id)
    const list = root.querySelector('.checklist__list')
    const count = root.querySelector('[data-checklist-count]')
    const bar = root.querySelector('[data-checklist-bar]')
    const fill = bar?.querySelector('.checklist__fill')
    const order = [...list.children] // a ordem original, para "concluídos no fim"

    function update() {
      const boxes = order.map((li) => li.querySelector('input'))
      const total = boxes.length
      const done = boxes.filter((b) => b.checked).length
      if (count) count.textContent = done + ' de ' + total
      if (bar) {
        bar.setAttribute('aria-valuenow', String(done))
        bar.setAttribute('aria-valuetext', done + ' de ' + total + ' concluídas')
        fill.style.transform = 'scaleX(' + (total ? done / total : 0) + ')'
      }
      if (root.hasAttribute('data-done-last')) {
        const active = document.activeElement
        const sorted = [...order.filter((li) => !li.querySelector('input').checked), ...order.filter((li) => li.querySelector('input').checked)]
        sorted.forEach((li) => list.appendChild(li))
        if (active && root.contains(active)) active.focus() // mover a linha não tira o foco da caixa
      }
    }

    list.addEventListener('change', (e) => {
      const box = e.target
      if (!(box instanceof HTMLInputElement)) return
      update()
      options.onToggle(box.closest('[data-checklist-item]').dataset.checklistItem, box.checked, root)
    })
  }

  document.querySelectorAll('[data-checklist]').forEach(checklist)
})()
`,
  }
}

export default port
