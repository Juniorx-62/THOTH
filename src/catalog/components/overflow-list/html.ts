import type { VanillaPort } from '../../types'

/**
 * Lista compacta em HTML, CSS e JavaScript puro (porte de overflow-list/OverflowList.tsx): uma fileira que
 * mostra quantos itens couberem e dobra o resto num botão "+N". A conta vem de uma cópia escondida e inerte
 * de cada item e é refeita quando a fileira muda de largura. "+N" abre a lista toda no lugar e "Mostrar
 * menos" dobra de volta. Sem script, todos os itens aparecem e a fileira é cortada.
 */
const TAGS = ['Design', 'React', 'Acessibilidade', 'Animação', 'Tipografia', 'Componentes', 'Tokens', 'Motion', 'Responsivo', 'Teste', 'Documentação', 'Exportação']
const PEOPLE = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabi', 'Hugo', 'Íris', 'João']
const COLORS = ['primary', 'success', 'warning', 'info', 'accent']

const port: VanillaPort = (p) => {
  const people = p.kind === 'people'
  const max = Math.min(99, Math.max(1, Math.round(Number(p.max ?? 99)) || 99))
  const width = Math.min(640, Math.max(160, Math.round(Number(p.width ?? 420)) || 420))
  const gap = people ? 4 : 8
  const items = people
    ? PEOPLE.map((n, i) => `      <li class="ovl__item"><span class="ovl-avatar ovl-avatar--${COLORS[i % COLORS.length]}" title="${n}">${n[0]}</span></li>`)
    : TAGS.map((t) => `      <li class="ovl__item"><span class="ovl-tag">${t}</span></li>`)
  return {
    html: `<div class="ovl-demo" style="width: ${width}px">
  <div class="ovl" data-overflow-list data-max="${max}" data-gap="${gap}" data-more="+{n}" data-less="Mostrar menos">
    <ul class="ovl__list" aria-label="${people ? 'Pessoas do projeto' : 'Etiquetas do projeto'}" style="gap: ${gap}px">
${items.join('\n')}
    </ul>
  </div>
</div>`,
    css: `.ovl-demo { max-width: 100%; font-family: system-ui, sans-serif; }
.ovl { position: relative; width: 100%; }
.ovl__list { display: flex; flex-wrap: nowrap; align-items: center; margin: 0; padding: 0; overflow: hidden; list-style: none; }
.ovl[data-open] .ovl__list { flex-wrap: wrap; overflow: visible; }
.ovl__item { flex-shrink: 0; }
.ovl__item[hidden] { display: none; }
.ovl__meter {
  position: absolute;
  top: 0;
  left: 0;
  display: flex;
  height: 0;
  flex-wrap: nowrap;
  overflow: hidden;
  visibility: hidden;
  pointer-events: none;
}
.ovl__meter > * { flex-shrink: 0; }
.ovl__chip {
  position: relative;
  display: inline-flex;
  height: 28px;
  flex-shrink: 0;
  align-items: center;
  box-sizing: border-box;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-surface);
  color: var(--color-fg-muted);
  font: 500 12px/16px system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color 150ms, color 150ms;
}
.ovl__chip::after { content: ''; position: absolute; inset: -12px -6px; }
.ovl__chip:hover { border-color: var(--color-border-strong); color: var(--color-fg); }
.ovl__chip:focus-visible { outline: 2px solid var(--color-ring); }
.ovl-tag {
  display: inline-flex;
  height: 28px;
  align-items: center;
  box-sizing: border-box;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-surface-raised);
  color: var(--color-fg);
  font-size: 12px;
  white-space: nowrap;
}
.ovl-avatar {
  display: grid;
  width: 32px;
  height: 32px;
  box-sizing: border-box;
  place-items: center;
  border: 2px solid var(--color-background);
  border-radius: 9999px;
  color: var(--color-fg);
  font-size: 12px;
  font-weight: 600;
}
.ovl-avatar--primary { background: color-mix(in srgb, var(--color-primary) 20%, transparent); }
.ovl-avatar--success { background: color-mix(in srgb, var(--color-success) 20%, transparent); }
.ovl-avatar--warning { background: color-mix(in srgb, var(--color-warning) 20%, transparent); }
.ovl-avatar--info { background: color-mix(in srgb, var(--color-info) 20%, transparent); }
.ovl-avatar--accent { background: color-mix(in srgb, var(--color-accent) 20%, transparent); }
@media (prefers-reduced-motion: reduce) {
  .ovl__chip { transition: none; }
}`,
    js: `// Lista compacta: mostra quantos itens couberem e dobra o resto num botão "+N" (sem biblioteca).
(() => {
  const options = {
    more: (hidden, root) => (root.dataset.more || '+{n}').replace('{n}', hidden), // texto do botão "+N"
    less: (root) => root.dataset.less || 'Mostrar menos',
  }
  let uid = 0

  function overflowList(root) {
    const list = root.querySelector('ul')
    const items = [...list.children]
    const max = Number(root.dataset.max) || Infinity
    const gap = Number(root.dataset.gap) || 8
    list.id ||= 'ovl-list-' + ++uid
    let fit = items.length
    let open = false

    // A cópia escondida e inerte de cada item, só para ler as larguras.
    const meter = document.createElement('div')
    meter.className = 'ovl__meter'
    meter.setAttribute('aria-hidden', 'true')
    meter.inert = true
    meter.style.gap = gap + 'px'
    items.forEach((li) => {
      const copy = document.createElement('div')
      copy.dataset.item = ''
      copy.append(...[...li.childNodes].map((n) => n.cloneNode(true)))
      meter.append(copy)
    })
    const meterChip = document.createElement('span')
    meterChip.className = 'ovl__chip'
    meterChip.textContent = options.more(items.length, root)
    meter.append(meterChip)
    root.append(meter)

    // O botão "+N" / "Mostrar menos", no fim da lista.
    const toggleItem = document.createElement('li')
    toggleItem.className = 'ovl__item'
    const toggle = document.createElement('button')
    toggle.type = 'button'
    toggle.className = 'ovl__chip'
    toggle.setAttribute('aria-controls', list.id)
    toggleItem.append(toggle)
    list.append(toggleItem)

    function paint() {
      const hidden = items.length - fit
      items.forEach((li, i) => (li.hidden = !open && i >= fit))
      if (open) root.dataset.open = ''
      else delete root.dataset.open
      toggleItem.hidden = hidden <= 0
      toggle.setAttribute('aria-expanded', String(open))
      if (open) {
        toggle.textContent = options.less(root)
        toggle.removeAttribute('aria-label')
      } else {
        toggle.textContent = options.more(hidden, root)
        toggle.setAttribute('aria-label', options.more(hidden, root) + ': mostrar os outros ' + hidden)
      }
    }
    function measure() {
      const available = root.clientWidth
      const widths = [...meter.querySelectorAll('[data-item]')].map((e) => e.offsetWidth)
      const chip = meterChip.offsetWidth || 48
      const total = widths.reduce((a, w) => a + w, 0) + gap * Math.max(0, widths.length - 1)
      if (total <= available && widths.length <= max) fit = widths.length
      else {
        let used = 0
        let n = 0
        for (const w of widths) {
          const next = used + w + (n ? gap : 0)
          if (next + gap + chip > available || n >= max) break
          used = next
          n++
        }
        fit = Math.max(1, n)
      }
      paint()
    }

    toggle.addEventListener('click', () => {
      open = !open
      paint()
      toggle.focus() // o mesmo botão troca de texto; o foco fica nele
    })
    new ResizeObserver(measure).observe(root)
    measure()
  }

  document.querySelectorAll('[data-overflow-list]').forEach(overflowList)
})()
`,
  }
}

export default port
