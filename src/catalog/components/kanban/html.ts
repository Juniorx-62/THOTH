import { Alert02Icon, ArrowLeftRightIcon, Calendar03Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Quadro Kanban em HTML, CSS e JavaScript puro (porte de kanban/Kanban.tsx): colunas de cartões que mudam de
 * lugar arrastando com o mouse ou o dedo (toque e segure), ou pelo teclado (Espaço pega, setas escolhem coluna e
 * posição, Espaço solta, Esc cancela; sem cartão na mão, as setas passam de um cartão a outro). Cada passo é
 * anunciado numa região aria-live, cada coluna avisa quando passa do limite e cada cartão tem a lista
 * "Mover para…" como alternativa ao arrastar (WCAG 2.5.7). Com movimento reduzido, nada desliza.
 */
type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'error' | 'info'
interface Card {
  id: string
  title: string
  tag: string
  tone?: Tone
  assignee: string
  photo: string
  due: string
}
interface Column {
  id: string
  title: string
  limit?: number
  done?: boolean
  cards: Card[]
}

const TODAY = '2026-11-15'

function board(scenario: string, limits: boolean): Column[] {
  return [
    {
      id: 'todo',
      title: 'A fazer',
      cards: [
        { id: 'precos', title: 'Revisar os textos da página de preços', tag: 'Conteúdo', assignee: 'Juliana Ribeiro', photo: '/fotos/pessoas/eduarda.webp', due: '2026-11-20' },
        { id: 'fotos', title: 'Fotos novas do cardápio de Natal', tag: 'Design', tone: 'info', assignee: 'Beatriz Santos', photo: '/fotos/pessoas/beatriz.webp', due: '2026-11-25' },
        { id: 'cupom', title: 'Cupom de frete grátis para o Nordeste', tag: 'Marketing', tone: 'primary', assignee: 'Carlos Pereira', photo: '/fotos/pessoas/carlos.webp', due: '2026-11-18' },
      ],
    },
    {
      id: 'doing',
      title: 'Em andamento',
      limit: limits ? 3 : undefined,
      cards: [
        { id: 'pix', title: 'Integrar o pagamento por Pix', tag: 'Pagamentos', tone: 'success', assignee: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', due: '2026-11-15' },
        { id: 'frete', title: 'Corrigir o cálculo do frete para Manaus', tag: 'Erro', tone: 'error', assignee: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', due: '2026-11-13' },
        ...(scenario === 'over'
          ? [{ id: 'busca', title: 'Busca por ingrediente no cardápio', tag: 'Loja', tone: 'warning' as const, assignee: 'Marcos Oliveira', photo: '/fotos/pessoas/marcos.webp', due: '2026-11-21' }]
          : []),
      ],
    },
    {
      id: 'review',
      title: 'Em revisão',
      limit: limits ? 2 : undefined,
      cards:
        scenario === 'empty'
          ? []
          : [
              { id: 'a11y', title: 'Testes de acessibilidade no checkout', tag: 'Acessibilidade', tone: 'info', assignee: 'Marcos Oliveira', photo: '/fotos/pessoas/marcos.webp', due: '2026-11-16' },
              { id: 'email', title: 'E-mail de carrinho abandonado', tag: 'Marketing', tone: 'primary', assignee: 'Juliana Ribeiro', photo: '/fotos/pessoas/eduarda.webp', due: '2026-11-19' },
            ],
    },
    {
      id: 'done',
      title: 'Concluído',
      done: true,
      cards: [
        { id: 'login', title: 'Entrar com a conta Google', tag: 'Conta', assignee: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', due: '2026-11-10' },
        { id: 'trocas', title: 'Página de trocas e devoluções', tag: 'Conteúdo', assignee: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', due: '2026-11-08' },
      ],
    },
  ]
}

const parseDay = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}
const shortDate = (d: Date) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
function dueInfo(due: string, done: boolean) {
  const date = parseDay(due)
  const days = Math.round((date.getTime() - parseDay(TODAY).getTime()) / 86_400_000)
  if (done) return { text: shortDate(date), spoken: `Prazo: ${shortDate(date)}`, tone: 'subtle' }
  if (days < 0) return { text: `Atrasado · ${shortDate(date)}`, spoken: `Atrasado desde ${shortDate(date)}`, tone: 'error' }
  if (days === 0) return { text: 'Vence hoje', spoken: 'Vence hoje', tone: 'warning' }
  if (days === 1) return { text: 'Vence amanhã', spoken: 'Vence amanhã', tone: 'muted' }
  return { text: shortDate(date), spoken: `Vence em ${shortDate(date)}`, tone: 'muted' }
}
const countText = (n: number) => `${n} ${n === 1 ? 'cartão' : 'cartões'}`

const port: VanillaPort = (p) => {
  const scenario = p.scenario === 'over' || p.scenario === 'empty' ? p.scenario : 'normal'
  const limits = p.limits !== false
  const compact = p.density === 'compact'
  const showHint = p.showHint !== false
  const cols = board(scenario, limits)
  const options = (ci: number) =>
    `<option value="" disabled selected>Mover para…</option>${cols.map((c, k) => `<option value="${k}"${k === ci ? ' disabled' : ''}>${c.title}</option>`).join('')}`
  const card = (c: Card, col: Column, ci: number) => {
    const due = dueInfo(c.due, !!col.done)
    return `          <li class="kb__item" data-card-id="${c.id}" data-due="${c.due}">
            <div class="kb__card" data-card role="button" tabindex="0" aria-roledescription="cartão">
              <div class="kb__body">
                <p class="kb__title">${escapeHtml(c.title)}</p>
                <span class="kb__tags"><span class="kb__tag kb__tag--${c.tone ?? 'neutral'}">${escapeHtml(c.tag)}</span></span>
                <span class="kb__foot">
                  <span class="kb__due" data-tone="${due.tone}">${iconSvg(Calendar03Icon, 'kb__due-icon')}<span aria-hidden="true" data-due-text>${due.text}</span><span class="kb__sr" data-due-spoken>${due.spoken}</span></span>
                  <span class="kb__avatar" title="${escapeHtml(c.assignee)}"><img src="${c.photo}" alt="" width="24" height="24" loading="lazy" decoding="async" draggable="false"><span class="kb__sr">Responsável: ${escapeHtml(c.assignee)}</span></span>
                </span>
              </div>
            </div>
            <span class="kb__move">${iconSvg(ArrowLeftRightIcon)}<select tabindex="-1" aria-label="${escapeHtml(`Mover o cartão "${c.title}" para outra coluna`)}">${options(ci)}</select></span>
          </li>`
  }
  const columns = cols
    .map((col, ci) => {
      const n = col.cards.length
      const over = col.limit !== undefined && n > col.limit
      return `      <section class="kb__col${over ? ' kb__col--over' : ''}" data-column data-column-id="${col.id}" data-title="${col.title}"${col.limit !== undefined ? ` data-limit="${col.limit}"` : ''}${col.done ? ' data-done' : ''}>
        <div class="kb__colhead">
          <h3 class="kb__coltitle" aria-label="${col.title}, ${countText(n)}${col.limit !== undefined ? `, limite de ${col.limit}${over ? ', acima do limite' : ''}` : ''}">${col.title}</h3>
          <span class="kb__badge" aria-hidden="true">${n}${col.limit !== undefined ? `/${col.limit}` : ''}</span>
        </div>
        <p class="kb__over" aria-hidden="true"${over ? '' : ' hidden'}>${iconSvg(Alert02Icon)}<span>Acima do limite de ${col.limit ?? ''}</span></p>
        <ul class="kb__list" data-card-list>
${col.cards.map((c) => card(c, col, ci)).join('\n')}
          <li class="kb__empty"${n ? ' hidden' : ''}>Nenhum cartão. Arraste um para cá.</li>
        </ul>
      </section>`
    })
    .join('\n')
  return {
    html: `<div class="kb-demo" data-kanban-demo>
  <div class="kb${compact ? ' kb--compact' : ''}" data-kanban data-today="${TODAY}">
    <p class="${showHint ? 'kb__help' : 'kb__sr'}" data-kanban-help>Arraste os cartões entre as colunas (no celular, toque e segure). Pelo teclado: Espaço pega o cartão, as setas escolhem o lugar, Espaço solta e Esc cancela.</p>
    <div class="kb__scroller" role="region" aria-label="Tarefas da loja virtual">
${columns}
    </div>
    <div class="kb__sr" aria-live="assertive" aria-atomic="true" data-kanban-live></div>
  </div>
  <p class="kb-demo__log" data-kanban-log>Nenhum cartão movido ainda.</p>
</div>`,
    css: `.kb-demo { display: flex; width: 100%; flex-direction: column; gap: 8px; font-family: system-ui, sans-serif; }
.kb-demo__log { min-height: 16px; margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.kb { position: relative; width: 100%; min-width: 0; container-type: inline-size; }
.kb[data-dragging='pointer'] { cursor: grabbing; user-select: none; }
.kb__help { margin: 0 0 12px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.kb__scroller {
  position: relative;
  display: flex;
  gap: 12px;
  padding-bottom: 12px;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
}
.kb[data-dragging] .kb__scroller { scroll-snap-type: none; }
.kb__col {
  display: flex;
  box-sizing: border-box;
  width: 85%;
  max-width: 288px;
  flex-shrink: 0;
  flex-direction: column;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-background-subtle);
  scroll-snap-align: start;
  transition: border-color 150ms;
}
@container (min-width: 56rem) {
  .kb__col { width: auto; max-width: none; min-width: 208px; flex: 1 1 0; }
}
.kb__col--over { border-color: color-mix(in srgb, var(--color-warning) 60%, transparent); }
.kb__col[data-target] { border-color: color-mix(in srgb, var(--color-primary) 50%, transparent); }
.kb__colhead { display: flex; align-items: center; gap: 8px; padding: 12px 12px 8px; }
.kb--compact .kb__colhead { padding-top: 10px; }
.kb__coltitle { min-width: 0; flex: 1; margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.kb__badge {
  flex-shrink: 0;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--color-muted);
  color: var(--color-fg-muted);
  font-family: ui-monospace, monospace;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}
.kb__col--over .kb__badge { background: color-mix(in srgb, var(--color-warning) 15%, transparent); color: var(--color-warning); }
.kb__over {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 8px 8px;
  padding: 4px 8px;
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-warning) 10%, transparent);
  font-size: 12px;
  line-height: 16px;
  color: var(--color-warning);
}
.kb__over[hidden] { display: none; }
.kb__over svg { width: 14px; height: 14px; flex-shrink: 0; }
.kb__list { position: relative; display: flex; min-height: 96px; flex: 1; flex-direction: column; gap: 8px; margin: 0; padding: 0 8px 8px; list-style: none; }
.kb--compact .kb__list { gap: 6px; }
.kb__item { position: relative; }
.kb__item[hidden] { display: none; }
.kb__card {
  display: block;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  box-shadow: var(--shadow-xs);
  text-align: left;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  transition: border-color 150ms, box-shadow 150ms;
}
.kb__card:hover { border-color: var(--color-border-strong); }
.kb__card:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.kb__card[data-lifted] { border-color: var(--color-primary); box-shadow: var(--shadow-lg), 0 0 0 2px color-mix(in srgb, var(--color-primary) 30%, transparent); }
.kb__body { display: flex; flex-direction: column; gap: 10px; padding: 12px; }
.kb--compact .kb__body { gap: 6px; padding: 10px; }
.kb__title { margin: 0; padding-right: 24px; font-size: 14px; line-height: 1.375; font-weight: 500; color: var(--color-fg); }
.kb__col[data-done] .kb__title { color: var(--color-fg-muted); }
.kb__tags { display: flex; flex-wrap: wrap; gap: 4px; }
.kb__tag { padding: 2px 6px; border-radius: 6px; font-size: 11px; line-height: 1; font-weight: 500; }
.kb__tag--neutral { background: var(--color-muted); color: var(--color-fg-muted); }
.kb__tag--primary { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-primary-emphasis); }
.kb__tag--success { background: color-mix(in srgb, var(--color-success) 12%, transparent); color: var(--color-success); }
.kb__tag--warning { background: color-mix(in srgb, var(--color-warning) 12%, transparent); color: var(--color-warning); }
.kb__tag--error { background: color-mix(in srgb, var(--color-error) 12%, transparent); color: var(--color-error); }
.kb__tag--info { background: color-mix(in srgb, var(--color-info) 12%, transparent); color: var(--color-info); }
.kb__foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.kb__due { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.kb__due[data-tone='subtle'] { color: var(--color-fg-subtle); }
.kb__due[data-tone='error'] { color: var(--color-error); }
.kb__due[data-tone='warning'] { color: var(--color-warning); }
.kb__due-icon { width: 14px; height: 14px; flex-shrink: 0; }
.kb__avatar { display: grid; width: 24px; height: 24px; flex-shrink: 0; place-items: center; overflow: hidden; border-radius: 999px; background: var(--color-muted); }
.kb--compact .kb__avatar { width: 20px; height: 20px; }
.kb__avatar img { width: 100%; height: 100%; object-fit: cover; }
.kb__move {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 12px;
  color: var(--color-fg-subtle);
  opacity: 0;
  transition: opacity 150ms;
}
.kb__move svg { width: 14px; height: 14px; }
.kb__item:hover .kb__move,
.kb__item:focus-within .kb__move { opacity: 1; }
@media (pointer: coarse) { .kb__move { opacity: 1; } }
.kb__move:hover { background: var(--color-muted); color: var(--color-fg); }
.kb__move:has(select:focus-visible) { outline: 2px solid var(--color-ring); }
.kb__move select { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: pointer; appearance: none; }
.kb[data-dragging] .kb__move { display: none; }
.kb__empty {
  display: grid;
  flex: 1;
  place-items: center;
  padding: 24px 12px;
  border: 1px dashed var(--color-border);
  border-radius: 14px;
  font-size: 12px;
  text-align: center;
  color: var(--color-fg-subtle);
}
.kb__empty[hidden] { display: none; }
.kb__placeholder { border: 2px dashed color-mix(in srgb, var(--color-primary) 50%, transparent); border-radius: 14px; background: color-mix(in srgb, var(--color-primary) 5%, transparent); }
.kb__ghost {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 50;
  box-sizing: border-box;
  border: 1px solid color-mix(in srgb, var(--color-primary) 60%, transparent);
  border-radius: 14px;
  background: var(--color-surface);
  box-shadow: var(--shadow-xl);
  pointer-events: none;
}
${srOnlyCss('.kb__sr')}
@media (prefers-reduced-motion: reduce) {
  .kb__col,
  .kb__card,
  .kb__move { transition: none; }
}`,
    js: `// Quadro Kanban: arrastar com o mouse ou o dedo, mover pelo teclado e pela lista "Mover para…", com avisos falados (sem biblioteca).
(() => {
  const options = {
    longPress: 260, // toque e segure (ms) para arrastar no celular
    onChange: (move, root) => {}, // { cardId, from: { columnId, index }, to: { columnId, index } }
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let uid = 0

  function kanban(root) {
    const id = 'kanban-' + ++uid
    const help = root.querySelector('[data-kanban-help]')
    const scroller = root.querySelector('.kb__scroller')
    const live = root.querySelector('[data-kanban-live]')
    const log = root.closest('[data-kanban-demo]')?.querySelector('[data-kanban-log]')
    const cols = [...root.querySelectorAll('[data-column]')]
    const lists = cols.map((c) => c.querySelector('[data-card-list]'))
    const today = root.dataset.today ? day(root.dataset.today) : day(new Date().toISOString().slice(0, 10))
    let drag = null // { mode, li, from: { col, index }, to: { col, index } }

    help.id = id + '-help'
    cols.forEach((c, i) => {
      const h = c.querySelector('.kb__coltitle')
      h.id = id + '-col-' + i
      c.setAttribute('aria-labelledby', h.id)
    })
    root.querySelectorAll('[data-card]').forEach((card) => card.setAttribute('aria-describedby', help.id))

    function day(s) {
      const [y, m, d] = s.split('-').map(Number)
      return new Date(y, (m || 1) - 1, d || 1)
    }
    const short = (d) => String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0')
    function due(li, done) {
      const el = li.querySelector('.kb__due')
      if (!el || !li.dataset.due) return
      const date = day(li.dataset.due)
      const days = Math.round((date - today) / 86400000)
      const [text, spoken, tone] = done
        ? [short(date), 'Prazo: ' + short(date), 'subtle']
        : days < 0
          ? ['Atrasado · ' + short(date), 'Atrasado desde ' + short(date), 'error']
          : days === 0
            ? ['Vence hoje', 'Vence hoje', 'warning']
            : days === 1
              ? ['Vence amanhã', 'Vence amanhã', 'muted']
              : [short(date), 'Vence em ' + short(date), 'muted']
      el.dataset.tone = tone
      el.querySelector('[data-due-text]').textContent = text
      el.querySelector('[data-due-spoken]').textContent = spoken
    }

    const title = (c) => cols[c].dataset.title
    const limit = (c) => (cols[c].dataset.limit === undefined ? undefined : Number(cols[c].dataset.limit))
    /** Cartões à vista na coluna (o cartão seguro pelo ponteiro fica escondido no lugar de origem). */
    const cards = (c) => [...lists[c].children].filter((el) => el.matches('[data-card-id]') && !el.hidden)
    const count = (c) => cards(c).length + (lists[c].querySelector('.kb__placeholder') ? 1 : 0)
    const over = (c) => limit(c) !== undefined && count(c) > limit(c)
    const where = (p) => 'coluna ' + title(p.col) + ', posição ' + (p.index + 1) + ' de ' + count(p.col)
    const limitNote = (c) => (over(c) ? ' Atenção: a coluna ' + title(c) + ' passou do limite de ' + limit(c) + ' cartões.' : '')
    const posOf = (li) => {
      const col = lists.findIndex((l) => l.contains(li))
      return { col, index: [...lists[col].children].filter((el) => el.matches('[data-card-id]')).indexOf(li) }
    }
    const cardTitle = (li) => li.querySelector('.kb__title').textContent
    const announce = (text) => (live.textContent = live.textContent === text ? text + ' ' : text)

    function refresh() {
      cols.forEach((col, c) => {
        const n = count(c)
        const lim = limit(c)
        const isOver = over(c)
        col.classList.toggle('kb__col--over', isOver)
        col.toggleAttribute('data-target', !!drag && drag.to.col === c)
        col.querySelector('.kb__badge').textContent = n + (lim !== undefined ? '/' + lim : '')
        col.querySelector('.kb__coltitle').setAttribute('aria-label', title(c) + ', ' + n + (n === 1 ? ' cartão' : ' cartões') + (lim !== undefined ? ', limite de ' + lim + (isOver ? ', acima do limite' : '') : ''))
        col.querySelector('.kb__over').hidden = !isOver
        lists[c].querySelector('.kb__empty').hidden = n > 0
        lists[c].querySelectorAll('[data-card-id]').forEach((li) => {
          due(li, col.hasAttribute('data-done'))
          li.querySelectorAll('select option[value]:not([value=""])').forEach((o) => (o.disabled = Number(o.value) === c))
        })
      })
      if (drag) root.dataset.dragging = drag.mode
      else delete root.dataset.dragging
    }

    /** Põe um elemento na posição index entre os cartões da coluna (sem contar skip). */
    function place(el, col, index, skip) {
      const others = cards(col).filter((li) => li !== skip && li !== el)
      lists[col].insertBefore(el, others[index] ?? lists[col].querySelector('.kb__empty'))
    }
    /** Os cartões deslizam do lugar antigo para o novo (FLIP), menos com movimento reduzido. */
    function flip(change) {
      if (reduce.matches) return change()
      const els = [...root.querySelectorAll('[data-card-id]:not([hidden]), .kb__placeholder')]
      const before = new Map(els.map((el) => [el, el.getBoundingClientRect()]))
      change()
      before.forEach((r, el) => {
        if (!el.isConnected || el.hidden) return
        const n = el.getBoundingClientRect()
        const dx = r.left - n.left
        const dy = r.top - n.top
        if (dx || dy) el.animate([{ transform: 'translate(' + dx + 'px, ' + dy + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1.05)' })
      })
    }
    function committed(li, from, to) {
      const move = { cardId: li.dataset.cardId, from: { columnId: cols[from.col].dataset.columnId, index: from.index }, to: { columnId: cols[to.col].dataset.columnId, index: to.index } }
      if (log) log.textContent = 'Último movimento: “' + cardTitle(li) + '” foi para ' + title(to.col) + ', posição ' + (to.index + 1) + '.'
      options.onChange(move, root)
    }
    const focusCard = (li) => li.querySelector('[data-card]').focus({ preventScroll: false })

    /* ------------------------------ teclado ------------------------------ */

    function pickUp(li) {
      const p = posOf(li)
      drag = { mode: 'keyboard', li, from: p, to: { ...p } }
      li.querySelector('[data-card]').dataset.lifted = ''
      refresh()
      announce('Cartão "' + cardTitle(li) + '" pego, na ' + where(p) + '. Use as setas para mover, Espaço para soltar ou Esc para cancelar.')
    }
    function endKeyboard() {
      const d = drag
      drag = null
      delete d.li.querySelector('[data-card]').dataset.lifted
      refresh()
      return d
    }
    function drop() {
      const d = endKeyboard()
      focusCard(d.li)
      if (d.from.col === d.to.col && d.from.index === d.to.index) return announce('Cartão "' + cardTitle(d.li) + '" solto no mesmo lugar.')
      announce('Cartão "' + cardTitle(d.li) + '" solto na ' + where(d.to) + '.' + limitNote(d.to.col))
      committed(d.li, d.from, d.to)
    }
    function cancel() {
      const d = drag
      if (!d) return
      if (d.mode === 'pointer') return cancelPointer?.()
      flip(() => place(d.li, d.from.col, d.from.index))
      endKeyboard()
      focusCard(d.li)
      announce('Movimento cancelado. O cartão "' + cardTitle(d.li) + '" voltou para a ' + where(d.from) + '.')
    }
    function moveBy(key) {
      const d = drag
      const room = (c) => cards(c).filter((li) => li !== d.li).length
      let { col, index } = d.to
      if (key === 'ArrowUp') index = Math.max(0, index - 1)
      else if (key === 'ArrowDown') index = Math.min(room(col), index + 1)
      else if (key === 'Home') index = 0
      else if (key === 'End') index = room(col)
      else {
        const next = col + (key === 'ArrowLeft' ? -1 : 1)
        if (next < 0 || next >= cols.length) return announce(key === 'ArrowLeft' ? 'Esta já é a primeira coluna.' : 'Esta já é a última coluna.')
        col = next
        index = Math.min(index, room(next))
      }
      if (col === d.to.col && index === d.to.index) return announce(index === 0 ? 'O cartão já está no topo da coluna.' : 'O cartão já está no fim da coluna.')
      d.to = { col, index }
      flip(() => place(d.li, col, index))
      refresh()
      focusCard(d.li)
      announce(where(d.to) + '.' + limitNote(col))
    }

    root.addEventListener('keydown', (e) => {
      const card = e.target.closest?.('[data-card]')
      if (!card || !root.contains(card)) return
      const li = card.closest('[data-card-id]')
      if (drag?.mode === 'keyboard') {
        if (e.key === ' ' || e.key === 'Enter') drop()
        else if (e.key === 'Escape') cancel()
        else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) moveBy(e.key)
        else {
          if (e.key === 'Tab') cancel()
          return
        }
        e.preventDefault()
        return
      }
      if (drag) return
      if (e.key === ' ') {
        e.preventDefault()
        return pickUp(li)
      }
      // Sem cartão na mão, as setas passam de um cartão para outro.
      const p = posOf(li)
      let target = null
      const here = cards(p.col)
      if (e.key === 'ArrowDown') target = here[p.index + 1]
      else if (e.key === 'ArrowUp') target = here[p.index - 1]
      else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const step = e.key === 'ArrowRight' ? 1 : -1
        for (let c = p.col + step; c >= 0 && c < cols.length; c += step) {
          const list = cards(c)
          if (list.length) {
            target = list[Math.min(p.index, list.length - 1)]
            break
          }
        }
      }
      if (!target) return
      e.preventDefault()
      focusCard(target)
    })
    // Um clique fora do quadro com um cartão pego pelo teclado cancela o movimento.
    window.addEventListener('pointerdown', (e) => {
      if (drag?.mode === 'keyboard' && !root.contains(e.target)) cancel()
    })

    /* ------------------------ Mover para… (sem arrastar) ----------------------- */

    root.addEventListener('change', (e) => {
      const select = e.target.closest?.('.kb__move select')
      if (!select || drag) return
      const li = select.closest('[data-card-id]')
      const col = Number(select.value)
      select.value = ''
      const from = posOf(li)
      if (Number.isNaN(col) || col === from.col || !cols[col]) return
      const to = { col, index: cards(col).length }
      flip(() => place(li, col, to.index))
      refresh()
      focusCard(li)
      announce('Cartão "' + cardTitle(li) + '" movido para a ' + where(to) + '.' + limitNote(col))
      committed(li, from, to)
    })

    /* ------------------------------ ponteiro ------------------------------ */

    let cancelPointer = null
    const preventSelect = (e) => drag?.mode === 'pointer' && e.preventDefault()
    document.addEventListener('selectstart', preventSelect)

    root.addEventListener('pointerdown', (e) => {
      const card = e.target.closest?.('[data-card]')
      if (!card || e.button !== 0 || drag) return
      const li = card.closest('[data-card-id]')
      const rect = card.getBoundingClientRect()
      const start = { x: e.clientX, y: e.clientY }
      const pointer = { ...start }
      const touch = e.pointerType !== 'mouse'
      const pid = e.pointerId
      let started = false
      let frame = 0
      let timer = 0
      let ghost = null
      let holder = null

      const placeGhost = () => {
        if (ghost) ghost.style.transform = 'translate(' + (pointer.x - (start.x - rect.left)) + 'px, ' + (pointer.y - (start.y - rect.top)) + 'px)' + (reduce.matches ? '' : ' rotate(1.5deg)')
      }
      /** Coluna e vaga sob o ponteiro, lidas do layout (não das transformações). */
      function locate() {
        let col = drag.to.col
        let best = Infinity
        cols.forEach((el, i) => {
          const r = el.getBoundingClientRect()
          const dist = pointer.x < r.left ? r.left - pointer.x : pointer.x > r.right ? pointer.x - r.right : 0
          if (dist < best) {
            best = dist
            col = i
          }
        })
        const top = lists[col].getBoundingClientRect().top
        let index = 0
        cards(col).forEach((el) => {
          if (pointer.y > top + el.offsetTop + el.offsetHeight / 2) index++
        })
        return { col, index }
      }
      function retarget() {
        if (!drag || drag.mode !== 'pointer') return
        const to = locate()
        if (to.col === drag.to.col && to.index === drag.to.index) return
        drag.to = to
        flip(() => place(holder, to.col, to.index))
        refresh()
      }
      function edgeScroll() {
        const r = scroller.getBoundingClientRect()
        const v = pointer.x < r.left + 48 ? -(r.left + 48 - pointer.x) / 3 : pointer.x > r.right - 48 ? (pointer.x - (r.right - 48)) / 3 : 0
        if (v) {
          scroller.scrollLeft += Math.max(-18, Math.min(18, v))
          retarget()
        }
        frame = requestAnimationFrame(edgeScroll)
      }
      function begin() {
        started = true
        getSelection()?.removeAllRanges()
        const p = posOf(li)
        drag = { mode: 'pointer', li, from: p, to: { ...p } }
        holder = document.createElement('li')
        holder.className = 'kb__placeholder'
        holder.setAttribute('aria-hidden', 'true')
        holder.style.height = rect.height + 'px'
        lists[p.col].insertBefore(holder, li)
        li.hidden = true // fica montado: o dedo continua mandando eventos para ele
        ghost = document.createElement('div')
        ghost.className = 'kb__ghost'
        ghost.setAttribute('aria-hidden', 'true')
        ghost.style.width = rect.width + 'px'
        ghost.append(card.querySelector('.kb__body').cloneNode(true))
        root.append(ghost)
        placeGhost()
        refresh()
        frame = requestAnimationFrame(edgeScroll)
      }
      function finish() {
        holder?.remove()
        ghost?.remove()
        li.hidden = false
      }
      function stop() {
        clearTimeout(timer)
        cancelAnimationFrame(frame)
        window.removeEventListener('pointermove', onMove)
        window.removeEventListener('pointerup', onUp)
        window.removeEventListener('pointercancel', onCancel)
        window.removeEventListener('keydown', onKey, true)
        window.removeEventListener('touchmove', blockScroll)
        window.removeEventListener('scroll', retarget, true)
        window.removeEventListener('contextmenu', blockMenu)
        cancelPointer = null
      }
      function onMove(ev) {
        if (ev.pointerId !== pid) return
        pointer.x = ev.clientX
        pointer.y = ev.clientY
        if (!started) {
          const moved = Math.hypot(ev.clientX - start.x, ev.clientY - start.y)
          // Um dedo que se move antes do toque longo está rolando a página, não arrastando.
          if (touch && moved > 8) stop()
          else if (!touch && moved > 4) begin()
          return
        }
        placeGhost()
        retarget()
      }
      function onUp(ev) {
        if (ev.pointerId !== pid) return
        stop()
        if (!started || !drag) return
        const d = drag
        drag = null
        lists[d.to.col].insertBefore(li, holder)
        finish()
        refresh()
        if (d.from.col === d.to.col && d.from.index === d.to.index) return
        announce('Cartão "' + cardTitle(li) + '" movido para a ' + where(d.to) + '.' + limitNote(d.to.col))
        committed(li, d.from, d.to)
      }
      function onCancel(ev) {
        if (ev.pointerId !== pid) return
        stop()
        if (!started) return
        drag = null
        finish()
        refresh()
      }
      function onKey(ev) {
        if (ev.key !== 'Escape' || !started) return
        ev.preventDefault()
        ev.stopPropagation()
        cancelPointer?.()
      }
      const blockScroll = (ev) => started && ev.preventDefault()
      const blockMenu = (ev) => ev.preventDefault()

      cancelPointer = () => {
        const d = drag
        stop()
        drag = null
        finish()
        refresh()
        if (d) announce('Movimento cancelado. O cartão "' + cardTitle(li) + '" voltou para a ' + where(d.from) + '.')
      }
      if (touch) timer = setTimeout(begin, options.longPress)
      window.addEventListener('pointermove', onMove)
      window.addEventListener('pointerup', onUp)
      window.addEventListener('pointercancel', onCancel)
      window.addEventListener('keydown', onKey, true)
      window.addEventListener('scroll', retarget, true)
      if (touch) {
        window.addEventListener('touchmove', blockScroll, { passive: false })
        window.addEventListener('contextmenu', blockMenu)
      }
    })

    refresh()
  }

  document.querySelectorAll('[data-kanban]').forEach(kanban)
})()
`,
  }
}

export default port
