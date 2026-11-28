import { useMemo, useState } from 'react'
import { defineComponent, toneOptions } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { ActivityHeatmap, type HeatmapDay, type HeatmapTone } from './ActivityHeatmap'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

/** Example data: a seeded pseudo-random year (same on the server and in the browser), quieter on weekends. */
function sampleYear(end: string, seed: number, busy: number): HeatmapDay[] {
  const out: HeatmapDay[] = []
  const last = Date.parse(`${end}T00:00:00Z`)
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  for (let t = last - 364 * 86_400_000; t <= last; t += 86_400_000) {
    const weekend = [0, 6].includes(new Date(t).getUTCDay())
    const r = rand()
    const count = weekend ? (r > 0.86 ? Math.floor(r * 4) : 0) : r > 0.72 ? Math.floor(r * busy) : r > 0.38 ? Math.floor(r * 4) : 0
    out.push({ date: new Date(t).toISOString().slice(0, 10), count })
  }
  return out
}

const PERIODS = {
  last: { label: 'Últimos 12 meses', period: 'nos últimos 12 meses', days: sampleYear('2026-11-17', 42, 12) },
  '2025': { label: '2025', period: 'em 2025', days: sampleYear('2025-12-31', 7, 9) },
} as const
type PeriodKey = keyof typeof PERIODS

interface HeatmapDemoProps {
  tone: HeatmapTone
  weekStartsOn: 'sunday' | 'monday'
  selectable: boolean
  unit: 'contributions' | 'orders'
}

function HeatmapDemo({ tone, weekStartsOn, selectable, unit }: HeatmapDemoProps) {
  const [key, setKey] = useState<PeriodKey>('last')
  const [selected, setSelected] = useState<string | null>(null)
  const data = PERIODS[key]
  const words = unit === 'orders' ? { one: 'pedido', other: 'pedidos' } : { one: 'contribuição', other: 'contribuições' }
  const picked = useMemo(() => (selected ? data.days.find((d) => d.date === selected) : undefined), [selected, data])
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
      <div className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <ActivityHeatmap
          days={data.days}
          label={`${words.other.charAt(0).toUpperCase() + words.other.slice(1)} ${data.period} (dados de exemplo)`}
          period={data.period}
          unit={words}
          tone={tone}
          weekStartsOn={weekStartsOn === 'monday' ? 1 : 0}
          selectedDate={selectable ? selected : null}
          onSelectDate={selectable ? setSelected : undefined}
          actions={
            <div role="group" aria-label="Período" className="flex rounded-md border border-border p-0.5 text-xs">
              {(Object.keys(PERIODS) as PeriodKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={key === k}
                  onClick={() => setKey(k)}
                  className={cx('rounded px-2 py-0.5 outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring', key === k ? 'bg-muted text-fg' : 'text-fg-muted hover:text-fg')}
                >
                  {PERIODS[k].label}
                </button>
              ))}
            </div>
          }
        />
      </div>
      {selectable && (
        <p aria-live="polite" className="min-h-4 text-xs text-fg-muted">
          {selected
            ? `Dia escolhido: ${new Date(`${selected}T00:00:00Z`).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}, ${picked?.count ? `${picked.count} ${picked.count === 1 ? words.one : words.other}` : `nenhum${unit === 'orders' ? '' : 'a'} ${words.one}`}.`
            : 'Clique num dia (ou use as setas e Enter) para escolher.'}
        </p>
      )}
    </div>
  )
}

