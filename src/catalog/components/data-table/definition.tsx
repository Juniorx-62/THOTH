import { Copy, Mail, Pencil, Trash2 } from 'lucide-react'
import { defineComponent, options, useSyncedState } from '../../define'
import { useToast } from '../toast/Toast'
import { jsx, raw } from '~/lib/code/jsx'
import { DataTable, type Column } from './DataTable'
import source from './DataTable.tsx?raw'
import dropdownSource from '../dropdown-menu/DropdownMenu.tsx?raw'
import floating from '../_shared/floating.ts?raw'

interface Member {
  id: string
  name: string
  email: string
  role: string
  status: 'Active' | 'Invited' | 'Suspended'
  lastSeen: number
}

const members: Member[] = [
  { id: '1', name: 'Ada Okafor', email: 'ada@studio.dev', role: 'Owner', status: 'Active', lastSeen: 2 },
  { id: '2', name: 'Bruno Lima', email: 'bruno@studio.dev', role: 'Admin', status: 'Active', lastSeen: 15 },
  { id: '3', name: 'Chen Wei', email: 'chen@studio.dev', role: 'Editor', status: 'Invited', lastSeen: 0 },
  { id: '4', name: 'Dana Novak', email: 'dana@studio.dev', role: 'Viewer', status: 'Active', lastSeen: 240 },
  { id: '5', name: 'Elif Kaya', email: 'elif@studio.dev', role: 'Editor', status: 'Suspended', lastSeen: 4320 },
  { id: '6', name: 'Farah Haddad', email: 'farah@studio.dev', role: 'Admin', status: 'Active', lastSeen: 47 },
]

const statusTone: Record<Member['status'], string> = {
  Active: 'bg-success/14 text-success',
  Invited: 'bg-info/14 text-info',
  Suspended: 'bg-error/14 text-error',
}

const ago = (m: number) => (m === 0 ? '—' : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`)

const columns: Column<Member>[] = [
  {
    key: 'name',
    header: 'Member',
    sortable: true,
    primary: true,
    render: (r) => (
      <div className="flex items-center gap-2.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-fg-muted">
          {r.name.split(' ').map((n) => n[0]).join('')}
        </span>
        <div className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{r.name}</span>
          <span className="truncate text-xs text-fg-subtle">{r.email}</span>
        </div>
      </div>
    ),
  },
  { key: 'role', header: 'Role', sortable: true },
  {
    key: 'status',
    header: 'Status',
    sortable: true,
    render: (r) => <span className={`inline-flex h-5 items-center rounded-md px-1.5 text-xs font-medium ${statusTone[r.status]}`}>{r.status}</span>,
  },
  { key: 'lastSeen', header: 'Last seen', sortable: true, align: 'right', render: (r) => <span className="text-fg-muted">{ago(r.lastSeen)}</span> },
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
      title: `${row.name} removed`,
      description: 'They lose access right away.',
      action: {
        label: 'Undo',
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
          {selected.length} selected
        </p>
      )}
      <DataTable
        caption="Workspace members"
        columns={columns}
        rows={empty ? [] : rows}
        selectable={selectable}
        selected={selected}
        onSelectedChange={setSelected}
        density={density}
        striped={striped}
        layout={layout}
        emptyMessage="No members match your filters."
        rowActions={
          actions
            ? (row) => [
                { label: 'Edit', icon: <Pencil />, inline: true, onSelect: () => toast({ title: `Editing ${row.name}` }) },
                { label: 'Resend invite', icon: <Mail />, disabled: row.status !== 'Invited', onSelect: () => toast({ title: 'Invite sent', variant: 'success' }) },
                { label: 'Copy email', icon: <Copy />, onSelect: () => toast({ title: 'Email copied' }) },
                { label: 'Remove', icon: <Trash2 />, destructive: true, onSelect: () => remove(row) },
              ]
            : undefined
        }
      />
    </div>
  )
}

export const dataTableDefinition = defineComponent<TableDemoProps>({
  id: 'data-table',
  name: 'Data Table',
  description:
    'Typed table with tri-state sorting, selection, row actions pinned to the right (inline + “…” menu), undo instead of confirm, and a card layout for narrow containers.',
  category: 'tables',
  tags: ['grid', 'sort', 'selection', 'admin', 'list', 'row actions', 'responsive', 'undo'],
  addedAt: '2026-11-14T10:40:00Z',
  files: [
    { name: 'DataTable.tsx', source },
    { name: 'DropdownMenu.tsx', source: dropdownSource },
    { name: 'floating.ts', source: floating },
  ],
  reference: { label: 'WAI-ARIA APG — Sortable table', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/' },
  defaultProps: { selectable: true, density: 'comfortable', striped: false, empty: false, actions: true, layout: 'cards', narrow: false },
  controls: {
    selectable: { type: 'boolean', label: 'Row selection' },
    actions: { type: 'boolean', label: 'Row actions', description: 'Edit inline, the rest in “…”; Remove offers Undo' },
    layout: { type: 'segmented', label: 'Narrow layout', options: options('scroll', 'cards'), description: 'What happens below a 36rem container' },
    narrow: { type: 'boolean', label: 'Narrow container', description: 'Preview at 380 px' },
    density: { type: 'segmented', label: 'Density', options: options('compact', 'comfortable') },
    striped: { type: 'boolean', label: 'Striped rows' },
    empty: { type: 'boolean', label: 'Empty state' },
  },
  variants: [
    { name: 'Management table', props: {} },
    { name: 'Cards on narrow', props: { narrow: true, layout: 'cards' } },
    { name: 'Scroll on narrow', props: { narrow: true, layout: 'scroll' } },
    { name: 'Compact read-only', props: { selectable: false, actions: false, density: 'compact', striped: true } },
    { name: 'Empty', props: { empty: true } },
  ],
  layout: 'fill',
  Preview: (props) => <TableDemo {...props} />,
  usage: (p) =>
    `import { DataTable, type Column } from './DataTable'\n\nconst columns: Column<Member>[] = [\n  { key: 'name', header: 'Member', sortable: true, primary: true },\n  { key: 'role', header: 'Role', sortable: true },\n]\n\n` +
    jsx(
      'DataTable',
      {
        caption: 'Workspace members',
        columns: raw('columns'),
        rows: raw('members'),
        selectable: p.selectable,
        selected: p.selectable ? raw('selected') : undefined,
        onSelectedChange: p.selectable ? raw('setSelected') : undefined,
        rowActions: p.actions
          ? raw("(row) => [\n    { label: 'Edit', icon: <Pencil />, inline: true, onSelect: () => edit(row) },\n    { label: 'Remove', icon: <Trash2 />, destructive: true, onSelect: () => remove(row) },\n  ]")
          : undefined,
        layout: p.layout,
        density: p.density,
        striped: p.striped,
      },
      { defaults: { density: 'comfortable', layout: 'scroll' }, multiline: true },
    ),
  a11y: [
    'Sortable headers are buttons inside <th> with aria-sort; the caption names the table.',
    'Select-all checkbox shows the mixed state when some rows are selected.',
    'Row action buttons are named with the action and the row (“Edit: Ada Okafor”); the “…” menu is a full keyboard menu.',
    'Card layout keeps table semantics through explicit ARIA roles; each value is labelled with its column.',
    'Removing shows a toast with Undo instead of a blocking confirm — reversible actions should not interrupt.',
  ],
})
