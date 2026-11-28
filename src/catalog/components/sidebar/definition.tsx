import { HugeiconsIcon } from '@hugeicons/react'
import {
  Calendar03Icon,
  ChartColumnIcon,
  FolderKanbanIcon,
  Home01Icon,
  InboxIcon,
  LifebuoyIcon,
  Settings01Icon,
  UnfoldMoreIcon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Sidebar, SidebarLayout, SidebarTrigger, type SidebarGroup } from './Sidebar'
import { useThumbnail } from './use-thumbnail'

interface SidebarDemoProps {
  collapsed: boolean
  badges: boolean
  nested: boolean
  groupLabels: boolean
  narrow: boolean
  menuOpen: boolean
}

const buildGroups = ({ badges, nested, groupLabels }: Pick<SidebarDemoProps, 'badges' | 'nested' | 'groupLabels'>): SidebarGroup[] => [
  {
    id: 'geral',
    label: groupLabels ? 'Geral' : undefined,
    items: [
      { id: 'inicio', label: 'Início', icon: <HugeiconsIcon icon={Home01Icon} aria-hidden /> },
      { id: 'caixa', label: 'Caixa de entrada', icon: <HugeiconsIcon icon={InboxIcon} aria-hidden />, badge: badges ? 4 : undefined, badgeLabel: '4 mensagens não lidas' },
      {
        id: 'projetos',
        label: 'Projetos',
        icon: <HugeiconsIcon icon={FolderKanbanIcon} aria-hidden />,
        items: nested
          ? [
              { id: 'site', label: 'Site institucional' },
              { id: 'app', label: 'App de pedidos', badge: badges ? 'Novo' : undefined, badgeLabel: 'projeto novo' },
              { id: 'tokens', label: 'Tokens de design' },
            ]
          : undefined,
      },
      { id: 'agenda', label: 'Agenda', icon: <HugeiconsIcon icon={Calendar03Icon} aria-hidden /> },
    ],
  },
  {
    id: 'equipe',
    label: groupLabels ? 'Equipe' : undefined,
    items: [
      { id: 'clientes', label: 'Clientes', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden />, badge: badges ? 128 : undefined, badgeLabel: '128 clientes' },
      { id: 'relatorios', label: 'Relatórios', icon: <HugeiconsIcon icon={ChartColumnIcon} aria-hidden /> },
    ],
  },
  {
    id: 'conta',
    label: groupLabels ? 'Conta' : undefined,
    items: [
      {
        id: 'configuracoes',
        label: 'Configurações',
        icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden />,
        items: nested
          ? [
              { id: 'perfil', label: 'Perfil' },
              { id: 'cobranca', label: 'Cobrança' },
              { id: 'notificacoes', label: 'Notificações' },
            ]
          : undefined,
      },
      { id: 'ajuda', label: 'Ajuda', icon: <HugeiconsIcon icon={LifebuoyIcon} aria-hidden /> },
    ],
  },
]

const workspace = (collapsed: boolean) => (
  <button
    type="button"
    className="flex h-9 w-full min-w-0 items-center gap-2.5 rounded-md px-1.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-fg">
      A
    </span>
    {collapsed && <span className="sr-only">Aurora Design</span>}
    {!collapsed && (
      <>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate text-sm font-semibold text-fg">Aurora Design</span>
          <span className="truncate text-2xs text-fg-subtle">Plano Pro · 8 pessoas</span>
        </span>
        <HugeiconsIcon icon={UnfoldMoreIcon} aria-hidden className="size-3.5 shrink-0 text-fg-subtle" />
      </>
    )}
    <span className="sr-only">, trocar de espaço de trabalho</span>
  </button>
)

const person = (collapsed: boolean) => (
  <div className="flex h-10 min-w-0 items-center gap-2.5 px-1.5">
    <img src="/fotos/pessoas/ana.webp" alt="" width={28} height={28} loading="lazy" decoding="async" className="size-7 shrink-0 rounded-full bg-muted object-cover" />
    {collapsed ? (
      <span className="sr-only">Ana Souza</span>
    ) : (
      <span className="flex min-w-0 flex-col leading-tight">
        <span className="truncate text-sm font-medium text-fg">Ana Souza</span>
        <span className="truncate text-2xs text-fg-subtle">ana@aurora.com.br</span>
      </span>
    )}
  </div>
)

