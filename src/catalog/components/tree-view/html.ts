import {
  ArrowRight01Icon,
  File02Icon,
  FileBracesIcon,
  FileCodeIcon,
  FileEmpty02Icon,
  FileImageIcon,
  FileLockedIcon,
  FileMusicIcon,
  FileSpreadsheetIcon,
  FileVideoIcon,
  FileZipIcon,
  Folder01Icon,
  FolderOpenIcon,
  MinusSignIcon,
  Tick02Icon,
} from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Árvore de arquivos em HTML, CSS e JavaScript puro (porte de tree-view/TreeView.tsx), no padrão tree view
 * do WAI-ARIA: pastas abrem e fecham; os itens são escolhidos um por vez ou marcados com caixas, e a pasta
 * fica parcial quando só parte dela está marcada. Teclado: ↑ ↓ andam, → abre ou entra na pasta, ← fecha ou
 * volta à pasta de cima, Home e End, * abre todas as pastas do mesmo nível e letras pulam para um item.
 * Uma só parada de Tab (tabindex móvel).
 */
interface Node {
  id: string
  label: string
  meta?: string
  disabled?: boolean
  children?: Node[]
}

const PROJECT: Node[] = [
  {
    id: 'src',
    label: 'src',
    children: [
      {
        id: 'componentes',
        label: 'componentes',
        children: [
          { id: 'carrinho', label: 'Carrinho.tsx', meta: '4 KB' },
          { id: 'cartao-produto', label: 'CartaoProduto.tsx', meta: '3 KB' },
          { id: 'cabecalho', label: 'Cabecalho.tsx', meta: '2 KB' },
        ],
      },
      {
        id: 'paginas',
        label: 'paginas',
        children: [
          { id: 'inicio', label: 'inicio.tsx', meta: '6 KB' },
          { id: 'checkout', label: 'checkout.tsx', meta: '9 KB' },
          { id: 'pedidos', label: 'pedidos.tsx', meta: '5 KB' },
        ],
      },
      { id: 'tema', label: 'tema.css', meta: '1 KB' },
      { id: 'utilidades', label: 'utilidades.ts', meta: '2 KB' },
    ],
  },
  {
    id: 'public',
    label: 'public',
    children: [
      { id: 'logo', label: 'logo.svg', meta: '8 KB' },
      { id: 'banner', label: 'banner-black-friday.png', meta: '412 KB' },
    ],
  },
  {
    id: 'docs',
    label: 'docs',
    children: [
      { id: 'manual', label: 'manual-de-marca.pdf', meta: '2,4 MB' },
      { id: 'precos', label: 'precos-2027.xlsx', meta: '86 KB' },
      { id: 'contrato', label: 'contrato-assinado.pdf', meta: '1,1 MB', disabled: true },
    ],
  },
  { id: 'pacote', label: 'package.json', meta: '1 KB' },
  { id: 'leiame', label: 'README.md', meta: '3 KB' },
  { id: 'env', label: '.env.exemplo', meta: '1 KB' },
]
const EXPANDED = ['src', 'componentes']
const SELECTED = 'carrinho'
const CHECKED = ['carrinho', 'cartao-produto', 'logo']

const EXT: Array<[RegExp, typeof FileCodeIcon, string]> = [
  [/\.(tsx?|jsx?|mjs|css|scss|html?|vue|svelte|py|rb|go|rs|java|php)$/i, FileCodeIcon, 'chart-1'],
  [/\.json$/i, FileBracesIcon, 'chart-2'],
  [/\.(png|jpe?g|gif|svg|webp|avif|ico)$/i, FileImageIcon, 'chart-3'],
  [/\.(csv|xlsx?|ods|numbers)$/i, FileSpreadsheetIcon, 'chart-4'],
  [/\.(zip|rar|7z|tar|gz)$/i, FileZipIcon, 'chart-5'],
  [/\.(mp4|mov|webm|mkv)$/i, FileVideoIcon, 'chart-3'],
  [/\.(mp3|wav|ogg|flac)$/i, FileMusicIcon, 'chart-3'],
  [/(^|\.)env(\.|$)|\.(pem|key)$/i, FileLockedIcon, 'warning'],
  [/\.(md|mdx|txt|pdf|docx?|odt|rtf)$/i, File02Icon, 'fg-muted'],
]
const count = (nodes: Node[]): number => nodes.reduce((n, node) => n + 1 + count(node.children ?? []), 0)
const leaves = (node: Node): string[] => (node.children?.length ? node.children.flatMap(leaves) : node.disabled ? [] : [node.id])
function pathOf(nodes: Node[], id: string, trail: string[] = []): string | null {
  for (const n of nodes) {
    if (n.id === id) return [...trail, n.label].join('/')
    if (n.children) {
      const found = pathOf(n.children, id, [...trail, n.label])
      if (found) return found
    }
  }
  return null
}