export const activityHeatmapDefinition = defineComponent<HeatmapDemoProps>({
  id: 'activity-heatmap',
  name: 'Mapa de calor',
  term: 'Activity heatmap',
  description:
    'Um ano de atividade num quadro, um quadrado por dia: quanto mais escuro, mais movimento, como no gráfico de contribuições do GitHub. Passando o mouse ou o foco, um rótulo desliza até o dia; as setas percorrem os dias; a legenda destaca um nível. Na primeira vez que aparece, os quadrados surgem em onda.',
  category: 'charts',
  tags: ['mapa de calor', 'calendário', 'atividade', 'contribuições', 'heatmap', 'github', 'frequência', 'hábitos', 'dias', 'activity'],
  addedAt: '2026-11-17T12:30:00Z',
  files: [{ name: 'ActivityHeatmap.tsx', path: 'components/activity-heatmap/ActivityHeatmap.tsx' }],
  reference: { label: '21st.dev: Activity Heatmap (@kuratlielia)', url: 'https://21st.dev/@kuratlielia/components/activity-heatmap' },
  defaultProps: { tone: 'chart-4', weekStartsOn: 'sunday', selectable: true, unit: 'contributions' },
  controls: {
    tone: { type: 'color', label: 'Cor', options: [...toneOptions('chart-4', 'chart-1', 'chart-2', 'chart-3'), { value: 'fg', label: 'Neutro' }] },
    weekStartsOn: {
      type: 'segmented',
      label: 'Semana começa no',
      options: [
        { value: 'sunday', label: 'Domingo' },
        { value: 'monday', label: 'Segunda' },
      ],
    },
    selectable: { type: 'boolean', label: 'Escolher um dia', description: 'Clique ou Enter marca o dia com um anel' },
    unit: {
      type: 'segmented',
      label: 'O que conta',
      options: [
        { value: 'contributions', label: 'Contribuições' },
        { value: 'orders', label: 'Pedidos' },
      ],
    },
  },
  variants: [
    { name: 'Verde (como o GitHub)', props: { tone: 'chart-4' } },
    { name: 'Neutro', props: { tone: 'fg' } },
    { name: 'Pedidos, semana na segunda', props: { unit: 'orders', weekStartsOn: 'monday', tone: 'chart-1' } },
  ],
  states: [
    { name: 'Só leitura', props: { selectable: false } },
    { name: 'Com dia escolhido', props: { selectable: true } },
  ],
  layout: 'fill',
  Preview: (p) => <HeatmapDemo key={`${p.unit}-${p.selectable}`} {...p} />,
  usage: (p) =>
    `import { ActivityHeatmap } from './ActivityHeatmap'\n\n// dias: [{ date: '2026-03-04', count: 3 }, …]\n` +
    jsx(
      'ActivityHeatmap',
      {
        days: raw('dias'),
        label: p.unit === 'orders' ? 'Pedidos nos últimos 12 meses' : 'Contribuições nos últimos 12 meses',
        period: 'nos últimos 12 meses',
        unit: p.unit === 'orders' ? { one: 'pedido', other: 'pedidos' } : undefined,
        tone: p.tone,
        weekStartsOn: p.weekStartsOn === 'monday' ? 1 : undefined,
        selectedDate: p.selectable ? raw('dia') : undefined,
        onSelectDate: p.selectable ? raw('setDia') : undefined,
      },
      { defaults: { tone: 'chart-4' }, multiline: true },
    ),
  a11y: [
    'O quadro é uma grade (role="grid"): Tab entra no dia ativo, as setas para cima e para baixo andam um dia, para os lados andam uma semana, Home e End vão ao primeiro e ao último dia. Enter ou Espaço escolhem o dia.',
    'Cada dia tem nome completo para leitores de tela ("3 contribuições, terça-feira, 4 de março de 2025"), e a legenda descreve os níveis em texto. A cor nunca é a única pista: o rótulo e o nome dizem o número.',
    'A legenda é um grupo de botões: setas trocam de nível, passar o mouse ou focar destaca os dias daquele nível, clicar fixa o destaque (aria-pressed). Quantos dias há no nível é anunciado.',
    'O total ("1.234 contribuições nos últimos 12 meses") é anunciado quando o período muda.',
    'Em telas estreitas o quadro rola para o lado e começa nas semanas mais recentes; os nomes dos dias ficam fixos.',
    'Com movimento reduzido, os quadrados aparecem sem onda e o rótulo vai direto ao dia, sem deslizar.',
  ],
})
