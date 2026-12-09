import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  Notification01Icon,
  Search01Icon,
  SlidersHorizontalIcon,
  ViewIcon,
} from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { DataTable, type Column, type RowAction } from '../../components/data-table/DataTable'
import { Pagination } from '../../components/pagination/Pagination'
import { Select } from '../../components/select/Select'
import { MultiCombobox } from '../../components/combobox/Combobox'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { StatusPill } from '../parts'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

type Status = 'Paid' | 'Overdue' | 'Draft'

interface Invoice {
  id: string
  number: string
  customer: string
  amount: number
  due: string
  status: Status
}

const customers = ['Café Aurora', 'Ipê Digital', 'Lumiar Tech', 'Casa Verde', 'Mar Azul', 'Ateliê Sol']
const amounts = [1290, 480, 7200, 349, 2210, 990, 15400, 120, 3300, 640, 870, 4100]

/** Sample data — 24 invoices due between October and December 2026. */
const invoices: Invoice[] = Array.from({ length: 24 }, (_, i) => ({
  id: String(i),
  number: `FAT-${2041 + i}`,
  customer: customers[(i * 5 + Math.floor(i / 6)) % customers.length],
  amount: amounts[i % amounts.length] + (i > 11 ? 150 : 0),
  due: `2026-${['10', '11', '12'][Math.floor(i / 8)]}-${String(2 + ((i * 7) % 27)).padStart(2, '0')}`,
  status: (['Paid', 'Overdue', 'Paid', 'Draft', 'Paid', 'Overdue'] as const)[i % 6],
}))

const periods = [
  { value: 'all', label: 'Todo o período' },
  { value: '10', label: 'Outubro de 2026' },
  { value: '11', label: 'Novembro de 2026' },
  { value: '12', label: 'Dezembro de 2026' },
]
const sorts = [
  { value: 'due', label: 'Vencimento' },
  { value: 'amount', label: 'Maior valor primeiro' },
  { value: 'customer', label: 'Cliente, de A a Z' },
]

const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const PAGE = 8
const plural = (n: number) => `${n} ${n === 1 ? 'fatura' : 'faturas'}`

interface Filters {
  query: string
  customers: string[]
  period: string
}
const empty: Filters = { query: '', customers: [], period: 'all' }

/** Everything except the facet being counted, so each count says "if you pick this". */
function matches(r: Invoice, f: Filters, skip?: keyof Filters) {
  const q = f.query.trim().toLowerCase()
  if (skip !== 'query' && q && !`${r.number} ${r.customer}`.toLowerCase().includes(q)) return false
  if (skip !== 'customers' && f.customers.length && !f.customers.includes(r.customer)) return false
  if (skip !== 'period' && f.period !== 'all' && r.due.slice(5, 7) !== f.period) return false
  return true
}

/**
 * Management table: KPI tiles that double as the status filter, filters
 * whose options show how many rows each would leave, removable filter chips,
 * row actions and real pagination. Below a 768px frame the filters collapse
 * into a bottom sheet that applies on "Show N invoices".
 */
