import { useId, useMemo, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Add01Icon,
  AlertCircleIcon,
  ChartColumnIcon,
  DashboardSpeed02Icon,
  Download01Icon,
  Package01Icon,
  Search01Icon,
  Settings01Icon,
  ShoppingBag01Icon,
  UserMultipleIcon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { BarChart } from '../../components/bar-chart/BarChart'
import { EmptyState } from '../../components/empty-state/EmptyState'
import { LineChart } from '../../components/line-chart/LineChart'
import { ProgressRing } from '../../components/progress-ring/ProgressRing'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { StatCard } from '../../components/stat-card/StatCard'
import { AppFrame, Avatar, Panel } from '../parts'

/* Dados de exemplo: uma loja online de chocolates artesanais (nome fictício). "Hoje" da demonstração: 24/11/2026. */

const nav = [
  { label: 'Visão geral', icon: <HugeiconsIcon icon={DashboardSpeed02Icon} aria-hidden />, active: true },
  { label: 'Pedidos', icon: <HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden /> },
  { label: 'Estoque', icon: <HugeiconsIcon icon={Package01Icon} aria-hidden /> },
  { label: 'Clientes', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
  { label: 'Relatórios', icon: <HugeiconsIcon icon={ChartColumnIcon} aria-hidden /> },
  { label: 'Configurações', icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden /> },
]

type Period = '7d' | '30d' | '90d'

const periods = {
  '7d': {
    revenue: 18420, revenueDelta: 12.4, orders: 214, ordersDelta: 8.1, ticket: 86.07, ticketDelta: 3.9, repeat: 31, repeatDelta: 2.2,
    labels: ['Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom', 'Seg'],
    now: [2100, 2350, 2480, 3320, 3890, 2650, 1630],
    before: [1900, 2200, 2300, 2900, 3400, 2500, 1700],
    spark: [[12, 14, 13, 17, 19, 15, 11], [30, 33, 31, 38, 44, 32, 24], [80, 84, 86, 85, 88, 87, 86], [28, 29, 30, 30, 32, 31, 31]],
    compare: 'vs. 7 dias anteriores',
  },
  '30d': {
    revenue: 74860, revenueDelta: 9.7, orders: 893, ordersDelta: 6.3, ticket: 83.83, ticketDelta: 3.2, repeat: 29, repeatDelta: 1.4,
    labels: ['27/10', '03/11', '10/11', '17/11', '24/11'],
    now: [14200, 15600, 17900, 19300, 7860],
    before: [13100, 14800, 16400, 17200, 13360],
    spark: [[10, 13, 12, 15, 18, 17, 19], [24, 28, 27, 33, 36, 35, 38], [78, 81, 80, 83, 84, 83, 84], [26, 27, 28, 28, 29, 29, 29]],
    compare: 'vs. 30 dias anteriores',
  },
  '90d': {
    revenue: 198340, revenueDelta: 21.5, orders: 2381, ordersDelta: 17.9, ticket: 83.3, ticketDelta: 2.9, repeat: 27, repeatDelta: 3.6,
    labels: ['Set', 'Out', 'Nov'],
    now: [58200, 66300, 73840],
    before: [47400, 55100, 54900],
    spark: [[8, 10, 12, 14, 15, 17, 19], [20, 22, 25, 28, 31, 33, 38], [76, 78, 80, 81, 82, 83, 83], [22, 23, 24, 25, 26, 27, 27]],
    compare: 'vs. 90 dias anteriores',
  },
} as const

const channels = [
  { label: 'Site', value: 8240 },
  { label: 'Instagram', value: 5120 },
  { label: 'WhatsApp', value: 3180 },
  { label: 'Feiras', value: 1880 },
]

type OrderStatus = 'paid' | 'pending' | 'late'
const statusLabel: Record<OrderStatus, string> = { paid: 'Pago', pending: 'Aguardando Pix', late: 'Atrasado' }
const statusTone: Record<OrderStatus, string> = { paid: 'bg-success/14 text-success', pending: 'bg-warning/14 text-warning', late: 'bg-error/14 text-error' }

const orders = [
  { id: '#4821', who: 'Helena Barros',item: 'Caixa degustação 12 bombons', total: 'R$ 98,00', status: 'paid' as const, when: 'há 6 min' },
  { id: '#4820', who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', item: 'Barra 70% cacau de Ilhéus × 3', total: 'R$ 87,00', status: 'pending' as const, when: 'há 19 min' },
  { id: '#4819', who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', item: 'Kit presente de fim de ano', total: 'R$ 164,90', status: 'paid' as const, when: 'há 41 min' },
  { id: '#4818', who: 'Diego Martins', photo: '/fotos/pessoas/diego.webp', item: 'Trufas de cupuaçu × 24', total: 'R$ 132,00', status: 'late' as const, when: 'há 2 h' },
  { id: '#4817', who: 'Larissa Ferreira', item: 'Panetone trufado 750 g', total: 'R$ 112,00', status: 'paid' as const, when: 'há 3 h' },
]

const stock = [
  { name: 'Barra 70% cacau de Ilhéus', left: 14, of: 120 },
  { name: 'Trufas de cupuaçu', left: 9, of: 60 },
  { name: 'Panetone trufado 750 g', left: 22, of: 80 },
]

/** Valor curto para os eixos dos gráficos: R$ 2,5 mil. */
const brlShort = (n: number) => (n >= 1000 ? `R$ ${(n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil` : `R$ ${n}`)
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: n >= 1000 ? 0 : 2 })

/** Painel de visão geral de uma loja: indicadores com tendência, receita contra o período anterior, canais, pedidos e alertas de estoque. */
export default function DashboardLayout() {
  const searchId = useId()
  const [period, setPeriod] = useState<Period>('7d')
  const [status, setStatus] = useState<'all' | OrderStatus>('all')
  const [query, setQuery] = useState('')
  const p = periods[period]

  const shown = useMemo(
    () =>
      orders.filter(
        (o) => (status === 'all' || o.status === status) && (o.who + o.id + o.item).toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [status, query],
  )
  const counts = useMemo(() => ({ all: orders.length, paid: orders.filter((o) => o.status === 'paid').length, pending: orders.filter((o) => o.status === 'pending').length, late: orders.filter((o) => o.status === 'late').length }), [])
  const goal = 80000
  const reached = Math.min(100, Math.round((periods['30d'].revenue / goal) * 100))

  return (
    <AppFrame
      brand="Cacau & Cia"
      nav={nav}
      title="Visão geral"
      actions={
        <Button size="sm" leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>
          Novo pedido
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-lg font-semibold tracking-tight">Bom dia, Ana</h2>
            <p className="text-sm text-fg-muted">Segunda, 24 de novembro: 7 pedidos esperam envio antes das 16 h.</p>
          </div>
          <div className="flex items-center gap-2">
            <SegmentedControl<Period>
              label="Período"
              size="sm"
              value={period}
              onValueChange={setPeriod}
              options={[
                { value: '7d', label: '7 dias' },
                { value: '30d', label: '30 dias' },
                { value: '90d', label: '90 dias' },
              ]}
            />
            <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={Download01Icon} aria-hidden />}>
              Exportar
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 @xl:grid-cols-2 @6xl:grid-cols-4">
          <StatCard label="Receita" value={brl(p.revenue)} delta={{ value: p.revenueDelta, label: p.compare }} series={[...p.spark[0]]} icon={<HugeiconsIcon icon={Wallet01Icon} />} />
          <StatCard label="Pedidos" value={p.orders.toLocaleString('pt-BR')} delta={{ value: p.ordersDelta, label: p.compare }} series={[...p.spark[1]]} tone="info" icon={<HugeiconsIcon icon={ShoppingBag01Icon} />} />
          <StatCard label="Ticket médio" value={brl(p.ticket)} delta={{ value: p.ticketDelta, label: p.compare }} series={[...p.spark[2]]} tone="success" icon={<HugeiconsIcon icon={ChartColumnIcon} />} />
          <StatCard label="Clientes que voltaram" value={`${p.repeat}%`} delta={{ value: p.repeatDelta, label: p.compare }} series={[...p.spark[3]]} tone="warning" icon={<HugeiconsIcon icon={UserMultipleIcon} />} />
        </div>

        <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel title="Receita" action={<span className="text-xs text-fg-subtle">{p.compare}</span>}>
            <LineChart
              title={`Receita nos últimos ${period === '7d' ? '7 dias' : period === '30d' ? '30 dias' : '90 dias'} (exemplo)`}
              labels={[...p.labels]}
              series={[{ name: 'Receita', values: [...p.now] }]}
              compare={{ name: 'Período anterior', values: [...p.before] }}
              height={210}
              formatValue={brlShort}
              showLegend
            />
          </Panel>
          <div className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-1">
            <Panel title="Meta de novembro">
              <div className="flex items-center gap-4">
                <ProgressRing value={reached} size="xl" tone="primary" showValue label={`${reached}% da meta de novembro`} />
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="text-xl font-semibold tracking-tight tabular-nums">{brl(periods['30d'].revenue)}</span>
                  <span className="text-xs text-fg-muted">de {brl(goal)}. Faltam {brl(goal - periods['30d'].revenue)} em 6 dias.</span>
                </div>
              </div>
            </Panel>
            <Panel title="Vendas por canal">
              <BarChart title="Vendas por canal em reais (exemplo)" orientation="horizontal" data={channels} height={150} formatValue={brlShort} showGrid={false} />
            </Panel>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel
            title="Pedidos recentes"
            action={
              <label htmlFor={searchId} className="flex h-8 w-44 items-center gap-2 rounded-md border border-border bg-background px-2 text-sm text-fg-muted focus-within:ring-2 focus-within:ring-ring">
                <HugeiconsIcon icon={Search01Icon} aria-hidden className="size-3.5 shrink-0" />
                <span className="sr-only">Buscar pedido por cliente, número ou item</span>
                <input id={searchId} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar pedido" className="min-w-0 flex-1 bg-transparent text-fg outline-none placeholder:text-fg-subtle" />
              </label>
            }
          >
            <div className="flex flex-col gap-3">
              <SegmentedControl<'all' | OrderStatus>
                label="Situação do pedido"
                size="sm"
                value={status}
                onValueChange={setStatus}
                options={[
                  { value: 'all', label: 'Todos', count: counts.all },
                  { value: 'paid', label: 'Pagos', count: counts.paid },
                  { value: 'pending', label: 'Pix', count: counts.pending },
                  { value: 'late', label: 'Atrasados', count: counts.late },
                ]}
              />
              {shown.length === 0 ? (
                <EmptyState
                  variant="compact"
                  title="Nenhum pedido encontrado"
                  description="Tente outro nome ou limpe o filtro de situação."
                  actions={
                    <Button size="sm" variant="secondary" onClick={() => { setQuery(''); setStatus('all') }}>
                      Limpar filtros
                    </Button>
                  }
                />
              ) : (
                <ul className="flex flex-col divide-y divide-border">
                  {shown.map((o, i) => (
                    <li key={o.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-0.5 py-2.5 first:pt-0 last:pb-0 @2xl:grid-cols-[auto_minmax(0,1.2fr)_minmax(0,1.4fr)_auto_auto]">
                      <Avatar name={o.who} src={o.photo} tone={i} size={30} />
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{o.who}</span>
                        <span className="text-xs text-fg-subtle">{o.id} · {o.when}</span>
                      </div>
                      <span className="col-span-3 col-start-1 row-start-2 truncate pl-[42px] text-xs text-fg-muted @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:pl-0 @2xl:text-sm">{o.item}</span>
                      <span className="text-right text-sm font-medium tabular-nums">{o.total}</span>
                      <span className={`col-start-3 row-start-1 inline-flex h-5 items-center justify-self-end rounded-md px-1.5 text-xs font-medium @2xl:col-start-auto @2xl:row-start-auto ${statusTone[o.status]}`}>{statusLabel[o.status]}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Panel>

          <Panel title="Estoque baixo" action={<span className="inline-flex items-center gap-1 text-xs text-warning"><HugeiconsIcon icon={AlertCircleIcon} aria-hidden className="size-3.5" />{stock.length} produtos</span>}>
            <ul className="flex flex-col gap-4">
              {stock.map((s) => {
                const pct = Math.round((s.left / s.of) * 100)
                return (
                  <li key={s.name} className="flex flex-col gap-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="min-w-0 truncate font-medium">{s.name}</span>
                      <span className="shrink-0 text-xs text-fg-muted tabular-nums">{s.left} un. restantes</span>
                    </div>
                    <div role="progressbar" aria-label={`${s.name}: ${s.left} de ${s.of} unidades`} aria-valuemin={0} aria-valuemax={s.of} aria-valuenow={s.left} className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className={`h-full rounded-full ${pct < 15 ? 'bg-error' : 'bg-warning'}`} style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
            <Button size="sm" variant="secondary" className="mt-4 w-full">
              Repor estoque
            </Button>
          </Panel>
        </div>
      </div>
    </AppFrame>
  )
}