const port: VanillaPort = (p) => {
  const checkbox = p.selectionMode === 'checkbox'
  const guides = p.guides !== false
  const meta = p.meta !== false
  const compact = p.density === 'compact'
  const on = new Set(CHECKED)
  const stateOf = (node: Node) => {
    if (!node.children?.length) return on.has(node.id) ? 'checked' : 'unchecked'
    const all = leaves(node)
    const n = all.filter((id) => on.has(id)).length
    return n === 0 ? 'unchecked' : n === all.length ? 'checked' : 'mixed'
  }
  const icon = (node: Node) => {
    if (node.children) return iconSvg(Folder01Icon, 'tree__folder tree__folder--closed') + iconSvg(FolderOpenIcon, 'tree__folder tree__folder--open')
    const match = EXT.find(([re]) => re.test(node.label))
    return iconSvg(match?.[1] ?? FileEmpty02Icon, `tree__file tree__file--${match?.[2] ?? 'fg-subtle'}`)
  }
  let first = true
  const render = (list: Node[], depth: number, pad: string): string =>
    list
      .map((node, index) => {
        const parent = !!node.children?.length
        const open = parent && EXPANDED.includes(node.id)
        const selected = !checkbox && node.id === SELECTED
        const state = checkbox ? stateOf(node) : undefined
        const tabStop = checkbox ? first : selected
        first = false
        const left = 8 + depth * 16
        const attrs = [
          'role="treeitem"',
          `class="tree__item"`,
          `data-id="${node.id}"`,
          `aria-level="${depth + 1}"`,
          `aria-setsize="${list.length}"`,
          `aria-posinset="${index + 1}"`,
          parent ? `aria-expanded="${open}"` : '',
          checkbox ? `aria-checked="${state === 'mixed' ? 'mixed' : state === 'checked'}"` : `aria-selected="${selected}"`,
          node.disabled ? 'aria-disabled="true"' : '',
          `tabindex="${tabStop ? 0 : -1}"`,
        ].filter(Boolean)
        const label = escapeHtml(node.label)
        const row = `${pad}  <div class="tree__row" style="padding-left: ${left}px">
${pad}    ${parent ? `<span class="tree__toggle" aria-hidden="true">${iconSvg(ArrowRight01Icon, 'tree__chevron')}</span>` : '<span class="tree__toggle tree__toggle--empty" aria-hidden="true"></span>'}${
          checkbox ? `\n${pad}    <span class="tree__check" aria-hidden="true">${iconSvg(Tick02Icon, 'tree__tick', 3)}${iconSvg(MinusSignIcon, 'tree__minus', 3)}</span>` : ''
        }
${pad}    <span class="tree__icon" aria-hidden="true">${icon(node)}</span>
${pad}    <span class="tree__label" title="${label}">${label}</span>${meta && node.meta ? `\n${pad}    <span class="tree__meta">${node.meta}</span>` : ''}
${pad}  </div>`
        const group = parent
          ? `\n${pad}  <ul role="group" class="tree__group"${guides ? ` style="--guide: ${left + 5}px"` : ''}${open ? '' : ' hidden'}>\n${render(node.children!, depth + 1, pad + '    ')}\n${pad}  </ul>`
          : ''
        return `${pad}<li ${attrs.join(' ')}>\n${row}${group}\n${pad}</li>`
      })
      .join('\n')
  const tree = render(PROJECT, 0, '      ')
  return {
    html: `<div class="tree-demo">
  <div class="tree-demo__card">
    <div class="tree-demo__head">
      <span class="tree-demo__title">${checkbox ? 'Escolha o que vai para o backup' : 'loja-aurora'}</span>
      <span class="tree-demo__count" data-tree-count>${checkbox ? `${CHECKED.length} marcados` : `${count(PROJECT)} itens`}</span>
    </div>
    <ul class="tree${compact ? ' tree--compact' : ''}${guides ? ' tree--guides' : ''}" role="tree" aria-label="${checkbox ? 'Arquivos para o backup' : 'Arquivos do projeto loja-aurora'}"${checkbox ? ' aria-multiselectable="true"' : ''} data-tree data-mode="${checkbox ? 'checkbox' : 'single'}">
${tree}
    </ul>
  </div>
  <p class="tree-demo__status" aria-live="polite" data-tree-status>${
    checkbox
      ? `${CHECKED.length} arquivos marcados. Espaço marca e desmarca.`
      : `Selecionado: ${pathOf(PROJECT, SELECTED)}. Enter ou dois cliques abrem.`
  }</p>
</div>`,
    css: `.tree-demo { display: flex; width: min(380px, 100%); flex-direction: column; gap: 8px; font-family: system-ui, sans-serif; }
.tree-demo__card { border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); }
.tree-demo__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 12px; border-bottom: 1px solid var(--color-border); }
.tree-demo__title { overflow: hidden; font-size: 14px; line-height: 20px; font-weight: 600; text-overflow: ellipsis; white-space: nowrap; color: var(--color-fg); }
.tree-demo__count { flex-shrink: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.tree-demo__status { margin: 0; overflow: hidden; font-size: 12px; line-height: 16px; text-overflow: ellipsis; white-space: nowrap; color: var(--color-fg-subtle); }
.tree, .tree__group { margin: 0; padding: 0; list-style: none; }
.tree { display: flex; max-height: 340px; flex-direction: column; padding: 6px; overflow-y: auto; }
.tree__group { position: relative; overflow: hidden; }
.tree__group[hidden] { display: none; }
.tree--guides .tree__group::before {
  content: '';
  position: absolute;
  top: 2px;
  bottom: 2px;
  left: var(--guide);
  width: 1px;
  pointer-events: none;
  background: var(--color-border);
}
.tree__item { outline: none; }
.tree__item:focus-visible > .tree__row { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.tree__row {
  position: relative;
  display: flex;
  height: 32px;
  align-items: center;
  gap: 6px;
  padding-right: 8px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 20px;
  color: var(--color-fg-muted);
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
}
.tree--compact .tree__row { height: 28px; }
.tree__row:hover { background: color-mix(in srgb, var(--color-muted) 60%, transparent); color: var(--color-fg); }
.tree__item[aria-selected='true'] > .tree__row { background: color-mix(in srgb, var(--color-primary) 12%, transparent); color: var(--color-fg); }
.tree__item[aria-checked='true'] > .tree__row { color: var(--color-fg); }
.tree__item[aria-disabled='true'] > .tree__row { opacity: 0.45; cursor: default; }
.tree__toggle { display: grid; width: 20px; height: 20px; margin-left: -4px; flex-shrink: 0; place-items: center; border-radius: 4px; color: var(--color-fg-subtle); }
.tree__toggle:not(.tree__toggle--empty):hover { background: var(--color-muted); color: var(--color-fg); }
.tree__chevron { width: 14px; height: 14px; transition: transform 150ms; }
.tree__item[aria-expanded='true'] > .tree__row .tree__chevron { transform: rotate(90deg); }
.tree__check {
  display: grid;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid var(--color-primary);
  border-radius: 5px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  transition: background-color 150ms, border-color 150ms;
}
.tree__check svg { display: none; width: 12px; height: 12px; }
.tree__item[aria-checked='false'] > .tree__row .tree__check { border-color: var(--color-border-strong); background: var(--color-surface); }
.tree__item[aria-checked='true'] > .tree__row .tree__tick,
.tree__item[aria-checked='mixed'] > .tree__row .tree__minus { display: block; }
.tree__icon { display: grid; width: 16px; height: 16px; flex-shrink: 0; place-items: center; }
.tree__icon svg { width: 16px; height: 16px; }
.tree__folder { color: var(--color-primary-emphasis); }
.tree__folder--open, .tree__item[aria-expanded='true'] > .tree__row .tree__folder--closed { display: none; }
.tree__item[aria-expanded='true'] > .tree__row .tree__folder--open { display: block; }
.tree__file--chart-1 { color: var(--color-chart-1); }
.tree__file--chart-2 { color: var(--color-chart-2); }
.tree__file--chart-3 { color: var(--color-chart-3); }
.tree__file--chart-4 { color: var(--color-chart-4); }
.tree__file--chart-5 { color: var(--color-chart-5); }
.tree__file--warning { color: var(--color-warning); }
.tree__file--fg-muted { color: var(--color-fg-muted); }
.tree__file--fg-subtle { color: var(--color-fg-subtle); }
.tree__label { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tree__item[aria-selected='true'] > .tree__row .tree__label,
.tree__item[aria-expanded='true'] > .tree__row .tree__label { color: var(--color-fg); }
.tree__meta { flex-shrink: 0; font: 400 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); }
@media (prefers-reduced-motion: reduce) {
  .tree__chevron, .tree__check { transition: none; }
}`,
    js: `// Árvore de arquivos (padrão tree view do WAI-ARIA): pastas, seleção ou caixas e teclado completo (sem biblioteca).
(() => {
  const options = {
    duration: 180, // abrir e fechar uma pasta, em ms
    onSelect: (id, root) => {}, // modo de um item
    onCheck: (ids, root) => {}, // modo de caixas: os arquivos marcados
    onOpen: (item, root) => {}, // Enter ou dois cliques num arquivo
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Digitar "a" também acha "Área".
  const fold = (s) => s.normalize('NFD').replace(/\\p{Diacritic}/gu, '').toLocaleLowerCase('pt-BR')

  function tree(root) {
    const checkbox = root.dataset.mode === 'checkbox'
    const demo = root.closest('.tree-demo')
    const status = demo?.querySelector('[data-tree-status]')
    const counter = demo?.querySelector('[data-tree-count]')
    const items = [...root.querySelectorAll('[role="treeitem"]')]
    const groupOf = (item) => item.querySelector(':scope > [role="group"]')
    const parentOf = (item) => item.parentElement.closest('[role="treeitem"]')
    const labelOf = (item) => item.querySelector(':scope > .tree__row .tree__label').textContent
    const leavesOf = (item) => {
      const group = groupOf(item)
      if (!group) return item.getAttribute('aria-disabled') === 'true' ? [] : [item]
      return [...group.querySelectorAll('[role="treeitem"]')].filter((i) => !groupOf(i) && i.getAttribute('aria-disabled') !== 'true')
    }
    const checked = new Set(items.filter((i) => !groupOf(i) && i.getAttribute('aria-checked') === 'true'))
    let selected = items.find((i) => i.getAttribute('aria-selected') === 'true') || null
    let typed = { text: '', at: 0 }
    const pathOf = (item) => {
      const parts = []
      for (let i = item; i; i = parentOf(i)) parts.unshift(labelOf(i))
      return parts.join('/')
    }
    // Visíveis: os itens cujas pastas acima estão todas abertas (uma pasta fechando já não conta).
    const visible = () =>
      items.filter((i) => {
        for (let p = parentOf(i); p; p = parentOf(p)) if (p.getAttribute('aria-expanded') !== 'true') return false
        return true
      })

    function focusItem(item) {
      if (!item) return
      items.forEach((i) => (i.tabIndex = i === item ? 0 : -1))
      item.focus()
    }
    function setOpen(item, open) {
      const group = groupOf(item)
      if (!group || open === (item.getAttribute('aria-expanded') === 'true')) return
      item.setAttribute('aria-expanded', String(open))
      group.getAnimations().forEach((a) => a.cancel())
      if (open) group.hidden = false
      if (reduced.matches) {
        group.hidden = !open
        return
      }
      const h = group.scrollHeight + 'px'
      const anim = group.animate(
        open ? [{ height: 0, opacity: 0 }, { height: h, opacity: 1 }] : [{ height: h, opacity: 1 }, { height: 0, opacity: 0 }],
        { duration: options.duration, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
      )
      if (!open) anim.onfinish = () => (group.hidden = true)
      // Fechou com o foco dentro: o foco volta para a pasta.
      if (!open && group.contains(document.activeElement)) focusItem(item)
    }
    function select(item) {
      if (selected) selected.setAttribute('aria-selected', 'false')
      selected = item
      item.setAttribute('aria-selected', 'true')
      if (status) status.textContent = 'Selecionado: ' + pathOf(item) + '. Enter ou dois cliques abrem.'
      options.onSelect(item.dataset.id, root)
    }
    function paintChecks() {
      items.forEach((item) => {
        if (!groupOf(item)) return item.setAttribute('aria-checked', String(checked.has(item)))
        const all = leavesOf(item)
        const n = all.filter((i) => checked.has(i)).length
        item.setAttribute('aria-checked', n === 0 ? 'false' : n === all.length ? 'true' : 'mixed')
      })
      const n = checked.size
      if (counter) counter.textContent = n + ' marcados'
      if (status) status.textContent = n + ' ' + (n === 1 ? 'arquivo marcado' : 'arquivos marcados') + '. Espaço marca e desmarca.'
    }
    function toggleCheck(item) {
      if (item.getAttribute('aria-disabled') === 'true') return
      const all = leavesOf(item)
      if (item.getAttribute('aria-checked') === 'true') all.forEach((i) => checked.delete(i))
      else all.forEach((i) => checked.add(i))
      paintChecks()
      options.onCheck([...checked].map((i) => i.dataset.id), root)
    }
    function open(item) {
      if (status) status.textContent = 'Abrindo ' + labelOf(item)
      options.onOpen(item, root)
    }

    root.addEventListener('keydown', (e) => {
      const item = e.target.closest('[role="treeitem"]')
      const list = visible()
      const i = list.indexOf(item)
      if (i < 0) return
      const group = groupOf(item)
      const isOpen = item.getAttribute('aria-expanded') === 'true'
      const disabled = item.getAttribute('aria-disabled') === 'true'
      switch (e.key) {
        case 'ArrowDown': focusItem(list[i + 1]); break
        case 'ArrowUp': focusItem(list[i - 1]); break
        case 'ArrowRight':
          if (group && !isOpen) setOpen(item, true)
          else if (group) focusItem(visible()[i + 1])
          break
        case 'ArrowLeft':
          if (group && isOpen) setOpen(item, false)
          else focusItem(parentOf(item))
          break
        case 'Home': focusItem(list[0]); break
        case 'End': focusItem(list[list.length - 1]); break
        case 'Enter':
          // Ação padrão: pastas abrem e fecham, arquivos são escolhidos e abertos.
          if (group) setOpen(item, !isOpen)
          else if (!disabled) {
            if (!checkbox) select(item)
            open(item)
          }
          break
        case ' ':
          if (disabled) break
          if (checkbox) toggleCheck(item)
          else select(item)
          break
        case '*': {
          // Abre todas as pastas deste nível.
          const level = item.parentElement
          list.filter((x) => x.parentElement === level && groupOf(x)).forEach((x) => setOpen(x, true))
          break
        }
        default: {
          if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return
          // Busca ao digitar: letras em sequência rápida pulam para o próximo item que combina.
          const now = Date.now()
          typed.text = now - typed.at > 600 ? e.key : typed.text + e.key
          typed.at = now
          const query = fold(typed.text)
          const start = typed.text.length === 1 ? i + 1 : i
          for (let k = 0; k < list.length; k++) {
            const v = list[(start + k) % list.length]
            if (fold(labelOf(v)).startsWith(query)) {
              focusItem(v)
              break
            }
          }
        }
      }
      e.preventDefault()
    })

    items.forEach((item) => {
      const row = item.querySelector(':scope > .tree__row')
      const toggle = row.querySelector('.tree__toggle:not(.tree__toggle--empty)')
      const disabled = item.getAttribute('aria-disabled') === 'true'
      row.addEventListener('click', (e) => {
        focusItem(item)
        if (disabled) return
        if (checkbox) return toggleCheck(item)
        select(item)
        if (groupOf(item) && e.detail <= 1) setOpen(item, item.getAttribute('aria-expanded') !== 'true')
      })
      row.addEventListener('dblclick', () => {
        if (!groupOf(item) && !disabled) open(item)
      })
      // A seta só abre e fecha; nunca escolhe nem marca.
      toggle?.addEventListener('click', (e) => {
        e.stopPropagation()
        focusItem(item)
        setOpen(item, item.getAttribute('aria-expanded') !== 'true')
      })
    })
  }

  document.querySelectorAll('[data-tree]').forEach(tree)
})()
`,
  }
}

export default port