function SidebarDemo({ collapsed, badges, nested, groupLabels, narrow, menuOpen }: SidebarDemoProps) {
  // Library cards are narrower than the breakpoint: draw the wide form there.
  const [frameRef, thumbnail] = useThumbnail<HTMLDivElement>()
  const [active, setActive] = useSyncedState(nested ? 'site' : 'caixa')
  const [isCollapsed, setCollapsed] = useSyncedState(collapsed)
  const [open, setOpen] = useSyncedState(menuOpen)
  const groups = buildGroups({ badges, nested, groupLabels })
  const all = groups.flatMap((g) => g.items.flatMap((i) => [i, ...(i.items ?? [])]))
  const current = all.find((i) => i.id === active) ?? all[0]
  const parent = groups.flatMap((g) => g.items).find((i) => i.items?.some((s) => s.id === active))

  return (
    <div ref={frameRef} className={thumbnail ? 'w-[820px] max-w-none' : narrow ? 'mx-auto w-full max-w-[360px]' : 'w-full'}>
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-xs">
        <SidebarLayout className="h-[500px]">
          <Sidebar
            aria-label="Menu principal"
            groups={groups}
            value={active}
            onValueChange={setActive}
            collapsed={isCollapsed}
            onCollapsedChange={setCollapsed}
            open={open}
            onOpenChange={setOpen}
            header={workspace}
            footer={person}
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border px-3">
              <SidebarTrigger open={open} onOpenChange={setOpen} />
              <nav aria-label="Trilha de navegação" className="flex min-w-0 items-center gap-1.5 text-sm">
                <span className="hidden truncate text-fg-subtle @md/app:inline">Aurora Design</span>
                <span aria-hidden className="hidden text-fg-subtle @md/app:inline">
                  /
                </span>
                {parent && (
                  <>
                    <span className="truncate text-fg-subtle">{parent.label}</span>
                    <span aria-hidden className="text-fg-subtle">
                      /
                    </span>
                  </>
                )}
                <span aria-current="page" className="truncate font-medium text-fg">
                  {current.label}
                </span>
              </nav>
            </header>
            <main className="@container/main min-h-0 flex-1 overflow-y-auto p-4 @xl/app:p-6">
              <h2 className="text-lg font-semibold tracking-tight text-fg">{current.label}</h2>
              <p className="mt-1 text-sm text-fg-muted">Só esta área muda quando você escolhe outro item do menu.</p>
              <div className="mt-5 grid grid-cols-1 gap-3 @md/main:grid-cols-3">
                {[
                  { label: 'Tarefas abertas', value: '12' },
                  { label: 'Entregues no mês', value: '48' },
                  { label: 'Prazo esta semana', value: '3' },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg border border-border bg-surface p-3">
                    <p className="text-xs text-fg-subtle">{s.label}</p>
                    <p className="mt-1 text-xl font-semibold text-fg tabular-nums">{s.value}</p>
                  </div>
                ))}
              </div>
              <ul className="mt-4 divide-y divide-border rounded-lg border border-border bg-surface">
                {[
                  ['Rafael Lima', 'enviou a nova versão do layout', 'há 12 min'],
                  ['Beatriz Santos', 'aprovou o orçamento de novembro', 'há 1 h'],
                  ['Carlos Pereira', 'comentou em Página de preços', 'ontem'],
                ].map(([who, what, when]) => (
                  <li key={who} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                    <span className="min-w-0 flex-1 truncate text-fg-muted">
                      <span className="font-medium text-fg">{who}</span> {what}
                    </span>
                    <span className="shrink-0 text-xs text-fg-subtle">{when}</span>
                  </li>
                ))}
              </ul>
            </main>
          </div>
        </SidebarLayout>
      </div>
    </div>
  )
}

