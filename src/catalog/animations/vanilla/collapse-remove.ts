import type { VanillaPort } from '../../types'

const ITEMS = [
  { id: 'top', label: 'Primeiro item' },
  { id: 'mid', label: 'Item removido' },
  { id: 'bottom', label: 'Último item' },
]

/**
 * Recolher e remover em HTML, CSS e JavaScript puro (porte de CollapseRemove.tsx): primeiro o conteúdo do item
 * some deslizando para a esquerda (metade da duração), depois o espaço dele se fecha, e os vizinhos nunca dão
 * saltos (Web Animations API). Com movimento reduzido, o item esmaece e o espaço fecha de uma vez.
 */
export const collapseRemovePort: VanillaPort = (_p, t) => ({
  html: `<ul class="collapse-list" data-collapse-list data-remove="mid">
${ITEMS.map((item) => `  <li data-id="${item.id}"><span aria-hidden="true"></span>${item.label}</li>`).join('\n')}
</ul>
<button type="button" class="replay" data-collapse-replay>Repetir</button>`,
  css: `.collapse-list {
  display: flex;
  flex-direction: column;
  width: 240px;
  max-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  font: 14px/1.4 system-ui, sans-serif;
}
.collapse-list li {
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  height: 52px;
  margin-bottom: 6px;
  padding: 0 12px;
  overflow: hidden;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  background: #1c1c1c;
  color: #fafafa;
}
.collapse-list li[hidden] {
  display: none;
}
.collapse-list li span {
  width: 24px;
  height: 24px;
  flex-shrink: 0;
  border-radius: 6px;
  background: #262626;
}`,
  js: `// Recolher e remover: o conteúdo sai primeiro, depois o espaço fecha (Web Animations API, sem biblioteca).
const options = {
  delay: ${t.delay}, // ms antes de o item sair
  fade: ${Math.round(t.duration / 2)}, // ms da primeira etapa: o conteúdo some
  duration: ${t.duration}, // ms da segunda etapa: o espaço fecha
  easing: '${t.easing}',
}

function collapseRemove(item, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const s = getComputedStyle(item)
  const from = { height: s.height, marginBottom: s.marginBottom, borderTopWidth: s.borderTopWidth, borderBottomWidth: s.borderBottomWidth }
  const to = { height: '0px', marginBottom: '0px', borderTopWidth: '0px', borderBottomWidth: '0px' }
  // 1. O conteúdo some (e, sem movimento reduzido, desliza 12 px para a esquerda), com uma curva que freia.
  item.animate(
    reduce ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-12px)' }],
    { duration: opts.fade, easing: 'cubic-bezier(0, 0, 0.58, 1)', fill: 'forwards' },
  )
  // 2. Só então o espaço fecha (com movimento reduzido, de uma vez).
  const close = item.animate([from, to], {
    duration: reduce ? 0 : opts.duration,
    delay: opts.fade,
    easing: opts.easing,
    fill: 'forwards',
  })
  // Terminado, o item sai da lista.
  close.finished.then(() => { item.hidden = true }, () => {})
}

function startCollapse(list, opts = options) {
  const item = list.querySelector('[data-id="' + list.dataset.remove + '"]')
  if (!item) return
  clearTimeout(list._collapseTimer)
  item.getAnimations().forEach((a) => a.cancel())
  item.hidden = false
  list._collapseTimer = setTimeout(() => collapseRemove(item, opts), opts.delay)
}

document.querySelectorAll('[data-collapse-list]').forEach((list) => startCollapse(list))

// Botão "Repetir" do exemplo (opcional): o item volta e sai de novo.
document.querySelector('[data-collapse-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-collapse-list]').forEach((list) => startCollapse(list))
})
`,
})
