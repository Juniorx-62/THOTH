import { useEffect, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  BankIcon,
  BellRingIcon,
  Calculator01Icon,
  ChartLineData01Icon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  Copy01Icon,
  FileSpreadsheetIcon,
  Mail01Icon,
  PieChartIcon,
  QrCodeIcon,
  ReceiptDollarIcon,
  SecurityCheckIcon,
  ShoppingCart02Icon,
  SmartPhone01Icon,
  SquareLock01Icon,
  Store01Icon,
  Tick02Icon,
  TruckIcon,
  Undo03Icon,
  UserMultipleIcon,
} from '@hugeicons/core-free-icons'
import { AvatarStack } from '../../components/avatar/Avatar'
import { Button } from '../../components/button/Button'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Switch } from '../../components/switch/Switch'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

type Period = 'week' | 'month' | 'year'
const balance: Record<Period, { note: string; from: string; to: string; values: number[] }> = {
  week: { note: 'na semana', from: 'seg', to: 'dom', values: [44100, 45300, 44800, 46200, 47500, 47100, 48920] },
  month: { note: 'em 30 dias', from: '16/10', to: '15/11', values: [39200, 40100, 41800, 41000, 42600, 44000, 43500, 45900, 47200, 48920] },
  year: { note: 'em 12 meses', from: 'dez', to: 'nov', values: [21400, 23000, 22200, 26100, 28300, 27400, 31200, 34000, 36500, 39100, 44200, 48920] },
}

type Month = 'out' | 'nov'
const expenses: Record<Month, { label: string; rows: Array<[string, number]> }> = {
  out: { label: 'outubro', rows: [['Fornecedores', 18400], ['Folha de pagamento', 12900], ['Aluguel', 6500], ['Impostos', 5800], ['Outros', 3100]] },
  nov: { label: 'novembro', rows: [['Fornecedores', 16200], ['Folha de pagamento', 12900], ['Aluguel', 6500], ['Impostos', 5100], ['Outros', 2700]] },
}

const integrations = [
  { icon: BankIcon, label: 'Bancos' },
  { icon: Calculator01Icon, label: 'Contador' },
  { icon: ShoppingCart02Icon, label: 'Loja virtual' },
  { icon: FileSpreadsheetIcon, label: 'Planilhas' },
  { icon: ReceiptDollarIcon, label: 'Nota fiscal' },
  { icon: TruckIcon, label: 'Entregas' },
  { icon: Store01Icon, label: 'Loja física' },
  { icon: Mail01Icon, label: 'E-mail' },
]

/* Photos from public/fotos/pessoas. */
const team = [
  { name: 'Ana Souza', src: '/fotos/pessoas/ana.webp' },
  { name: 'Rafael Lima', src: '/fotos/pessoas/rafael.webp' },
  { name: 'Carla Mendes', src: '/fotos/pessoas/carla.webp' },
  { name: 'Diego Martins', src: '/fotos/pessoas/diego.webp' },
  { name: 'Camila Ribeiro', src: '/fotos/pessoas/camila.webp' },
  { name: 'Thiago Almeida', src: '/fotos/pessoas/thiago.webp' },
]

const PIX_CODE = '00020126580014br.gov.bcb.pix0136exemplo-0000-0000-0000-northwind5204000053039865802BR5909NORTHWIND6009SAO PAULO6304A1B2'

/** Line + area path for a small chart drawn in a 320 × 120 box. */
function chartPaths(values: number[], w = 320, h = 120) {
  const min = Math.min(...values) * 0.94
  const max = Math.max(...values) * 1.02
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - ((v - min) / (max - min)) * h] as const)
  const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')
  const [lx, ly] = pts[pts.length - 1]
  return { line, area: `${line} L${w},${h} L0,${h} Z`, end: { left: `${(lx / w) * 100}%`, top: `${(ly / h) * 100}%` } }
}