export default function AdminTableLayout() {
  const [filters, setFilters] = useState<Filters>(empty)
  const [status, setStatus] = useState<Status | 'all'>('all')
  const [sort, setSort] = useState('due')
  const [page, setPage] = useState(1)
  const [sheet, setSheet] = useState(false)
  const [notice, setNotice] = useState('')

  const update = (patch: Partial<Filters>) => {
    setFilters((f) => ({ ...f, ...patch }))
    setPage(1)
  }
  const clearAll = () => {
    setFilters(empty)
    setStatus('all')
    setPage(1)
  }

  const base = useMemo(() => invoices.filter((r) => matches(r, filters)), [filters])
  const rows = useMemo(() => {
    const list = status === 'all' ? base : base.filter((r) => r.status === status)
    return [...list].sort((a, b) =>
      sort === 'amount' ? b.amount - a.amount : sort === 'customer' ? a.customer.localeCompare(b.customer) || a.due.localeCompare(b.due) : a.due.localeCompare(b.due),
    )
  }, [base, status, sort])
  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE))
  const visible = rows.slice((page - 1) * PAGE, page * PAGE)

  const kpis: Array<{ id: Status | 'all'; label: string; tone: string }> = [
    { id: 'all', label: 'Todas as faturas', tone: 'bg-fg-subtle' },
    { id: 'Overdue', label: 'Vencidas', tone: 'bg-error' },
    { id: 'Draft', label: 'Rascunhos', tone: 'bg-info' },
    { id: 'Paid', label: 'Pagas', tone: 'bg-success' },
  ]

  const chips = [
    ...(filters.query ? [{ key: 'q', label: `“${filters.query}”`, remove: () => update({ query: '' }) }] : []),
    ...filters.customers.map((c) => ({ key: c, label: c, remove: () => update({ customers: filters.customers.filter((x) => x !== c) }) })),
    ...(filters.period !== 'all'
      ? [{ key: 'p', label: periods.find((p) => p.value === filters.period)?.label ?? '', remove: () => update({ period: 'all' }) }]
      : []),
  ]
  const activeCount = filters.customers.length + (filters.period !== 'all' ? 1 : 0)

  const columns: Column<Invoice>[] = [
    { key: 'number', header: 'Fatura', primary: true, render: (r) => <span className="font-mono text-xs">{r.number}</span> },
    { key: 'customer', header: 'Cliente' },
    { key: 'status', header: 'Situação', render: (r) => <StatusPill status={r.status} /> },
    { key: 'due', header: 'Vencimento', render: (r) => <span className="tabular-nums">{r.due.split('-').reverse().join('/')}</span> },
    { key: 'amount', header: 'Valor', align: 'right', render: (r) => <span className="tabular-nums">{money(r.amount)}</span> },
  ]
  const actions = (r: Invoice): RowAction[] => [
    { label: `Abrir ${r.number}`, icon: <HugeiconsIcon icon={ViewIcon} aria-hidden />, inline: true, onSelect: () => setNotice(`Fatura ${r.number} aberta`) },
    ...(r.status === 'Overdue' ? [{ label: 'Enviar lembrete', icon: <HugeiconsIcon icon={Notification01Icon} aria-hidden />, onSelect: () => setNotice(`Lembrete enviado para ${r.number}`) }] : []),
    { label: 'Duplicar', icon: <HugeiconsIcon icon={Copy01Icon} aria-hidden />, onSelect: () => setNotice(`Fatura ${r.number} duplicada`) },
    { label: 'Excluir', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, disabled: r.status === 'Paid', onSelect: () => setNotice(`Fatura ${r.number} excluída`) },
  ]

  // Facet counts respect the status tile too, so they always match what the table would show.
  const inStatus = (r: Invoice) => status === 'all' || r.status === status
  const customerOptions = customers.map((c) => ({
    value: c,
    label: c,
    hint: String(invoices.filter((r) => r.customer === c && inStatus(r) && matches(r, filters, 'customers')).length),
  }))
  const periodOptions = periods.map((p) => ({
    ...p,
    description: plural(invoices.filter((r) => inStatus(r) && matches(r, { ...filters, period: p.value })).length),
  }))

  return (
    <div className="@container relative flex min-h-full flex-col bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem]">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Faturas</h1>
            <p className="text-sm text-fg-muted">Dados de exemplo · 24 faturas, de outubro a dezembro de 2026</p>
          </div>
          <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Nova fatura</Button>
        </header>

        {/* KPI tiles are the status filter: each shows what it would select, given the other filters. */}
        <div role="group" aria-label="Filtrar por situação" className="grid grid-cols-2 gap-2 @3xl:grid-cols-4">
          {kpis.map((k) => {
            const list = k.id === 'all' ? base : base.filter((r) => r.status === k.id)
            const on = status === k.id
            return (
              <button
                key={k.id}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setStatus(on && k.id !== 'all' ? 'all' : k.id)
                  setPage(1)
                }}
                className={cx(
                  'flex flex-col items-start gap-1 rounded-xl border p-3 text-left transition-colors',
                  on ? 'border-primary bg-primary/6 ring-1 ring-primary' : 'border-border bg-surface hover:border-border-strong',
                )}
              >
                <span className="flex items-center gap-1.5 text-xs text-fg-muted">
                  <span aria-hidden className={cx('size-1.5 rounded-full', k.tone)} />
                  {k.label}
                </span>
                <span className="text-lg font-semibold tracking-tight tabular-nums">{money(list.reduce((s, r) => s + r.amount, 0))}</span>
                <span className="text-xs text-fg-subtle tabular-nums">{plural(list.length)}</span>
              </button>
            )
          })}
        </div>

        {/* Filter bar: inline from 768px; below that, search stays and the rest move into a sheet. */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-0 flex-1 @3xl:max-w-64">
            <span className="sr-only">Buscar faturas</span>
            <HugeiconsIcon icon={Search01Icon} aria-hidden className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-subtle" />
            <input
              type="search"
              value={filters.query}
              onChange={(e) => update({ query: e.target.value })}
              placeholder="Buscar número ou cliente"
              className="h-control-md w-full rounded-md border border-border-strong bg-surface pr-2 pl-8 text-sm shadow-xs placeholder:text-fg-subtle pointer-coarse:text-base focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/20 focus-visible:outline-none"
            />
          </label>
          <div className="hidden items-center gap-2 @3xl:flex">
            <div className="w-52 shrink-0">
              <MultiCombobox aria-label="Clientes" options={customerOptions} values={filters.customers} onValuesChange={(v) => update({ customers: v })} placeholder="Todos os clientes" />
            </div>
            <div className="w-44 shrink-0">
              <Select aria-label="Período de vencimento" options={periodOptions} value={filters.period} onValueChange={(v) => update({ period: v })} />
            </div>
            <div className="w-48 shrink-0">
              <Select aria-label="Ordenar por" options={sorts} value={sort} onValueChange={setSort} />
            </div>
          </div>
          <Button variant="secondary" className="@3xl:hidden" leftIcon={<HugeiconsIcon icon={SlidersHorizontalIcon} aria-hidden />} onClick={() => setSheet(true)} aria-haspopup="dialog">
            Filtros{activeCount ? ` (${activeCount})` : ''}
          </Button>
        </div>

        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5" aria-label="Filtros ativos" role="group">
            {chips.map((c) => (
              <span key={c.key} className="inline-flex h-6 items-center gap-1 rounded-md bg-muted pr-0.5 pl-2 text-xs">
                {c.label}
                <button type="button" onClick={c.remove} aria-label={`Remover filtro ${c.label}`} className="grid size-5 place-items-center rounded text-fg-subtle hover:bg-border-strong hover:text-fg">
                  <HugeiconsIcon icon={Cancel01Icon} className="size-3" aria-hidden />
                </button>
              </span>
            ))}
            <button type="button" onClick={clearAll} className="ml-1 text-xs font-medium text-fg-muted underline-offset-2 hover:text-fg hover:underline">
              Limpar tudo
            </button>
          </div>
        )}

        <p className="sr-only" aria-live="polite">
          {plural(rows.length)} {rows.length === 1 ? 'encontrada' : 'encontradas'}
        </p>

        <DataTable
          className="flex-1"
          caption="Faturas"
          columns={columns}
          rows={visible}
          density="compact"
          striped
          stickyHeader
          layout="cards"
          rowActions={actions}
          emptyMessage={
            <EmptyState
              variant="inline"
              title="Nenhuma fatura encontrada com esses filtros."
              actions={
                <Button size="sm" variant="ghost" onClick={clearAll}>
                  Limpar filtros
                </Button>
              }
            />
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-fg-muted tabular-nums">
            {rows.length ? `Mostrando ${(page - 1) * PAGE + 1}–${Math.min(page * PAGE, rows.length)} de ${rows.length}` : 'Nenhum resultado'}
            {notice && <span className="ml-3 text-fg">· {notice}</span>}
          </span>
          {pageCount > 1 && <Pagination page={page} pageCount={pageCount} onPageChange={setPage} size="sm" />}
        </div>
      </div>

      {sheet && (
        <FilterSheet
          initial={filters}
          sort={sort}
          status={status}
          onClose={() => setSheet(false)}
          onApply={(f, s) => {
            setFilters(f)
            setSort(s)
            setPage(1)
            setSheet(false)
          }}
        />
      )}
    </div>
  )
}

