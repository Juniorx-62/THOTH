import { DragDropHorizontalIcon, DragDropVerticalIcon, File02Icon, FileCodeIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'

/**
 * Painéis redimensionáveis em HTML, CSS e JavaScript puro (porte de resizable/Resizable.tsx): dois ou três
 * painéis lado a lado ou empilhados, com tamanhos em porcentagem. Cada divisória é um separador focável
 * (padrão divisor de janela da WAI-ARIA): arrastar ou as setas mudam o tamanho (Shift anda o dobro), Home e
 * End vão aos limites, Enter ou dois cliques recolhem e restauram o painel recolhível. Abaixo de 460 px de
 * largura, os painéis lado a lado passam a empilhados, como no exemplo em React.
 */
interface Panel {
  id: string
  label: string
  size: number
  min: number
  max?: number
  collapsible?: boolean
}

const files = ['pedidos.ts', 'frete.ts', 'carrinho.tsx', 'estilos.css', 'README.md']
const code = [
  '// Calcula o frete pelo CEP de destino',
  'export function calcularFrete(cep: string, pesoKg: number) {',
  '  const regiao = regiaoDoCep(cep)',
  "  const base = regiao === 'Sudeste' ? 12.9 : 18.5",
  '  return base + pesoKg * 2.4',
  '}',
]
const chats = [
  ['Ana Souza', 'Orçamento aprovado', '09:42'],
  ['Rafael Lima', 'Nova versão do contrato', '08:15'],
  ['Beatriz Santos', 'Reunião de quinta', 'ontem'],
  ['Carlos Pereira', 'Notas fiscais de outubro', 'ontem'],
]
const rows = [
  ['Ana Souza', 'São Paulo', 'R$ 1.234,56'],
  ['Rafael Lima', 'Recife', 'R$ 980,00'],
  ['Beatriz Santos', 'Curitiba', 'R$ 642,30'],
  ['Carlos Pereira', 'Belo Horizonte', 'R$ 515,90'],
]
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const content: Record<string, string> = {
  arquivos: `<ul class="rz-files">${files.map((f, i) => `<li${i === 1 ? ' class="is-current"' : ''}>${iconSvg(f.endsWith('.md') ? File02Icon : FileCodeIcon)}<span>${f}</span></li>`).join('')}</ul>`,
  editor: `<pre class="rz-code">${code.map((line, i) => `<span class="rz-code__line"><span class="rz-code__n" aria-hidden="true">${i + 1}</span><span${line.startsWith('//') ? ' class="rz-code__comment"' : ''}>${esc(line)}</span></span>`).join('')}</pre>`,
  previa: `<div class="rz-pad"><div class="rz-card"><p class="rz-muted">Frete para 01310-100</p><p class="rz-big">R$ 18,90</p><p class="rz-small">Chega em até 3 dias úteis</p></div></div>`,
  conversas: `<ul class="rz-chats">${chats.map(([who, subject, when], i) => `<li${i === 0 ? ' class="is-current"' : ''}><span class="rz-chats__top"><strong>${who}</strong><span>${when}</span></span><span class="rz-small">${subject}</span></li>`).join('')}</ul>`,
  mensagem: `<div class="rz-pad rz-message"><p class="rz-message__title">Orçamento aprovado</p><p class="rz-muted">Ana Souza · hoje, 09:42</p><p class="rz-message__body">Oi, Rafael! O orçamento do site foi aprovado pela diretoria. Podemos começar na segunda-feira, 17/11. Envio o contrato assinado até amanhã.</p></div>`,
  consulta: `<pre class="rz-code">SELECT cliente, cidade, total\nFROM pedidos\nWHERE situacao = 'pago'\nORDER BY total DESC;</pre>`,
  resultados: `<table class="rz-table"><thead><tr><th>Cliente</th><th>Cidade</th><th class="rz-num">Total</th></tr></thead><tbody>${rows.map(([c, city, total]) => `<tr><td>${c}</td><td class="rz-muted">${city}</td><td class="rz-num">${total}</td></tr>`).join('')}</tbody></table>`,
  registro: `<pre class="rz-code rz-muted">14:02:11  Consulta iniciada\n14:02:11  4 linhas encontradas em 38 ms</pre>`,
}

const layouts = (collapsible: boolean): Record<string, Panel[]> => ({
  'horizontal-three': [
    { id: 'arquivos', label: 'Arquivos', size: 22, min: 14, max: 40, collapsible },
    { id: 'editor', label: 'Editor', size: 48, min: 25 },
    { id: 'previa', label: 'Prévia', size: 30, min: 18, max: 50, collapsible },
  ],
  'horizontal-two': [
    { id: 'conversas', label: 'Conversas', size: 38, min: 25, max: 60, collapsible },
    { id: 'mensagem', label: 'Mensagem', size: 62, min: 35 },
  ],
  'vertical-three': [
    { id: 'consulta', label: 'Consulta', size: 34, min: 20 },
    { id: 'resultados', label: 'Resultados', size: 46, min: 25 },
    { id: 'registro', label: 'Registro', size: 20, min: 12, collapsible },
  ],
  'vertical-two': [
    { id: 'consulta', label: 'Consulta', size: 40, min: 20, max: 70 },
    { id: 'resultados', label: 'Resultados', size: 60, min: 25, collapsible },
  ],
})

const port: VanillaPort = (p) => {
  const direction = p.direction === 'vertical' ? 'vertical' : 'horizontal'
  const count = p.count === 'two' ? 'two' : 'three'
  const collapsible = p.collapsible !== false
  const grip = p.handle !== 'line'
  const showSizes = p.showSizes !== false
  const panels = layouts(collapsible)[`${direction}-${count}`]
  const horizontal = direction === 'horizontal'
  const handle = (prev: Panel) =>
    `    <div class="rz__handle" role="separator" tabindex="0" aria-orientation="${horizontal ? 'vertical' : 'horizontal'}" aria-label="${prev.label}" aria-valuenow="${prev.size}" aria-valuemin="${prev.collapsible ? 0 : prev.min}" aria-valuemax="${prev.max ?? 90}" aria-valuetext="${prev.label}: ${prev.size}%">
      <span class="rz__line" aria-hidden="true"></span>${grip ? `<span class="rz__grip" aria-hidden="true">${iconSvg(DragDropVerticalIcon, 'rz__grip-v')}${iconSvg(DragDropHorizontalIcon, 'rz__grip-h')}</span>` : ''}
    </div>`
  const panel = (q: Panel) =>
    `    <div class="rz__panel" role="group" aria-label="${q.label}" data-panel data-size="${q.size}" data-min="${q.min}"${q.max ? ` data-max="${q.max}"` : ''}${q.collapsible ? ' data-collapsible' : ''} style="flex: ${q.size} 1 0px">
      <div class="rz-pane">
        <div class="rz-pane__bar"><span class="rz-pane__title">${q.label}</span>${showSizes ? `<span class="rz-pane__size" data-size-label>${q.size}%</span>` : ''}</div>
        <div class="rz-pane__body">${content[q.id]}</div>
      </div>
    </div>`
  return {
    html: `<div class="rz-demo">
  <div class="rz-frame">
  <div class="rz" data-resizable data-direction="${direction}" data-step="5"${horizontal ? ' data-stack-below="460"' : ''}>
${panels.map((q, i) => (i > 0 ? `${handle(panels[i - 1])}\n${panel(q)}` : panel(q))).join('\n')}
  </div>
  </div>
  <p class="rz-demo__hint"><span data-stack-note hidden>Nesta largura, os painéis ficam empilhados. </span>Arraste as divisórias ou use as setas com uma delas em foco.${collapsible ? ' Dois cliques ou Enter recolhem o painel ao lado.' : ''}</p>
</div>`,
    css: `.rz { display: flex; width: 100%; height: 100%; min-width: 0; min-height: 0; }
.rz[data-direction='vertical'] { flex-direction: column; }
.rz__panel { position: relative; min-width: 0; min-height: 0; overflow: hidden; }
.rz__handle {
  position: relative;
  z-index: 1;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  touch-action: none;
  user-select: none;
  outline: none;
}
.rz[data-direction='horizontal'] > .rz__handle { width: 1px; cursor: col-resize; }
.rz[data-direction='vertical'] > .rz__handle { height: 1px; cursor: row-resize; }
/* Área de toque maior que a linha, maior ainda para dedos. */
.rz__handle::before { content: ''; position: absolute; }
.rz[data-direction='horizontal'] > .rz__handle::before { top: 0; bottom: 0; left: -6px; right: -6px; }
.rz[data-direction='vertical'] > .rz__handle::before { left: 0; right: 0; top: -6px; bottom: -6px; }
@media (pointer: coarse) {
  .rz[data-direction='horizontal'] > .rz__handle::before { left: -12px; right: -12px; }
  .rz[data-direction='vertical'] > .rz__handle::before { top: -12px; bottom: -12px; }
}
.rz__line { position: absolute; background: var(--color-border); pointer-events: none; transition: background-color 150ms, width 150ms, height 150ms; }
.rz[data-direction='horizontal'] > .rz__handle > .rz__line { top: 0; bottom: 0; left: 50%; width: 1px; transform: translateX(-50%); }
.rz[data-direction='vertical'] > .rz__handle > .rz__line { left: 0; right: 0; top: 50%; height: 1px; transform: translateY(-50%); }
.rz__handle:hover > .rz__line, .rz__handle[data-dragging] > .rz__line { background: var(--color-primary); }
.rz__handle:focus-visible > .rz__line { background: var(--color-ring); }
.rz[data-direction='horizontal'] > .rz__handle:is(:hover, [data-dragging]) > .rz__line { width: 2px; }
.rz[data-direction='horizontal'] > .rz__handle:focus-visible > .rz__line { width: 3px; }
.rz[data-direction='vertical'] > .rz__handle:is(:hover, [data-dragging]) > .rz__line { height: 2px; }
.rz[data-direction='vertical'] > .rz__handle:focus-visible > .rz__line { height: 3px; }
.rz__grip {
  position: relative;
  display: grid;
  place-items: center;
  border: 1px solid var(--color-border-strong);
  border-radius: 6px;
  background: var(--color-surface-elevated);
  color: var(--color-fg-subtle);
  pointer-events: none;
  transition: color 150ms, border-color 150ms;
}
.rz[data-direction='horizontal'] > .rz__handle > .rz__grip { width: 14px; height: 24px; }
.rz[data-direction='vertical'] > .rz__handle > .rz__grip { width: 24px; height: 14px; }
.rz__grip svg { width: 12px; height: 12px; }
.rz[data-direction='horizontal'] .rz__grip-h,
.rz[data-direction='vertical'] .rz__grip-v { display: none; }
.rz__handle:is(:hover, :focus-visible, [data-dragging]) > .rz__grip { color: var(--color-fg); }
.rz__handle:focus-visible > .rz__grip { border-color: var(--color-ring); }
/* Divisória encostada na borda (painel da ponta recolhido): a pega fica para dentro. */
.rz[data-direction='horizontal'] > .rz__handle[data-edge='start'] > .rz__grip { transform: translateX(50%); }
.rz[data-direction='horizontal'] > .rz__handle[data-edge='end'] > .rz__grip { transform: translateX(-50%); }
.rz[data-direction='vertical'] > .rz__handle[data-edge='start'] > .rz__grip { transform: translateY(50%); }
.rz[data-direction='vertical'] > .rz__handle[data-edge='end'] > .rz__grip { transform: translateY(-50%); }
@media (prefers-reduced-motion: reduce) {
  .rz__line, .rz__grip { transition: none; }
}

/* Exemplo em volta */
.rz-demo { display: flex; width: min(720px, 100%); flex-direction: column; gap: 8px; font-family: system-ui, sans-serif; }
.rz-demo__hint { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.rz-frame { height: 360px; overflow: hidden; border: 1px solid var(--color-border); border-radius: 16px; background: var(--color-surface); color: var(--color-fg); }
.rz-pane { display: flex; height: 100%; min-height: 0; flex-direction: column; }
.rz-pane__bar { display: flex; height: 32px; flex-shrink: 0; align-items: center; justify-content: space-between; gap: 8px; padding: 0 12px; border-bottom: 1px solid var(--color-border); background: var(--color-background-subtle); }
.rz-pane__title, .rz-pane__size { font: 500 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0.06em; text-transform: uppercase; color: var(--color-fg-subtle); }
.rz-pane__title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rz-pane__size { flex-shrink: 0; font-variant-numeric: tabular-nums; }
.rz-pane__body { min-height: 0; flex: 1; overflow: auto; }
.rz-files, .rz-chats { display: flex; flex-direction: column; gap: 1px; margin: 0; padding: 6px; list-style: none; }
.rz-files li { display: flex; align-items: center; gap: 8px; padding: 4px 8px; border-radius: 10px; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.rz-files li span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rz-files svg { width: 14px; height: 14px; flex-shrink: 0; }
.rz-files .is-current, .rz-chats .is-current { background: var(--color-muted); color: var(--color-fg); }
.rz-chats li { display: flex; flex-direction: column; gap: 2px; padding: 8px 10px; border-radius: 10px; }
.rz-chats__top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 14px; line-height: 20px; }
.rz-chats__top strong { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 500; }
.rz-chats__top span { flex-shrink: 0; font-size: 10px; color: var(--color-fg-subtle); }
.rz-code { margin: 0; padding: 12px; font: 12px/20px ui-monospace, SFMono-Regular, Menlo, monospace; color: var(--color-fg-muted); white-space: pre; }
.rz-code__line { display: flex; gap: 12px; }
.rz-code__n { width: 16px; flex-shrink: 0; text-align: right; color: color-mix(in srgb, var(--color-fg-subtle) 70%, transparent); user-select: none; }
.rz-code__comment { color: var(--color-fg-subtle); }
.rz-pad { padding: 12px; }
.rz-card { padding: 12px; border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); }
.rz-card p, .rz-message p { margin: 0; }
.rz-muted { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.rz-small { font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.rz-big { margin-top: 4px !important; font-size: 18px; line-height: 28px; font-weight: 600; font-variant-numeric: tabular-nums; }
.rz-message { padding: 16px; }
.rz-message__title { font-weight: 500; }
.rz-message__body { max-width: 65ch; margin-top: 12px !important; font-size: 14px; line-height: 24px; color: var(--color-fg-muted); }
.rz-table { width: 100%; min-width: 320px; border-collapse: collapse; font-size: 12px; text-align: left; }
.rz-table th { padding: 6px 12px; font-weight: 500; color: var(--color-fg-subtle); }
.rz-table td { padding: 6px 12px; }
.rz-table tr { border-bottom: 1px solid var(--color-border); }
.rz-table tbody tr:last-child { border-bottom: 0; }
.rz-num { text-align: right; font-variant-numeric: tabular-nums; }`,
    js: `// Painéis redimensionáveis: divisórias que se arrastam ou mudam pelo teclado (WAI-ARIA, sem biblioteca).
(() => {
  const options = {
    onChange: (sizes, root) => {}, // tamanhos em %, um por painel
  }
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n))
  let uid = 0

  function resizable(root) {
    const panelEls = [...root.querySelectorAll(':scope > [data-panel]')]
    const handles = [...root.querySelectorAll(':scope > .rz__handle')]
    const panels = panelEls.map((el) => ({
      el,
      label: el.getAttribute('aria-label'),
      min: Number(el.dataset.min ?? 10),
      max: Number(el.dataset.max ?? 90),
      collapsible: el.hasAttribute('data-collapsible'),
      initial: Number(el.dataset.size),
    }))
    const total = panels.reduce((s, p) => s + p.initial, 0) || 1
    let sizes = panels.map((p) => (p.initial / total) * 100)
    const restore = {}
    const step = Number(root.dataset.step ?? 5)
    const requested = root.dataset.direction
    const horizontal = () => root.dataset.direction === 'horizontal'
    panels.forEach((p) => (p.el.id ||= 'rz-panel-' + ++uid))

    function render() {
      panels.forEach((p, i) => {
        p.el.style.flex = sizes[i] + ' 1 0px'
        const collapsed = sizes[i] < 0.5
        p.el.inert = collapsed
        p.el.toggleAttribute('data-collapsed', collapsed)
        const label = p.el.querySelector('[data-size-label]')
        if (label) label.textContent = Math.round(sizes[i]) + '%'
      })
      handles.forEach((h, i) => {
        const prev = panels[i]
        const value = Math.round(sizes[i])
        h.setAttribute('aria-controls', prev.el.id)
        h.setAttribute('aria-orientation', horizontal() ? 'vertical' : 'horizontal')
        h.setAttribute('aria-valuenow', String(value))
        h.setAttribute('aria-valuetext', sizes[i] < 0.5 ? prev.label + ': recolhido' : prev.label + ': ' + value + '%')
        const edge = i === 0 && sizes[0] < 0.5 ? 'start' : i === handles.length - 1 && sizes[i + 1] < 0.5 ? 'end' : ''
        if (edge) h.dataset.edge = edge
        else delete h.dataset.edge
      })
    }
    function commit(next) {
      sizes = next
      render()
      options.onChange([...sizes], root)
    }

    // Move a fronteira entre o painel i e o i + 1; um recolhível arrastado abaixo de metade do mínimo fecha.
    function moveBoundary(start, i, delta, snap) {
      const a = panels[i]
      const b = panels[i + 1]
      const pair = start[i] + start[i + 1]
      let sa = start[i] + delta
      let sb = pair - sa
      if (snap && a.collapsible && sa < a.min / 2) {
        sa = 0
        sb = pair
      } else if (snap && b.collapsible && sb < b.min / 2) {
        sb = 0
        sa = pair
      } else {
        const lo = Math.max(a.min, pair - b.max)
        const hi = Math.min(a.max, pair - b.min)
        sa = clamp(sa, Math.min(lo, hi), hi)
        sb = pair - sa
      }
      const next = [...start]
      next[i] = sa
      next[i + 1] = sb
      return next
    }
    // A divisória recolhe o painel de antes, ou o de depois se só ele puder.
    function toggleCollapse(i) {
      const t = panels[i].collapsible ? i : panels[i + 1]?.collapsible ? i + 1 : -1
      if (t < 0) return
      const o = t === i ? i + 1 : i
      const target = panels[t]
      const pair = sizes[t] + sizes[o]
      const next = [...sizes]
      if (sizes[t] < 0.5) {
        const wanted = clamp(restore[t] ?? target.initial, target.min, target.max)
        next[t] = clamp(wanted, Math.min(target.min, pair), Math.max(0, pair - panels[o].min))
        next[o] = pair - next[t]
      } else {
        restore[t] = sizes[t]
        next[t] = 0
        next[o] = pair
      }
      commit(next)
    }

    handles.forEach((h, i) => {
      let drag = null
      h.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        const space = panelEls.reduce((s, el) => s + (horizontal() ? el.getBoundingClientRect().width : el.getBoundingClientRect().height), 0)
        drag = { start: horizontal() ? e.clientX : e.clientY, sizes: [...sizes], space: space || 1 }
        h.setPointerCapture(e.pointerId)
        h.focus({ preventScroll: true })
        h.dataset.dragging = ''
        document.documentElement.style.cursor = horizontal() ? 'col-resize' : 'row-resize'
        document.documentElement.style.userSelect = 'none'
      })
      h.addEventListener('pointermove', (e) => {
        if (!drag) return
        const delta = (((horizontal() ? e.clientX : e.clientY) - drag.start) / drag.space) * 100
        const next = moveBoundary(drag.sizes, i, delta, true)
        for (const k of [i, i + 1]) if (next[k] < 0.5 && drag.sizes[k] >= 0.5) restore[k] = drag.sizes[k]
        commit(next)
      })
      const end = () => {
        if (!drag) return
        drag = null
        delete h.dataset.dragging
        document.documentElement.style.cursor = ''
        document.documentElement.style.userSelect = ''
      }
      h.addEventListener('pointerup', end)
      h.addEventListener('pointercancel', end)
      h.addEventListener('lostpointercapture', end)
      h.addEventListener('dblclick', () => toggleCollapse(i))
      h.addEventListener('keydown', (e) => {
        const by = e.shiftKey ? step * 2 : step
        const back = horizontal() ? 'ArrowLeft' : 'ArrowUp'
        const forward = horizontal() ? 'ArrowRight' : 'ArrowDown'
        let next = null
        if (e.key === back) next = moveBoundary(sizes, i, -by, false)
        else if (e.key === forward) next = moveBoundary(sizes, i, by, false)
        else if (e.key === 'Home') next = moveBoundary(sizes, i, panels[i].min - sizes[i], false)
        else if (e.key === 'End') next = moveBoundary(sizes, i, panels[i].max - sizes[i], false)
        else if (e.key === 'Enter') {
          e.preventDefault()
          return toggleCollapse(i)
        } else return
        e.preventDefault()
        commit(next)
      })
    })

    // Lado a lado fica fino demais numa caixa estreita: empilha (data-stack-below, em px).
    const below = Number(root.dataset.stackBelow)
    if (below && requested === 'horizontal') {
      const note = root.closest('.rz-demo')?.querySelector('[data-stack-note]')
      new ResizeObserver(([entry]) => {
        const stacked = entry.contentRect.width > 0 && entry.contentRect.width < below
        root.dataset.direction = stacked ? 'vertical' : 'horizontal'
        if (note) note.hidden = !stacked
        render()
      }).observe(root.parentElement)
    }
    render()
  }

  document.querySelectorAll('[data-resizable]').forEach(resizable)
})()
`,
  }
}

export default port
