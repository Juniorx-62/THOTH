import type { ComponentDefinition } from '../types'
import { sidebarDefinition } from './sidebar/definition'
import { navigationMenuDefinition } from './navigation-menu/definition'
import { tableOfContentsDefinition } from './table-of-contents/definition'
import { resizableDefinition } from './resizable/definition'
import { scrollAreaDefinition } from './scroll-area/definition'
import { treeViewDefinition } from './tree-view/definition'
import { dataListDefinition } from './data-list/definition'
import { actionBarDefinition } from './action-bar/definition'

/**
 * New components (batch "structure"). Each one lives in its own folder,
 * src/catalog/components/<id>/, like the rest of the library.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const extraStructure: ComponentDefinition<any>[] = [
  sidebarDefinition,
  navigationMenuDefinition,
  tableOfContentsDefinition,
  resizableDefinition,
  scrollAreaDefinition,
  treeViewDefinition,
  dataListDefinition,
  actionBarDefinition,
]

/** Runnable App.tsx per component id for "Abrir no editor de código" (optional). */
export const extraStructureSandbox: Record<string, string> = {
  sidebar: `import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { FolderKanbanIcon, Home01Icon, InboxIcon, Settings01Icon } from '@hugeicons/core-free-icons'
import { Sidebar, SidebarLayout, SidebarTrigger, type SidebarGroup } from './Sidebar'

const groups: SidebarGroup[] = [
  {
    id: 'geral',
    label: 'Geral',
    items: [
      { id: 'inicio', label: 'Início', icon: <HugeiconsIcon icon={Home01Icon} aria-hidden /> },
      { id: 'caixa', label: 'Caixa de entrada', icon: <HugeiconsIcon icon={InboxIcon} aria-hidden />, badge: 4, badgeLabel: '4 mensagens não lidas' },
      { id: 'projetos', label: 'Projetos', icon: <HugeiconsIcon icon={FolderKanbanIcon} aria-hidden />, items: [
        { id: 'site', label: 'Site institucional' },
        { id: 'app', label: 'App de pedidos' },
      ] },
    ],
  },
  { id: 'conta', label: 'Conta', items: [{ id: 'config', label: 'Configurações', icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden /> }] },
]

export default function App() {
  const [page, setPage] = useState('caixa')
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState(false)
  return (
    <SidebarLayout className="h-screen">
      <Sidebar
        groups={groups}
        value={page}
        onValueChange={setPage}
        collapsed={collapsed}
        onCollapsedChange={setCollapsed}
        open={open}
        onOpenChange={setOpen}
        header={(compact) => <span className="px-1.5 text-sm font-semibold">{compact ? 'A' : 'Aurora Design'}</span>}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 items-center gap-2 border-b px-3">
          <SidebarTrigger open={open} onOpenChange={setOpen} />
          <span className="text-sm font-medium">Página: {page}</span>
        </header>
        <main className="p-6 text-sm opacity-70">Diminua a janela: o menu vira uma gaveta.</main>
      </div>
    </SidebarLayout>
  )
}
`,
  'navigation-menu': `import { NavigationMenu, type NavItem } from './NavigationMenu'

const items: NavItem[] = [
  {
    id: 'produto',
    label: 'Produto',
    columns: [
      { title: 'Receber', links: [
        { label: 'Pix', href: '#pix', description: 'Cobranças com QR Code.' },
        { label: 'Boleto', href: '#boleto', description: 'Emita e acompanhe boletos.' },
      ] },
      { title: 'Gerenciar', links: [
        { label: 'Assinaturas', href: '#assinaturas', description: 'Cobranças todo mês.' },
        { label: 'Relatórios', href: '#relatorios', description: 'Vendas e repasses.' },
      ] },
    ],
    featured: { eyebrow: 'Novidade', title: 'Pix automático', description: 'Mensalidades sem esforço.', href: '#pix-automatico', cta: 'Conhecer' },
  },
  { id: 'precos', label: 'Preços', href: '#precos' },
]

export default function App() {
  return (
    <div className="min-h-screen">
      <NavigationMenu
        items={items}
        brand={<strong className="text-sm">Ipê Pagamentos</strong>}
        actions={<a href="#entrar" className="text-sm">Entrar</a>}
        onNavigate={(href, e) => {
          e.preventDefault()
          console.log('abrir', href)
        }}
        className="border-b"
      />
      <main className="p-8 text-sm opacity-70">Passe o mouse em Produto ou use o Tab e as setas.</main>
    </div>
  )
}
`,
  'table-of-contents': `import { useRef } from 'react'
import { TableOfContents } from './TableOfContents'

const sections = ['Visão geral', 'Antes de começar', 'Criar uma cobrança', 'Acompanhar os pagamentos', 'Devoluções']
const items = sections.map((label, i) => ({ id: 'secao-' + i, label }))

export default function App() {
  const article = useRef<HTMLDivElement>(null)
  return (
    <main className="grid h-screen grid-cols-[1fr_14rem] gap-6 p-6">
      <div ref={article} className="overflow-y-auto rounded-xl border p-6">
        {items.map((item) => (
          <section key={item.id} className="mb-10">
            <h2 id={item.id} className="text-lg font-semibold">{item.label}</h2>
            <p className="mt-2 h-64 text-sm opacity-70">Texto de exemplo da seção {item.label}.</p>
          </section>
        ))}
      </div>
      <TableOfContents items={items} container={article} />
    </main>
  )
}
`,
  resizable: `import { Resizable, type ResizablePanel } from './Resizable'

const panels: ResizablePanel[] = [
  { id: 'arquivos', label: 'Arquivos', defaultSize: 25, minSize: 15, maxSize: 40, collapsible: true },
  { id: 'editor', label: 'Editor', defaultSize: 50, minSize: 30 },
  { id: 'previa', label: 'Prévia', defaultSize: 25, minSize: 15, collapsible: true },
]

export default function App() {
  return (
    <main className="h-screen p-6">
      <div className="h-full overflow-hidden rounded-xl border">
        <Resizable panels={panels} onSizesChange={(sizes) => console.log('tamanhos', sizes)}>
          <div className="p-4 text-sm">Arquivos</div>
          <div className="p-4 text-sm">Editor</div>
          <div className="p-4 text-sm">Prévia</div>
        </Resizable>
      </div>
    </main>
  )
}
`,
  'scroll-area': `import { ScrollArea } from './ScrollArea'

const items = Array.from({ length: 30 }, (_, i) => 'Notificação ' + (i + 1))

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <ScrollArea aria-label="Notificações" className="h-72 w-80 max-w-full rounded-xl border" jumpToEnd jumpLabel="Ir para as últimas notificações">
        <ul className="divide-y">
          {items.map((item) => (
            <li key={item} className="px-4 py-3 text-sm">{item}</li>
          ))}
        </ul>
      </ScrollArea>
    </main>
  )
}
`,
  'tree-view': `import { useState } from 'react'
import { TreeView, type TreeNode } from './TreeView'

const nodes: TreeNode[] = [
  { id: 'src', label: 'src', children: [
    { id: 'carrinho', label: 'Carrinho.tsx', meta: '4 KB' },
    { id: 'tema', label: 'tema.css', meta: '1 KB' },
  ] },
  { id: 'public', label: 'public', children: [{ id: 'logo', label: 'logo.svg', meta: '8 KB' }] },
  { id: 'leiame', label: 'README.md', meta: '3 KB' },
]

export default function App() {
  const [checked, setChecked] = useState<string[]>(['carrinho'])
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="w-80 rounded-xl border p-1.5">
        <TreeView
          aria-label="Arquivos"
          nodes={nodes}
          selectionMode="checkbox"
          checked={checked}
          onCheckedChange={setChecked}
          defaultExpanded={['src']}
          guides
        />
      </div>
    </main>
  )
}
`,
  'data-list': `import { DataList, type DataListItem } from './DataList'

const items: DataListItem[] = [
  { label: 'Nome', value: 'Ana Souza' },
  { label: 'E-mail', value: 'ana.souza@email.com.br', copy: true },
  { label: 'CPF', value: '123.456.789-09', copy: true, mono: true },
  { label: 'Situação', value: 'Ativa', status: 'success' },
  { label: 'Empresa', value: null },
]

export default function App() {
  return (
    <main className="grid min-h-screen place-items-center p-8">
      <div className="w-full max-w-xl rounded-xl border px-5">
        <DataList items={items} />
      </div>
    </main>
  )
}
`,
  'action-bar': `import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArchiveIcon, Delete02Icon } from '@hugeicons/core-free-icons'
import { ActionBar } from './ActionBar'

const rows = ['Pedido 10482', 'Pedido 10481', 'Pedido 10480', 'Pedido 10479']

export default function App() {
  const [selected, setSelected] = useState<string[]>([])
  const toggle = (id: string) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))
  return (
    <main className="mx-auto max-w-md p-8">
      <ul className="divide-y rounded-xl border">
        {rows.map((r) => (
          <li key={r}>
            <label className="flex items-center gap-3 px-4 py-3 text-sm">
              <input type="checkbox" checked={selected.includes(r)} onChange={() => toggle(r)} />
              {r}
            </label>
          </li>
        ))}
      </ul>
      <ActionBar
        count={selected.length}
        total={rows.length}
        onSelectAll={() => setSelected(rows)}
        onClear={() => setSelected([])}
        actions={[
          { id: 'arquivar', label: 'Arquivar', icon: <HugeiconsIcon icon={ArchiveIcon} aria-hidden />, onSelect: () => console.log('arquivar', selected) },
          { id: 'excluir', label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => setSelected([]) },
        ]}
      />
    </main>
  )
}
`,
}