/**
 * Narrow-frame filters. Edits are a draft: the footer says how many invoices
 * the draft would show, and nothing changes behind the sheet until "Show N".
 * Positioned inside the screen (absolute), so it works in the scaled preview.
 */
function FilterSheet({
  initial,
  sort: initialSort,
  status,
  onClose,
  onApply,
}: {
  initial: Filters
  sort: string
  status: Status | 'all'
  onClose: () => void
  onApply: (f: Filters, sort: string) => void
}) {
  const [draft, setDraft] = useState(initial)
  const [sort, setSort] = useState(initialSort)
  const panel = useRef<HTMLDivElement>(null)
  const returnTo = useRef<HTMLElement | null>(null)
  const titleId = useId()

  useEffect(() => {
    returnTo.current = document.activeElement as HTMLElement | null
    panel.current?.focus({ preventScroll: true })
    return () => returnTo.current?.focus({ preventScroll: true })
  }, [])

  const inStatus = (r: Invoice) => status === 'all' || r.status === status
  const count = invoices.filter((r) => inStatus(r) && matches(r, draft)).length
  const toggle = (c: string) => setDraft((d) => ({ ...d, customers: d.customers.includes(c) ? d.customers.filter((x) => x !== c) : [...d.customers, c] }))

  return (
    <div className="absolute inset-0 z-30 flex flex-col justify-end" onKeyDown={(e) => e.key === 'Escape' && onClose()}>
      <div aria-hidden className="absolute inset-0 animate-fade-in bg-black/40" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[85%] animate-fade-up flex-col rounded-t-2xl border-t border-border bg-surface-overlay shadow-xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <h2 id={titleId} className="text-md font-semibold">
            Filtros
          </h2>
          <button type="button" onClick={onClose} aria-label="Fechar filtros" className="grid size-8 place-items-center rounded-md text-fg-subtle hover:bg-muted hover:text-fg">
            <HugeiconsIcon icon={Cancel01Icon} className="size-4" aria-hidden />
          </button>
        </div>
        <div className="flex flex-col gap-5 overflow-y-auto px-4 py-4">
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-medium">Cliente</legend>
            {customers.map((c) => {
              const n = invoices.filter((r) => r.customer === c && inStatus(r) && matches(r, draft, 'customers')).length
              return (
                <label key={c} className="flex items-center gap-2.5 rounded-md px-1 py-1.5 text-sm hover:bg-muted">
                  <input type="checkbox" checked={draft.customers.includes(c)} onChange={() => toggle(c)} className="size-4 accent-primary" />
                  <span className="flex-1">{c}</span>
                  <span className="text-xs text-fg-subtle tabular-nums">{n}</span>
                </label>
              )
            })}
          </fieldset>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-medium">Período de vencimento</legend>
            {periods.map((p) => {
              const n = invoices.filter((r) => inStatus(r) && matches(r, { ...draft, period: p.value })).length
              return (
                <label key={p.value} className="flex items-center gap-2.5 rounded-md px-1 py-1.5 text-sm hover:bg-muted">
                  <input type="radio" name={`${titleId}-period`} checked={draft.period === p.value} onChange={() => setDraft((d) => ({ ...d, period: p.value }))} className="size-4 accent-primary" />
                  <span className="flex-1">{p.label}</span>
                  <span className="text-xs text-fg-subtle tabular-nums">{n}</span>
                </label>
              )
            })}
          </fieldset>
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-sm font-medium">Ordenar por</legend>
            {sorts.map((s) => (
              <label key={s.value} className="flex items-center gap-2.5 rounded-md px-1 py-1.5 text-sm hover:bg-muted">
                <input type="radio" name={`${titleId}-sort`} checked={sort === s.value} onChange={() => setSort(s.value)} className="size-4 accent-primary" />
                {s.label}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="flex items-center gap-2 border-t border-border px-4 py-3">
          <Button variant="ghost" onClick={() => setDraft({ ...empty, query: draft.query })}>
            Limpar tudo
          </Button>
          <Button className="flex-1" onClick={() => onApply(draft, sort)}>
            Mostrar {plural(count)}
          </Button>
        </div>
      </div>
    </div>
  )
}