/** A decorative QR-like pattern (not a real code): three finder squares and seeded modules. */
function QrPattern() {
  const n = 21
  const modules: Array<[number, number]> = []
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      const finder = (r < 8 && c < 8) || (r < 8 && c >= n - 8) || (r >= n - 8 && c < 8)
      if (!finder && (r * 7 + c * 13 + ((r * c) % 5)) % 3 === 0) modules.push([r, c])
    }
  const finders = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ]
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} aria-hidden className="size-28 shrink-0 rounded-lg bg-background p-1">
      {finders.map(([r, c]) => (
        <g key={`${r}-${c}`}>
          <rect x={c} y={r} width={7} height={7} className="fill-fg" />
          <rect x={c + 1} y={r + 1} width={5} height={5} className="fill-background" />
          <rect x={c + 2} y={r + 2} width={3} height={3} className="fill-fg" />
        </g>
      ))}
      {modules.map(([r, c]) => (
        <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} className="fill-fg" />
      ))}
    </svg>
  )
}

function Cell({ title, text, icon, className, children }: { title: string; text: string; icon: ReactNode; className?: string; children: ReactNode }) {
  return (
    <article className={cx('flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border border-border bg-surface p-5', className)}>
      <div className="flex flex-col gap-1.5">
        <h2 className="flex items-center gap-2 text-md font-semibold tracking-tight">
          <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/12 text-primary-emphasis [&_svg]:size-3.5">
            {icon}
          </span>
          {title}
        </h2>
        <p className="text-sm text-fg-muted">{text}</p>
      </div>
      {children}
    </article>
  )
}

/**
 * Bento grid: feature cells of different sizes, each with a small working
 * visual (period switch on the chart, copy the Pix code, a 2-step switch,
 * approve a payment). Six columns on wide frames, two on tablets, one on phones.
 */
