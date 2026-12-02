import { HugeiconsIcon } from '@hugeicons/react'
import { Copy01Icon, Delete02Icon, Mail01Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, options, useSyncedState } from '../../define'
import { ToastProvider, useToast } from '../toast/Toast'
import { jsx, raw } from '~/lib/code/jsx'
import { DataTable, type Column } from './DataTable'

interface Member {
  id: string
  name: string
  email: string
  role: string
  status: 'Ativo' | 'Convidado' | 'Suspenso'
  lastSeen: number
  /** Photo URL; people who never signed in have none and show their initials. */
  photo?: string
}

const members: Member[] = [
  { id: '1', name: 'Ana Souza', email: 'ana@estudio.com.br', role: 'Proprietário', status: 'Ativo', lastSeen: 2, photo: '/fotos/pessoas/ana.webp' },
  { id: '2', name: 'Bruno Lima', email: 'bruno@estudio.com.br', role: 'Administrador', status: 'Ativo', lastSeen: 15, photo: '/fotos/pessoas/bruno.webp' },
  { id: '3', name: 'Carla Mendes', email: 'carla@estudio.com.br', role: 'Editor', status: 'Convidado', lastSeen: 0 },
  { id: '4', name: 'Diego Ferreira', email: 'diego@estudio.com.br', role: 'Leitor', status: 'Ativo', lastSeen: 240, photo: '/fotos/pessoas/diego.webp' },
  { id: '5', name: 'Elisa Rocha', email: 'elisa@estudio.com.br', role: 'Editor', status: 'Suspenso', lastSeen: 4320, photo: '/fotos/pessoas/elisa.webp' },
  { id: '6', name: 'Fábio Nunes', email: 'fabio@estudio.com.br', role: 'Administrador', status: 'Ativo', lastSeen: 47, photo: '/fotos/pessoas/fabio.webp' },
]

const statusTone: Record<Member['status'], string> = {
  Ativo: 'bg-success/14 text-success',
  Convidado: 'bg-info/14 text-info',
  Suspenso: 'bg-error/14 text-error',
}

