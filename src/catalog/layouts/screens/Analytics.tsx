import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Calendar04Icon } from '@hugeicons/core-free-icons'
import { BarChart } from '../../components/bar-chart/BarChart'
import { LineChart } from '../../components/line-chart/LineChart'
import { Tabs } from '../../components/tabs/Tabs'
import { FillHeight, Panel } from '../parts'

const ranges = {
  '7d': { labels: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'], a: [820, 932, 901, 1134, 1290, 610, 540], b: [700, 820, 790, 950, 1010, 580, 500] },
  '30d': { labels: ['S1', 'S2', 'S3', 'S4'], a: [5400, 6120, 5980, 7340], b: [4900, 5300, 5600, 6100] },
  '12m': { labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'], a: [18, 21, 24, 23, 27, 30, 29, 33, 35, 34, 38, 41], b: [15, 17, 19, 21, 22, 24, 25, 26, 28, 29, 31, 32] },
}

const sources = [
  { label: 'Direto', value: 4210 },
  { label: 'Busca', value: 3120 },
  { label: 'Indicação', value: 1840 },
  { label: 'Redes sociais', value: 920 },
  { label: 'E-mail', value: 610 },
]

function Kpi({ label, value, delta, spark }: { label: string; value: string; delta: string; spark: number[] }) {
  const max = Math.max(...spark)
  const pts = spark.map((v, i) => `${(i / (spark.length - 1)) * 100},${30 - (v / max) * 26}`).join(' ')
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4">
      <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">{label}</span>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col">
          <span className="text-xl font-semibold tracking-tight tabular-nums">{value}</span>
          <span className="text-xs text-success">{delta}</span>
        </div>
        <svg viewBox="0 0 100 32" className="h-8 w-24" aria-hidden preserveAspectRatio="none">
          <polyline points={pts} fill="none" stroke="var(--color-chart-1)" strokeWidth={2} vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
    </div>
  )
}

/** Analytics report: range switcher, KPI cards with sparklines, comparison chart, breakdown. */
export default function AnalyticsLayout() {
  const [range, setRange] = useState<keyof typeof ranges>('7d')
  const r = ranges[range]
  return (
    <div className="@container flex min-h-full flex-col bg-background p-4 text-fg @3xl:p-8">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Tráfego</h1>
            <p className="inline-flex items-center gap-1.5 text-sm text-fg-muted">
              <HugeiconsIcon icon={Calendar04Icon} aria-hidden className="size-3.5" /> Comparado com o período anterior · dados de exemplo
            </p>
          </div>
          <Tabs
            aria-label="Período"
            variant="segmented"
            size="sm"
            value={range}
            onValueChange={(v) => setRange(v as keyof typeof ranges)}
            items={[
              { id: '7d', label: '7 dias' },
              { id: '30d', label: '30 dias' },
              { id: '12m', label: '12 meses' },
            ]}
          />
        </header>
        <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
          <Kpi label="Visitantes" value="10.700" delta="+14,2%" spark={r.a} />
          <Kpi label="Conversão" value="3,84%" delta="+0,4 p.p." spark={[3, 4, 3.6, 4.1, 4.4, 4.2, 4.8]} />
          <Kpi label="Sessão média" value="4 min 12 s" delta="+22 s" spark={[3.1, 3.4, 3.2, 3.9, 4.0, 4.3, 4.2]} />
        </div>
        {/* Both charts take the height the screen has left (full screen). */}
        <div className="grid flex-1 grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel title="Visitantes" fill>
            <FillHeight min={220}>
              {(h) => (
                <LineChart
                  key={range}
                  title="Visitantes, período atual e anterior (exemplo)"
                  labels={r.labels}
                  series={[
                    { name: 'Atual', values: r.a, tone: 'chart-1' },
                    { name: 'Anterior', values: r.b, tone: 'chart-5' },
                  ]}
                  height={h}
                />
              )}
            </FillHeight>
          </Panel>
          <Panel title="Principais origens" fill>
            <FillHeight min={220}>
              {(h) => <BarChart title="Visitantes por origem (exemplo)" data={sources} orientation="horizontal" height={h} showValues showGrid={false} tone="chart-2" />}
            </FillHeight>
          </Panel>
        </div>
      </div>
    </div>
  )
}