export const sidebarDefinition = defineComponent<SidebarDemoProps>({
  id: 'sidebar',
  name: 'Menu lateral',
  term: 'Sidebar',
  description:
    'Menu de um aplicativo, com grupos, ícones, contadores e subitens que abrem e fecham. Pode ficar só com os ícones, mostrando os nomes como dicas, e em telas estreitas vira uma gaveta com botão de fechar.',
  category: 'navigation',
  tags: ['menu', 'navegação', 'barra lateral', 'gaveta', 'recolher', 'aplicativo', 'sidebar', 'app shell'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Sidebar.tsx', path: 'components/sidebar/Sidebar.tsx' }],
  reference: { label: 'WAI-ARIA APG: navegação com divulgação (disclosure)', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/' },
  defaultProps: { collapsed: false, badges: true, nested: true, groupLabels: true, narrow: false, menuOpen: false },
  controls: {
    collapsed: { type: 'boolean', label: 'Só ícones', description: 'Os nomes aparecem como dicas ao passar o mouse ou chegar com o Tab' },
    badges: { type: 'boolean', label: 'Contadores' },
    nested: { type: 'boolean', label: 'Subitens', description: 'Projetos e Configurações abrem uma lista de subitens' },
    groupLabels: { type: 'boolean', label: 'Títulos dos grupos' },
    narrow: { type: 'boolean', label: 'Tela estreita', description: 'Mostra a prévia com 360 px: o menu vira uma gaveta, aberta pelo botão de menu' },
    menuOpen: { type: 'boolean', label: 'Gaveta aberta', description: 'Só aparece em telas estreitas' },
  },
  variants: [
    { name: 'Completo', props: {} },
    { name: 'Só ícones', props: { collapsed: true } },
    { name: 'Simples', props: { badges: false, nested: false, groupLabels: false } },
    { name: 'Gaveta no celular', props: { narrow: true, menuOpen: true } },
  ],
  layout: 'fill',
  Preview: (props) => <SidebarDemo {...props} />,
  usage: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { FolderKanbanIcon, Home01Icon, InboxIcon } from '@hugeicons/core-free-icons'\nimport { Sidebar, SidebarLayout, SidebarTrigger, type SidebarGroup } from './Sidebar'\n\n` +
    `const groups: SidebarGroup[] = [\n  {\n    id: 'geral',\n    label: 'Geral',\n    items: [\n      { id: 'inicio', label: 'Início', icon: <HugeiconsIcon icon={Home01Icon} aria-hidden /> },\n      { id: 'caixa', label: 'Caixa de entrada', icon: <HugeiconsIcon icon={InboxIcon} aria-hidden />, badge: 4, badgeLabel: '4 mensagens não lidas' },\n      { id: 'projetos', label: 'Projetos', icon: <HugeiconsIcon icon={FolderKanbanIcon} aria-hidden />, items: [\n        { id: 'site', label: 'Site institucional' },\n      ] },\n    ],\n  },\n]\n\n` +
    `const [page, setPage] = useState('caixa')\nconst [collapsed, setCollapsed] = useState(${p.collapsed})\nconst [open, setOpen] = useState(false)\n\n` +
    `<SidebarLayout className="h-dvh">\n` +
    jsx(
      'Sidebar',
      {
        groups: raw('groups'),
        value: raw('page'),
        onValueChange: raw('setPage'),
        collapsed: raw('collapsed'),
        onCollapsedChange: raw('setCollapsed'),
        open: raw('open'),
        onOpenChange: raw('setOpen'),
        header: raw('(collapsed) => <Logo compact={collapsed} />'),
      },
      { multiline: true, indent: '  ' },
    ).replace(/^/, '  ') +
    `\n  <div className="flex min-w-0 flex-1 flex-col">\n    <header>\n      <SidebarTrigger open={open} onOpenChange={setOpen} />\n    </header>\n    <main>…</main>\n  </div>\n</SidebarLayout>`,
  a11y: [
    'O menu é um <nav> com nome, e o item da página atual tem aria-current="page".',
    'Itens com subitens são botões com aria-expanded; Enter ou Espaço abrem e fecham a lista.',
    'Só ícones: o nome continua disponível para leitores de tela, e a dica aparece ao passar o mouse ou ao chegar com o Tab. Esc fecha a dica.',
    'Em telas estreitas o menu vira uma gaveta modal: o foco vai para Fechar e fica preso dentro dela, Esc fecha e o foco volta para o botão que abriu.',
    'Os contadores têm um texto próprio para leitores de tela, como “4 mensagens não lidas”.',
  ],
})
