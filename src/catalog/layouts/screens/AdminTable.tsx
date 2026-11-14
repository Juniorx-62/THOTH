import { useState } from 'react'
import { Filter, MoreHorizontal, Plus } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { DataTable, type Column } from '../../components/data-table/DataTable'
import { Pagination } from '../../components/pagination/Pagination'
import { Tabs } from '../../components/tabs/Tabs'
import { StatusPill } from '../parts'

interface Invoice {
  id: string
  number: string
  customer: string
  amount: number
  due: string
  status: 'Paid' | 'Overdue' | 'Draft'
}

const invoices: Invoice[] = Array.from({ length: 10 }, (_, i) => ({
  id: String(i),
  number: `INV-${2041 + i}`,
  customer: ['Acme Corp', 'Globex', 'Initech', 'Umbrella', 'Hooli'][i % 5],
  amount: [1290, 480, 7200, 349, 2210, 990, 15400, 120, 3300, 640][i],
  due: `2026-11-${String(3 + i * 2).padStart(2, '0')}`,
  status: (['Paid', 'Overdue', 'Paid', 'Draft', 'Paid'] as const)[i % 5],
}))

const money = (n: number) => n.toLocaleString('en', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

/** Dense admin table: status tabs, filters, sticky header, row actions. */
export default function AdminTableLayout() {
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const rows = tab === 'all' ? invoices : invoices.filter((r) => r.status.toLowerCase() === tab)
  const columns: Column<Invoice>[] = [
    { key: 'number', header: 'Invoice', sortable: true, render: (r) => <span className="font-mono text-xs">{r.number}</span> },
    { key: 'customer', header: 'Customer', sortable: true },
    { key: 'status', header: 'Status', render: (r) => <StatusPill status={r.status} /> },
    { key: 'due', header: 'Due', sortable: true },
    { key: 'amount', header: 'Amount', sortable: true, align: 'right', render: (r) => money(r.amount) },
    {
      key: 'id',
      header: '',
      align: 'right',
      width: '48px',
      render: () => (
        <button aria-label="Row actions" className="grid size-7 place-items-center rounded-md text-fg-subtle hover:bg-muted">
          <MoreHorizontal className="size-4" />
        </button>
      ),
    },
  ]
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex max-w-6xl flex-col gap-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Invoices</h1>
            <p className="text-sm text-fg-muted">Outstanding {money(invoices.filter((i) => i.status === 'Overdue').reduce((s, i) => s + i.amount, 0))}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" leftIcon={<Filter />}>
              Filters
            </Button>
            <Button leftIcon={<Plus />}>New invoice</Button>
          </div>
        </header>
        <Tabs
          aria-label="Status"
          value={tab}
          onValueChange={setTab}
          items={[
            { id: 'all', label: 'All', badge: invoices.length },
            { id: 'paid', label: 'Paid' },
            { id: 'overdue', label: 'Overdue' },
            { id: 'draft', label: 'Draft' },
          ]}
        />
        <DataTable caption="Invoices" columns={columns} rows={rows} density="compact" striped stickyHeader className="max-h-[360px]" />
        <div className="flex justify-end">
          <Pagination page={page} pageCount={12} onPageChange={setPage} size="sm" />
        </div>
      </div>
    </div>
  )
}
