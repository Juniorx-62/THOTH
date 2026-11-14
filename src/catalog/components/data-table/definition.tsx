import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { DataTable, type Column } from './DataTable'
import source from './DataTable.tsx?raw'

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
}

export const dataTableDefinition = defineComponent<TableDemoProps>({
  id: 'data-table',
  name: 'Data Table',
  description: 'Typed table with tri-state column sorting (aria-sort), row selection with select-all, density and empty state.',
  category: 'tables',
  tags: ['grid', 'sort', 'selection', 'admin', 'list'],
  addedAt: '2026-11-14T10:40:00Z',
  files: [{ name: 'DataTable.tsx', source }],
  reference: { label: 'WAI-ARIA APG — Sortable table', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/' },
  defaultProps: { selectable: true, density: 'comfortable', striped: false, empty: false },
  controls: {
    selectable: { type: 'boolean', label: 'Row selection' },
    density: { type: 'segmented', label: 'Density', options: options('compact', 'comfortable') },
    striped: { type: 'boolean', label: 'Striped rows' },
    empty: { type: 'boolean', label: 'Empty state' },
  },
  variants: [
    { name: 'Selectable', props: { selectable: true } },
    { name: 'Compact read-only', props: { selectable: false, density: 'compact', striped: true } },
    { name: 'Empty', props: { empty: true } },
  ],
  layout: 'fill',
  Preview: ({ selectable, density, striped, empty }) => {
    const [selected, setSelected] = useSyncedState<string[]>(['2'])
    return (
      <div className="flex w-full flex-col gap-2">
        {selectable && <p className="text-xs text-fg-subtle" aria-live="polite">{selected.length} selected</p>}
        <DataTable
          caption="Workspace members"
          columns={columns}
          rows={empty ? [] : members}
          selectable={selectable}
          selected={selected}
          onSelectedChange={setSelected}
          density={density}
          striped={striped}
          emptyMessage="No members match your filters."
        />
      </div>
    )
  },
  usage: (p) =>
    `import { DataTable, type Column } from './DataTable'\n\nconst columns: Column<Member>[] = [\n  { key: 'name', header: 'Member', sortable: true },\n  { key: 'role', header: 'Role', sortable: true },\n]\n\n` +
    jsx(
      'DataTable',
      { caption: 'Workspace members', columns: raw('columns'), rows: raw('members'), selectable: p.selectable, selected: p.selectable ? raw('selected') : undefined, onSelectedChange: p.selectable ? raw('setSelected') : undefined, density: p.density, striped: p.striped },
      { defaults: { density: 'comfortable' }, multiline: true },
    ),
  a11y: ['Sortable headers are buttons inside <th> with aria-sort; the caption names the table.', 'Select-all checkbox shows the mixed state when some rows are selected.'],
})
