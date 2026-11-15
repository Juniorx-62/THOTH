import { useMemo, useState } from 'react'
import { Download, Search, UserPlus } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Input } from '../../components/input/Input'
import { Select } from '../../components/select/Select'
import { DataTable, type Column } from '../../components/data-table/DataTable'
import { Pagination } from '../../components/pagination/Pagination'
import { Avatar, StatusPill } from '../parts'

interface Member {
  id: string
  name: string
  email: string
  role: string
  status: 'Active' | 'Invited' | 'Suspended'
  joined: string
}

const people: Member[] = [
  ['Ana Souza', 'Proprietário', 'Active', '2024-02-11'],
  ['Rafael Lima', 'Administrador', 'Active', '2024-05-02'],
  ['Carla Mendes', 'Editor', 'Invited', '2026-11-10'],
  ['Diego Martins', 'Leitor', 'Active', '2025-01-21'],
  ['Larissa Ferreira', 'Editor', 'Suspended', '2024-09-30'],
  ['Bruno Carvalho', 'Administrador', 'Active', '2025-06-14'],
  ['Gabriel Rocha', 'Leitor', 'Active', '2025-08-03'],
].map(([name, role, status, joined], i) => ({
  id: String(i),
  name,
  email: `${name.split(' ')[0].toLowerCase()}@northwind.dev`,
  role,
  status: status as Member['status'],
  joined,
}))

/** User management: filter toolbar, selectable table, bulk actions, pagination. */
export default function UsersLayout() {
  const [q, setQ] = useState('')
  const [role, setRole] = useState<string | null>('all')
  const [selected, setSelected] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const rows = useMemo(
    () => people.filter((p) => (role === 'all' || p.role === role) && `${p.name} ${p.email}`.toLowerCase().includes(q.toLowerCase())),
    [q, role],
  )
  const columns: Column<Member>[] = [
    {
      key: 'name',
      header: 'Nome',
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <Avatar name={r.name} tone={Number(r.id)} />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-medium">{r.name}</span>
            <span className="truncate text-xs text-fg-subtle">{r.email}</span>
          </div>
        </div>
      ),
    },
    { key: 'role', header: 'Função', sortable: true },
    { key: 'status', header: 'Situação', sortable: true, render: (r) => <StatusPill status={r.status} /> },
    { key: 'joined', header: 'Entrou em', sortable: true, align: 'right', render: (r) => r.joined.split('-').reverse().join('/') },
  ]
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Membros</h1>
            <p className="text-sm text-fg-muted">{people.length} pessoas na Northwind</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" leftIcon={<Download />}>
              Exportar
            </Button>
            <Button leftIcon={<UserPlus />}>Convidar</Button>
          </div>
        </header>
        <div className="flex flex-col gap-2 @xl:flex-row">
          <Input className="flex-1" leading={<Search />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nome ou e-mail" aria-label="Buscar membros" />
          <div className="@xl:w-44">
            <Select
              aria-label="Função"
              value={role}
              onValueChange={setRole}
              options={[{ value: 'all', label: 'Todas as funções' }, ...['Proprietário', 'Administrador', 'Editor', 'Leitor'].map((r) => ({ value: r, label: r }))]}
            />
          </div>
        </div>
        {selected.length > 0 && (
          <div className="flex items-center gap-3 rounded-lg border border-primary/30 bg-primary/8 px-3 py-2 text-sm">
            <span className="font-medium">Selecionados: {selected.length}</span>
            <Button size="sm" variant="secondary">
              Mudar função
            </Button>
            <Button size="sm" variant="destructive">
              Remover
            </Button>
            <button className="ml-auto text-xs text-fg-muted hover:text-fg" onClick={() => setSelected([])}>
              Limpar
            </button>
          </div>
        )}
        <DataTable caption="Membros" columns={columns} rows={rows} selectable selected={selected} onSelectedChange={setSelected} emptyMessage="Nenhum membro encontrado com esses filtros." />
        <div className="flex items-center justify-between">
          <span className="text-xs text-fg-subtle">Mostrando {rows.length} de {people.length}</span>
          <Pagination page={page} pageCount={3} onPageChange={setPage} size="sm" />
        </div>
      </div>
    </div>
  )
}
