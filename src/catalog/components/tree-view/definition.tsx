import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TreeView, type TreeNode } from './TreeView'

interface TreeDemoProps {
  selectionMode: 'single' | 'checkbox'
  guides: boolean
  meta: boolean
  density: 'compact' | 'comfortable'
}

const project = (meta: boolean): TreeNode[] => {
  const m = (size: string) => (meta ? size : undefined)
  return [
    {
      id: 'src',
      label: 'src',
      children: [
        {
          id: 'componentes',
          label: 'componentes',
          children: [
            { id: 'carrinho', label: 'Carrinho.tsx', meta: m('4 KB') },
            { id: 'cartao-produto', label: 'CartaoProduto.tsx', meta: m('3 KB') },
            { id: 'cabecalho', label: 'Cabecalho.tsx', meta: m('2 KB') },
          ],
        },
        {
          id: 'paginas',
          label: 'paginas',
          children: [
            { id: 'inicio', label: 'inicio.tsx', meta: m('6 KB') },
            { id: 'checkout', label: 'checkout.tsx', meta: m('9 KB') },
            { id: 'pedidos', label: 'pedidos.tsx', meta: m('5 KB') },
          ],
        },
        { id: 'tema', label: 'tema.css', meta: m('1 KB') },
        { id: 'utilidades', label: 'utilidades.ts', meta: m('2 KB') },
      ],
    },
    {
      id: 'public',
      label: 'public',
      children: [
        { id: 'logo', label: 'logo.svg', meta: m('8 KB') },
        { id: 'banner', label: 'banner-black-friday.png', meta: m('412 KB') },
      ],
    },
    {
      id: 'docs',
      label: 'docs',
      children: [
        { id: 'manual', label: 'manual-de-marca.pdf', meta: m('2,4 MB') },
        { id: 'precos', label: 'precos-2027.xlsx', meta: m('86 KB') },
        { id: 'contrato', label: 'contrato-assinado.pdf', meta: m('1,1 MB'), disabled: true },
      ],
    },
    { id: 'pacote', label: 'package.json', meta: m('1 KB') },
    { id: 'leiame', label: 'README.md', meta: m('3 KB') },
    { id: 'env', label: '.env.exemplo', meta: m('1 KB') },
  ]
}

const countNodes = (nodes: TreeNode[]): number => nodes.reduce((n, node) => n + 1 + countNodes(node.children ?? []), 0)

/** Path of a node, for the status line ("src/componentes/Carrinho.tsx"). */
function pathOf(nodes: TreeNode[], id: string, trail: string[] = []): string | null {
  for (const n of nodes) {
    if (n.id === id) return [...trail, n.label].join('/')
    if (n.children) {
      const found = pathOf(n.children, id, [...trail, n.label])
      if (found) return found
    }
  }
  return null
}

function TreeDemo({ selectionMode, guides, meta, density }: TreeDemoProps) {
  const nodes = project(meta)
  const [selected, setSelected] = useSyncedState<string>('carrinho')
  const [checked, setChecked] = useSyncedState<string[]>(['carrinho', 'cartao-produto', 'logo'])
  const [opened, setOpened] = useSyncedState<string | null>(null)
  const checkbox = selectionMode === 'checkbox'

  return (
    <div className="flex w-[min(380px,100%)] flex-col gap-2">
      <div className="rounded-xl border border-border bg-surface">
        <div className="flex items-center justify-between gap-2 border-b border-border px-3 py-2.5">
          <span className="truncate text-sm font-semibold text-fg">{checkbox ? 'Escolha o que vai para o backup' : 'loja-aurora'}</span>
          <span className="shrink-0 text-xs text-fg-subtle">{checkbox ? `${checked.length} marcados` : `${countNodes(nodes)} itens`}</span>
        </div>
        <TreeView
          key={selectionMode}
          aria-label={checkbox ? 'Arquivos para o backup' : 'Arquivos do projeto loja-aurora'}
          nodes={nodes}
          selectionMode={selectionMode}
          selected={selected}
          onSelectedChange={setSelected}
          checked={checked}
          onCheckedChange={setChecked}
          defaultExpanded={['src', 'componentes']}
          guides={guides}
          density={density}
          onOpen={(node) => setOpened(node.label)}
          className="max-h-[340px] overflow-y-auto p-1.5"
        />
      </div>
      <p className="truncate text-xs text-fg-subtle" aria-live="polite">
        {checkbox
          ? `${checked.length} ${checked.length === 1 ? 'arquivo marcado' : 'arquivos marcados'}. Espaço marca e desmarca.`
          : opened
            ? `Abrindo ${opened}`
            : `Selecionado: ${pathOf(nodes, selected) ?? 'nada'}. Enter ou dois cliques abrem.`}
      </p>
    </div>
  )
}

