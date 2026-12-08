import type { VanillaPort } from '../../types'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Pilha de tarefas em HTML, CSS e JavaScript puro (porte de task-stack/TaskStack.tsx): fechada, mostra a próxima
 * tarefa com as outras aparecendo atrás; aberta, vira uma lista de caixas de seleção. O cabeçalho é um botão de
 * divulgação (aria-expanded) que sempre diz quantas faltam, e a lista fechada fica inerte (fora do Tab).
 */
const TASKS = [
  'Responder o orçamento da Padaria Aurora',
  'Revisar o contrato de agosto',
  'Atualizar a tabela de preços',
  'Enviar as notas fiscais do mês',
]

const port: VanillaPort = (p) => {
  const title = escapeHtml(typeof p.title === 'string' && p.title.trim() ? p.title : 'Para hoje')
  const doneCount = Math.min(TASKS.length, Math.max(0, Math.round(Number(p.doneCount ?? 0)) || 0))
  const expanded = p.startExpanded === true
  const tasks = TASKS.map((label, i) => ({ label, done: i < doneCount }))
  const left = tasks.filter((t) => !t.done)
  const next = left[0]
  const behind = Math.min(2, Math.max(0, left.length - 1))
  const status = `${left.length === 0 ? 'Tudo feito' : `${left.length} ${left.length === 1 ? 'restante' : 'restantes'}`} · ${expanded ? 'Recolher' : 'Abrir'}`
  const items = tasks
    .map(
      (t, i) => `          <li>
            <label class="tstack__row">
              <input type="checkbox" class="tstack__check" data-task="${i}"${t.done ? ' checked' : ''}>
              <span class="tstack__label">${escapeHtml(t.label)}</span>
            </label>
          </li>`,
    )
    .join('\n')
  return {
    html: `<div class="tstack-demo">
  <section class="tstack" aria-label="${title}" data-task-stack${expanded ? ' data-expanded' : ''}>
    <button type="button" class="tstack__head" aria-expanded="${expanded}">
      <span class="tstack__title">${title}</span>
      <span class="tstack__status" data-tstack-status>${status}</span>
    </button>
    <div class="tstack__pile" data-behind="${behind}"${expanded ? ' hidden' : ''}>
      <span class="tstack__ghost tstack__ghost--1" aria-hidden="true"></span>
      <span class="tstack__ghost tstack__ghost--2" aria-hidden="true"></span>
      <div class="tstack__top">
        <input type="checkbox" class="tstack__check" data-tstack-next${next ? ` aria-label="${escapeHtml(`Concluir: ${next.label}`)}"` : ' hidden'}>
        <span class="tstack__next" data-tstack-next-label${next ? ` title="${escapeHtml(next.label)}"` : ''}>${escapeHtml(next ? next.label : 'Nenhuma tarefa pendente.')}</span>
      </div>
    </div>
    <div class="tstack__region" role="region" aria-label="Tarefas de ${title}">
      <div class="tstack__clip"${expanded ? '' : ' inert'}>
        <ul class="tstack__list">
${items}
        </ul>
      </div>
    </div>
  </section>
</div>`,
    css: `.tstack-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.tstack { width: 100%; }
.tstack__head {
  display: flex;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
  padding: 0 4px;
  border: 0;
  border-radius: 14px;
  background: none;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.tstack__head:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
@media (pointer: coarse) { .tstack__head { min-height: 44px; } }
.tstack__title { font-size: 14px; line-height: 20px; font-weight: 600; color: var(--color-fg); }
.tstack__status { font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.tstack__pile { position: relative; isolation: isolate; }
.tstack__pile[hidden] { display: none; }
.tstack__pile[data-behind='1'] { padding-bottom: 8px; }
.tstack__pile[data-behind='2'] { padding-bottom: 16px; }
.tstack__ghost {
  position: absolute;
  inset: 0 0 auto;
  height: 100%;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  transition: transform 150ms, opacity 150ms;
}
.tstack__ghost--1 { z-index: -1; transform: translateY(8px) scale(0.96); opacity: 0.75; }
.tstack__ghost--2 { z-index: -2; transform: translateY(16px) scale(0.92); opacity: 0.5; }
.tstack__pile[data-behind='0'] .tstack__ghost,
.tstack__pile[data-behind='1'] .tstack__ghost--2 { display: none; }
.tstack__top {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}
.tstack__next {
  display: -webkit-box;
  min-width: 0;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow-wrap: anywhere;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-fg);
}
.tstack__check[hidden] + .tstack__next { color: var(--color-fg-muted); }
.tstack__check { width: 16px; height: 16px; flex-shrink: 0; margin: 0; accent-color: var(--color-primary); }
.tstack__check:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.tstack__region { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 300ms; }
.tstack[data-expanded] .tstack__region { grid-template-rows: 1fr; }
.tstack__clip { overflow: hidden; min-height: 0; }
.tstack__list { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 0; list-style: none; }
.tstack__row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  cursor: pointer;
}
@media (pointer: coarse) { .tstack__row { min-height: 44px; } }
.tstack__label { min-width: 0; font-size: 14px; line-height: 20px; color: var(--color-fg); }
.tstack__check:checked + .tstack__label { color: var(--color-fg-subtle); text-decoration: line-through; }
@media (prefers-reduced-motion: reduce) {
  .tstack__ghost,
  .tstack__region { transition: none; }
}`,
    js: `// Pilha de tarefas: fechada mostra a próxima tarefa, aberta vira lista marcável; a lista fechada fica inerte (sem biblioteca).
(() => {
  const options = {
    texts: { open: 'Recolher', closed: 'Abrir', allDone: 'Tudo feito', none: 'Nenhuma tarefa pendente.' },
    onToggle: (index, done, root) => {},
    onExpandedChange: (expanded, root) => {},
  }
  let uid = 0

  function stack(root) {
    const head = root.querySelector('.tstack__head')
    const status = root.querySelector('[data-tstack-status]')
    const pile = root.querySelector('.tstack__pile')
    const nextBox = root.querySelector('[data-tstack-next]')
    const nextLabel = root.querySelector('[data-tstack-next-label]')
    const region = root.querySelector('.tstack__region')
    const clip = root.querySelector('.tstack__clip')
    const checks = [...root.querySelectorAll('[data-task]')]
    const labels = checks.map((c) => c.parentElement.querySelector('.tstack__label').textContent)
    region.id ||= 'task-stack-' + ++uid
    head.setAttribute('aria-controls', region.id)
    let expanded = root.hasAttribute('data-expanded')

    function render() {
      const left = checks.map((c, i) => (c.checked ? -1 : i)).filter((i) => i >= 0)
      const n = left.length
      status.textContent = (n === 0 ? options.texts.allDone : n + ' ' + (n === 1 ? 'restante' : 'restantes')) + ' · ' + (expanded ? options.texts.open : options.texts.closed)
      pile.dataset.behind = String(Math.min(2, Math.max(0, n - 1)))
      if (n) {
        nextBox.hidden = false
        nextBox.checked = false
        nextBox.dataset.index = String(left[0])
        nextBox.setAttribute('aria-label', 'Concluir: ' + labels[left[0]])
        nextLabel.textContent = labels[left[0]]
        nextLabel.title = labels[left[0]]
      } else {
        if (document.activeElement === nextBox) head.focus() // a caixa some: o foco não se perde
        nextBox.hidden = true
        nextBox.removeAttribute('aria-label')
        nextLabel.textContent = options.texts.none
        nextLabel.removeAttribute('title')
      }
    }
    function setExpanded(on) {
      expanded = on
      head.setAttribute('aria-expanded', String(on))
      root.toggleAttribute('data-expanded', on)
      pile.hidden = on
      clip.inert = !on
      render()
      options.onExpandedChange(on, root)
    }

    head.addEventListener('click', () => setExpanded(!expanded))
    nextBox.addEventListener('change', () => {
      const i = Number(nextBox.dataset.index)
      checks[i].checked = true
      render()
      options.onToggle(i, true, root)
    })
    checks.forEach((c, i) =>
      c.addEventListener('change', () => {
        render()
        options.onToggle(i, c.checked, root)
      }),
    )
    render()
  }

  document.querySelectorAll('[data-task-stack]').forEach(stack)
})()
`,
  }
}

export default port