const ago = (m: number) => (m === 0 ? 'Nunca' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} d`)

const columns: Column<Member>[] = [
  {
    key: 'name',
    header: 'Membro',
    sortable: true,
    primary: true,
    render: (r) => (
      <div className="flex items-center gap-2.5">
        {r.photo ? (
          <img src={r.photo} alt="" width={28} height={28} loading="lazy" decoding="async" className="size-7 shrink-0 rounded-full bg-muted object-cover" />
        ) : (
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-fg-muted">
            {r.name.split(' ').map((n) => n[0]).join('')}
          </span>
        )}
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{r.name}</span>
          <span title={r.email} className="truncate text-xs text-fg-subtle">{r.email}</span>
        </div>
      </div>
    ),
  },
  { key: 'role', header: 'Função', sortable: true },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (r) => <span className={`inline-flex h-5 items-center rounded-md px-1.5 text-xs font-medium ${statusTone[r.status]}`}>{r.status}</span>,
  },
  { key: 'lastSeen', header: 'Último acesso', sortable: true, align: 'right', render: (r) => <span className="text-fg-muted">{ago(r.lastSeen)}</span> },
]

interface TableDemoProps {
  selectable: boolean
  density: 'compact' | 'comfortable'
  striped: boolean
  empty: boolean
  actions: boolean
  layout: 'scroll' | 'cards'
  narrow: boolean
}

function TableDemo({ selectable, density, striped, empty, actions, layout, narrow }: TableDemoProps) {
  const { toast } = useToast()
  const [selected, setSelected] = useSyncedState<string[]>(['2'])
  const [rows, setRows] = useSyncedState<Member[]>(members)

  // Remove now, offer Undo — no confirmation dialog for a reversible action.
  const remove = (row: Member) => {
    const index = rows.findIndex((r) => r.id === row.id)
    setRows((all) => all.filter((r) => r.id !== row.id))
    setSelected((ids) => ids.filter((id) => id !== row.id))
    toast({
      title: `${row.name} não faz mais parte da equipe`,
      description: 'O acesso foi retirado na hora.',
      action: {
        label: 'Desfazer',
        onClick: () =>
          setRows((all) => {
            if (all.some((r) => r.id === row.id)) return all
            const next = [...all]
            next.splice(Math.min(index, next.length), 0, row)
            return next
          }),
      },
    })
  }

  return (
    <div className={narrow ? 'flex w-[min(380px,100%)] flex-col gap-2' : 'flex w-full flex-col gap-2'}>
      {selectable && (
        <p className="text-xs text-fg-subtle" aria-live="polite">
          {selected.length} {selected.length === 1 ? 'selecionado' : 'selecionados'}
        </p>
      )}
      <DataTable
        caption="Membros da equipe"
        columns={columns}
        rows={empty ? [] : rows}
        selectable={selectable}
        selected={selected}
        onSelectedChange={setSelected}
        density={density}
        striped={striped}
        layout={layout}
        emptyMessage="Nenhum membro encontrado com esses filtros."
        rowActions={
          actions
            ? (row) => [
                { label: 'Editar', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, inline: true, onSelect: () => toast({ title: `Editando ${row.name}` }) },
                { label: 'Reenviar convite', icon: <HugeiconsIcon icon={Mail01Icon} aria-hidden />, disabled: row.status !== 'Convidado', onSelect: () => toast({ title: 'Convite enviado', variant: 'success' }) },
                { label: 'Copiar e-mail', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden />, onSelect: () => toast({ title: 'E-mail copiado' }) },
                { label: 'Remover', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => remove(row) },
              ]
            : undefined
        }
      />
    </div>
  )
}

export const dataTableDefinition = defineComponent<TableDemoProps>({
  id: 'data-table',
  name: 'Tabela de dados',
  term: 'Data table',
  description:
    'Tabela para listas de registros, como os membros de uma equipe, com ordenação por coluna, seleção de linhas e ações em cada linha. Remover oferece Desfazer em vez de pedir confirmação, e em espaços estreitos cada linha vira um cartão.',
  category: 'tables',
  tags: ['tabela', 'grade', 'ordenar', 'seleção', 'admin', 'lista', 'ações da linha', 'responsiva', 'desfazer'],
  addedAt: '2026-11-14T10:40:00Z',
  files: [
    { name: 'DataTable.tsx', path: 'components/data-table/DataTable.tsx' },
    { name: 'DropdownMenu.tsx', path: 'components/dropdown-menu/DropdownMenu.tsx' },
    { name: 'floating.ts', path: 'components/_shared/floating.ts' },
  ],
  reference: { label: 'WAI-ARIA APG: tabela ordenável', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/' },
  defaultProps: { selectable: true, density: 'comfortable', striped: false, empty: false, actions: true, layout: 'cards', narrow: false },
  controls: {
    selectable: { type: 'boolean', label: 'Selecionar linhas' },
    actions: { type: 'boolean', label: 'Ações da linha', description: 'Editar fica à mostra, o resto vai para “…”; Remover oferece Desfazer' },
    layout: { type: 'segmented', label: 'Em espaço estreito', options: options('scroll', 'cards'), description: 'O que acontece quando o espaço tem menos de 36rem (576 px)' },
    narrow: { type: 'boolean', label: 'Espaço estreito', description: 'Mostra a prévia com 380 px' },
    density: { type: 'segmented', label: 'Espaçamento', options: options('compact', 'comfortable') },
    striped: { type: 'boolean', label: 'Linhas zebradas' },
    empty: { type: 'boolean', label: 'Estado vazio' },
  },
  variants: [
    { name: 'Tabela de gestão', props: {} },
    { name: 'Cartões no espaço estreito', props: { narrow: true, layout: 'cards' } },
    { name: 'Rolagem no espaço estreito', props: { narrow: true, layout: 'scroll' } },
    { name: 'Compacta, só leitura', props: { selectable: false, actions: false, density: 'compact', striped: true } },
    { name: 'Vazia', props: { empty: true } },
  ],
  layout: 'fill',
  Preview: (props) => (
    <ToastProvider>
      <TableDemo {...props} />
    </ToastProvider>
  ),
  usage: (p) =>
    (p.actions ? `import { HugeiconsIcon } from '@hugeicons/react'\nimport { Delete02Icon, PencilEdit01Icon } from '@hugeicons/core-free-icons'\n` : '') +
    `import { DataTable, type Column } from './DataTable'\n\nconst columns: Column<Member>[] = [\n  { key: 'name', header: 'Membro', sortable: true, primary: true },\n  { key: 'role', header: 'Função', sortable: true },\n]\n\n` +
    jsx(
      'DataTable',
      {
        caption: 'Membros da equipe',
        columns: raw('columns'),
        rows: raw('members'),
        selectable: p.selectable,
        selected: p.selectable ? raw('selected') : undefined,
        onSelectedChange: p.selectable ? raw('setSelected') : undefined,
        rowActions: p.actions
          ? raw(
              "(row) => [\n    { label: 'Editar', icon: <HugeiconsIcon icon={PencilEdit01Icon} aria-hidden />, inline: true, onSelect: () => edit(row) },\n    { label: 'Remover', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => remove(row) },\n  ]",
            )
          : undefined,
        layout: p.layout,
        density: p.density,
        striped: p.striped,
      },
      { defaults: { density: 'comfortable', layout: 'scroll' }, multiline: true },
    ),
  a11y: [
    'Os cabeçalhos ordenáveis são botões dentro de <th> com aria-sort; a legenda (caption) dá nome à tabela.',
    'A caixa de selecionar tudo mostra o estado parcial quando só algumas linhas estão marcadas.',
    'Os botões de ação levam o nome da ação e da linha (“Editar: Ana Souza”); o menu “…” funciona todo pelo teclado.',
    'No modo cartões, papéis ARIA explícitos mantêm a estrutura de tabela; cada valor aparece com o nome da sua coluna.',
    'Remover mostra um aviso rápido com Desfazer em vez de uma confirmação que trava a tela: ações reversíveis não devem interromper.',
  ],
})