export const treeViewDefinition = defineComponent<TreeDemoProps>({
  id: 'tree-view',
  name: 'Árvore',
  term: 'Tree view',
  description:
    'Mostra pastas e arquivos em níveis, que abrem e fecham. Dá para escolher um item ou marcar vários com caixas de seleção, e a pasta mostra quando só parte do que ela tem está marcada.',
  category: 'data-display',
  tags: ['árvore', 'pastas', 'arquivos', 'hierarquia', 'caixa de seleção', 'teclado', 'tree view'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'TreeView.tsx', path: 'components/tree-view/TreeView.tsx' }],
  reference: { label: 'WAI-ARIA APG: árvore (tree view)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/treeview/' },
  defaultProps: { selectionMode: 'single', guides: true, meta: true, density: 'comfortable' },
  controls: {
    selectionMode: {
      type: 'segmented',
      label: 'Seleção',
      options: [
        { value: 'single', label: 'Um item' },
        { value: 'checkbox', label: 'Caixas de seleção' },
      ],
    },
    guides: { type: 'boolean', label: 'Linhas guia', description: 'Mostram a que pasta cada item pertence' },
    meta: { type: 'boolean', label: 'Tamanho dos arquivos' },
    density: { type: 'segmented', label: 'Espaçamento', options: [{ value: 'compact', label: 'Compacto' }, { value: 'comfortable', label: 'Confortável' }] },
  },
  variants: [
    { name: 'Arquivos do projeto', props: {} },
    { name: 'Com caixas de seleção', props: { selectionMode: 'checkbox' } },
    { name: 'Compacta', props: { density: 'compact', meta: false } },
    { name: 'Sem linhas guia', props: { guides: false } },
  ],
  Preview: (props) => <TreeDemo {...props} />,
  usage: (p) =>
    `import { TreeView, type TreeNode } from './TreeView'\n\n` +
    `const nodes: TreeNode[] = [\n  { id: 'src', label: 'src', children: [\n    { id: 'carrinho', label: 'Carrinho.tsx', meta: '4 KB' },\n  ] },\n  { id: 'leiame', label: 'README.md' },\n]\n\n` +
    jsx(
      'TreeView',
      p.selectionMode === 'checkbox'
        ? { 'aria-label': 'Arquivos para o backup', nodes: raw('nodes'), selectionMode: 'checkbox', checked: raw('checked'), onCheckedChange: raw('setChecked'), guides: p.guides, density: p.density }
        : { 'aria-label': 'Arquivos do projeto', nodes: raw('nodes'), selected: raw('selected'), onSelectedChange: raw('setSelected'), onOpen: raw('(file) => abrir(file.id)'), guides: p.guides, density: p.density },
      { defaults: { guides: false, density: 'comfortable' }, multiline: true },
    ),
  a11y: [
    'Segue o padrão de árvore: role="tree", itens com role="treeitem", aria-level, aria-expanded nas pastas e grupos (role="group") para o que está dentro delas.',
    '↑ ↓ andam pelos itens visíveis, → abre a pasta ou entra nela, ← fecha ou volta para a pasta de cima, Home e End vão ao primeiro e ao último item, e * abre todas as pastas do mesmo nível.',
    'Digitar letras leva ao próximo item que começa com elas, sem diferenciar acentos (“a” encontra “Área”).',
    'Só um item entra na ordem do Tab; Enter abre a pasta ou o arquivo e Espaço seleciona ou marca.',
    'Com caixas de seleção, cada item tem aria-checked, e a pasta fica como “mixed” quando só parte dela está marcada.',
  ],
})