export default function BentoGridLayout() {
  const [period, setPeriod] = useState<Period>('month')
  const [month, setMonth] = useState<Month>('nov')
  const [twoStep, setTwoStep] = useState(true)
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [approval, setApproval] = useState<'pending' | 'approved' | 'declined'>('pending')

  useEffect(() => {
    if (copy === 'idle') return
    const t = setTimeout(() => setCopy('idle'), 2500)
    return () => clearTimeout(t)
  }, [copy])

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(PIX_CODE)
      setCopy('copied')
    } catch {
      setCopy('failed')
    }
  }

  const series = balance[period]
  const first = series.values[0]
  const last = series.values[series.values.length - 1]
  const delta = ((last - first) / first) * 100
  const chart = chartPaths(series.values)
  const report = expenses[month]
  const reportTotal = report.rows.reduce((s, [, v]) => s + v, 0)
  const reportMax = Math.max(...report.rows.map(([, v]) => v))

  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="mx-auto flex max-w-6xl @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] flex-col gap-8 p-4 @3xl:p-10">
        <header className="flex max-w-2xl flex-col gap-3">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Recursos</span>
          <h1 className="text-2xl font-semibold tracking-tight text-balance @3xl:text-3xl">Uma plataforma, todo o financeiro</h1>
          <p className="text-sm text-fg-muted">
            Do Pix ao relatório do contador, cada parte conversa com a outra. Você digita cada dado uma vez só e acompanha tudo de qualquer lugar.
          </p>
        </header>

        <div className="grid grid-flow-row-dense gap-3 @2xl:grid-cols-2 @5xl:grid-cols-6">
          <Cell
            icon={<HugeiconsIcon icon={ChartLineData01Icon} aria-hidden />}
            title="Seu caixa, dia a dia"
            text="Entradas, saídas e o saldo previsto em um gráfico que se atualiza sozinho a cada pagamento."
            className="@2xl:col-span-2 @5xl:col-span-4 @5xl:row-span-2"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-fg-subtle">Saldo previsto (exemplo)</span>
                <span className="text-2xl font-semibold tracking-tight tabular-nums">{money(last)}</span>
                <span className="text-xs text-success" aria-live="polite">
                  +{delta.toLocaleString('pt-BR', { maximumFractionDigits: 1 })}% {series.note}
                </span>
              </div>
              <SegmentedControl<Period>
                label="Período do gráfico"
                size="sm"
                value={period}
                onValueChange={setPeriod}
                options={[
                  { value: 'week', label: '7 dias' },
                  { value: 'month', label: '30 dias' },
                  { value: 'year', label: '12 meses' },
                ]}
              />
            </div>
            <div className="flex min-h-44 flex-1 flex-col gap-2">
              <div className="relative min-h-0 flex-1">
                <svg viewBox="0 0 320 120" preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
                  {[30, 60, 90].map((y) => (
                    <line key={y} x1={0} x2={320} y1={y} y2={y} className="stroke-border" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
                  ))}
                  <path d={chart.area} className="fill-primary/15" />
                  <path d={chart.line} className="fill-none stroke-primary" strokeWidth={2} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <span
                  aria-hidden
                  className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-4 ring-primary/20"
                  style={chart.end}
                />
              </div>
              <div aria-hidden className="flex justify-between font-mono text-2xs text-fg-subtle">
                <span>{series.from}</span>
                <span>{series.to}</span>
              </div>
            </div>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={QrCodeIcon} aria-hidden />} title="Pix na hora" text="QR Code e código copia e cola em cada cobrança. O dinheiro cai em segundos." className="@5xl:col-span-2">
            <div className="flex items-center gap-4">
              <QrPattern />
              <div className="flex min-w-0 flex-col items-start gap-2">
                <span className="text-xs text-fg-subtle">Cobrança de exemplo</span>
                <span className="text-lg font-semibold tabular-nums">R$ 129,90</span>
                <Button size="sm" variant="secondary" leftIcon={copy === 'copied' ? <HugeiconsIcon icon={Tick02Icon} aria-hidden /> : <HugeiconsIcon icon={Copy01Icon} aria-hidden />} onClick={copyCode}>
                  {copy === 'copied' ? 'Código copiado' : 'Copiar código'}
                </Button>
              </div>
            </div>
            <p role="status" className={cx('text-xs', copy === 'failed' ? 'text-error' : 'sr-only')}>
              {copy === 'copied' ? 'Código Pix copiado.' : copy === 'failed' ? 'Não foi possível copiar. O navegador bloqueou a área de transferência.' : ''}
            </p>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={BellRingIcon} aria-hidden />} title="Lembretes automáticos" text="O cliente recebe um aviso antes do vencimento e outro se atrasar." className="@5xl:col-span-2">
            <ul className="flex flex-col gap-2">
              {[
                { icon: BellRingIcon, title: 'Lembrete enviado', text: 'Rafael Lima · vence amanhã', tone: 'bg-primary/12 text-primary-emphasis' },
                { icon: CheckmarkCircle02Icon, title: 'Pagamento confirmado', text: 'Estúdio Maré · R$ 3.400,00', tone: 'bg-success/14 text-success' },
                { icon: Clock01Icon, title: 'Aviso de atraso', text: 'Oficina Dois Irmãos · 2 dias', tone: 'bg-warning/14 text-warning' },
              ].map((r) => (
                <li key={r.title} className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-2">
                  <span aria-hidden className={cx('grid size-7 shrink-0 place-items-center rounded-full', r.tone)}>
                    <HugeiconsIcon icon={r.icon} aria-hidden className="size-3.5" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-sm font-medium">{r.title}</span>
                    <span className="truncate text-xs text-fg-subtle">{r.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={UserMultipleIcon} aria-hidden />} title="A equipe toda junta" text="Convide sócios e o contador. Cada pessoa vê só o que precisa." className="@5xl:col-span-2">
            <AvatarStack people={team} max={4} label="6 pessoas" />
            <ul className="flex flex-col divide-y divide-border text-sm">
              {[
                ['Ana Souza', 'Sócia', 'tudo'],
                ['Camila Ribeiro', 'Contadora', 'relatórios'],
                ['Diego Martins', 'Vendas', 'cobranças'],
              ].map(([name, role, scope]) => (
                <li key={name} className="flex items-center justify-between gap-2 py-1.5">
                  <span className="truncate">
                    {name} <span className="text-fg-subtle">· {role}</span>
                  </span>
                  <span className="shrink-0 rounded-md bg-muted px-1.5 text-2xs leading-5 text-fg-muted">vê {scope}</span>
                </li>
              ))}
            </ul>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={SecurityCheckIcon} aria-hidden />} title="Seguro por padrão" text="Conexão só de leitura com o banco e dados criptografados." className="@5xl:col-span-2">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3">
              <Switch
                checked={twoStep}
                onCheckedChange={setTwoStep}
                color="success"
                label="Verificação em duas etapas"
                description={twoStep ? 'Ativada: pedimos um código a cada aparelho novo.' : 'Desativada: recomendamos ativar.'}
              />
            </div>
            <ul className="flex flex-col gap-1.5 text-sm text-fg-muted">
              <li className="flex items-center gap-2">
                <HugeiconsIcon icon={SquareLock01Icon} className="size-3.5 shrink-0 text-success" aria-hidden /> Acesso ao banco só para leitura
              </li>
              <li className="flex items-center gap-2">
                <HugeiconsIcon icon={SecurityCheckIcon} className="size-3.5 shrink-0 text-success" aria-hidden /> Cópia de segurança diária
              </li>
            </ul>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={Store01Icon} aria-hidden />} title="Conecta com o que você já usa" text="Bancos, contador, loja virtual e mais de 30 serviços." className="@5xl:col-span-2">
            <ul className="grid grid-cols-4 gap-2">
              {integrations.map((i) => (
                <li key={i.label} className="flex min-w-0 flex-col items-center gap-1.5 rounded-lg border border-border bg-background px-1 py-2.5">
                  <HugeiconsIcon icon={i.icon} className="size-4 text-fg-muted" aria-hidden />
                  <span className="w-full truncate text-center text-2xs text-fg-subtle">{i.label}</span>
                </li>
              ))}
            </ul>
          </Cell>

          <Cell
            icon={<HugeiconsIcon icon={PieChartIcon} aria-hidden />}
            title="Relatórios prontos para o contador"
            text="Despesas por categoria e um resumo do mês, sem montar planilha."
            className="@2xl:col-span-2 @5xl:col-span-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm" aria-live="polite">
                Despesas de {report.label}: <strong className="font-semibold tabular-nums">{money(reportTotal)}</strong>
              </p>
              <SegmentedControl<Month>
                label="Mês do relatório"
                size="sm"
                value={month}
                onValueChange={setMonth}
                options={[
                  { value: 'out', label: 'Outubro' },
                  { value: 'nov', label: 'Novembro' },
                ]}
              />
            </div>
            <ul className="flex flex-col gap-3">
              {report.rows.map(([label, value]) => (
                <li key={label} className="flex flex-col gap-1.5 text-sm">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-fg-muted">{label}</span>
                    <span className="shrink-0 tabular-nums">
                      {money(value)} <span className="text-xs text-fg-subtle">· {Math.round((value / reportTotal) * 100)}%</span>
                    </span>
                  </span>
                  <span aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
                    <span className="block h-full rounded-full bg-chart-1 transition-[width] duration-300 ease-emphasized" style={{ width: `${(value / reportMax) * 100}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          </Cell>

          <Cell icon={<HugeiconsIcon icon={SmartPhone01Icon} aria-hidden />} title="No bolso, também" text="Acompanhe o caixa e aprove pagamentos pelo celular." className="@5xl:col-span-2">
            <div className="mx-auto flex w-full max-w-56 flex-col gap-3 rounded-2xl border-4 border-border-strong bg-background p-3">
              <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-border-strong" />
              <div className="flex flex-col gap-1">
                <span className="text-2xs text-fg-subtle">Pagamento para aprovar</span>
                <span className="text-sm font-medium">Distribuidora Café Bom</span>
                <span className="text-lg font-semibold tabular-nums">R$ 2.300,00</span>
                <span className="text-xs text-fg-subtle">Vence hoje, 15/11</span>
              </div>
              {approval === 'pending' ? (
                <div className="grid grid-cols-2 gap-2">
                  <Button size="sm" variant="secondary" onClick={() => setApproval('declined')}>
                    Recusar
                  </Button>
                  <Button size="sm" onClick={() => setApproval('approved')}>
                    Aprovar
                  </Button>
                </div>
              ) : (
                <div role="status" className="flex flex-col gap-2">
                  <span className={cx('flex items-center gap-1.5 text-sm font-medium', approval === 'approved' ? 'text-success' : 'text-fg-muted')}>
                    {approval === 'approved' ? <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-4" aria-hidden /> : null}
                    {approval === 'approved' ? 'Pagamento aprovado' : 'Pagamento recusado'}
                  </span>
                  <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={Undo03Icon} aria-hidden />} onClick={() => setApproval('pending')}>
                    Desfazer
                  </Button>
                </div>
              )}
            </div>
          </Cell>
        </div>

        <p className="text-xs text-fg-subtle">Valores, empresas e pessoas desta página são fictícios.</p>
      </div>
    </div>
  )
}
