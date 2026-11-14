import { CircleDollarSign, TriangleAlert, Users } from 'lucide-react'
import { defineComponent, options, toneOptions } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { StatCard, type StatTone } from './StatCard'
import source from './StatCard.tsx?raw'

interface StatDemoProps {
  label: string
  value: string
  delta: number
  goodWhen: 'up' | 'down'
  comparison: string
  tone: StatTone
  icon: boolean
  sparkline: boolean
  loading: boolean
  grid: boolean
}

const series = {
  rising: [12, 14, 13, 17, 16, 19, 21, 20, 24, 27],
  falling: [30, 28, 29, 25, 26, 22, 21, 19, 18, 16],
  flat: [20, 21, 19, 20, 21, 20, 19, 20, 21, 20],
}

const trend = (delta: number) => (Math.abs(delta) < 0.05 ? series.flat : delta > 0 ? series.rising : series.falling)

export const statCardDefinition = defineComponent<StatDemoProps>({
  id: 'stat-card',
  name: 'Stat Card',
  description: 'KPI card with the change against a comparison period — coloured by whether it is good news, not by direction — and a sparkline.',
  category: 'cards',
  tags: ['kpi', 'metric', 'dashboard', 'delta', 'sparkline', 'trend'],
  addedAt: '2026-11-15T09:25:00Z',
  files: [{ name: 'StatCard.tsx', source }],
  reference: { label: 'Nielsen Norman Group — Dashboards', url: 'https://www.nngroup.com/articles/dashboards-preattentive/' },
  defaultProps: {
    label: 'Revenue',
    value: '$48,320',
    delta: 12.4,
    goodWhen: 'up',
    comparison: 'vs previous 30 days',
    tone: 'primary',
    icon: true,
    sparkline: true,
    loading: false,
    grid: false,
  },
  controls: {
    label: { type: 'text', label: 'Label' },
    value: { type: 'text', label: 'Value' },
    delta: { type: 'number', label: 'Change', min: -50, max: 50, step: 0.1, unit: '%' },
    goodWhen: { type: 'segmented', label: 'Good when', options: options('up', 'down'), description: 'Churn and errors are good when they fall' },
    comparison: { type: 'text', label: 'Compared with' },
    tone: { type: 'color', label: 'Tone', options: toneOptions('primary', 'success', 'warning', 'error', 'info', 'neutral') },
    icon: { type: 'boolean', label: 'Icon' },
    sparkline: { type: 'boolean', label: 'Sparkline' },
    loading: { type: 'boolean', label: 'Loading' },
    grid: { type: 'boolean', label: 'Dashboard row', description: 'Four cards in a responsive grid' },
  },
  variants: [
    { name: 'Revenue up', props: {} },
    { name: 'Churn down (good)', props: { label: 'Churn', value: '2.1%', delta: -0.8, goodWhen: 'down', tone: 'success' } },
    { name: 'Errors up (bad)', props: { label: 'Failed payments', value: '37', delta: 18, goodWhen: 'down', tone: 'error' } },
    { name: 'Dashboard row', props: { grid: true } },
    { name: 'Loading', props: { loading: true } },
  ],
  states: [
    { name: 'Default', props: {} },
    { name: 'No change', props: { delta: 0 } },
    { name: 'Loading', props: { loading: true } },
  ],
  layout: 'center',
  Preview: ({ label, value, delta, goodWhen, comparison, tone, icon, sparkline, loading, grid }) => {
    if (grid) {
      const cards = [
        { label: 'Revenue', value: '$48,320', delta: 12.4, tone: 'primary' as const, icon: <CircleDollarSign /> },
        { label: 'Active users', value: '1,284', delta: 3.1, tone: 'info' as const, icon: <Users /> },
        { label: 'Churn', value: '2.1%', delta: -0.8, goodWhen: 'down' as const, tone: 'success' as const },
        { label: 'Failed payments', value: '37', delta: 18, goodWhen: 'down' as const, tone: 'error' as const, icon: <TriangleAlert /> },
      ]
      return (
        <div className="@container w-full max-w-4xl">
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @3xl:grid-cols-4">
            {cards.map((c) => (
              <StatCard
                key={c.label}
                label={c.label}
                value={c.value}
                tone={c.tone}
                icon={c.icon}
                delta={{ value: c.delta, goodWhen: c.goodWhen, label: 'vs last month' }}
                series={trend(c.goodWhen === 'down' ? -c.delta : c.delta)}
                loading={loading}
              />
            ))}
          </div>
        </div>
      )
    }
    return (
      <StatCard
        className="w-[min(320px,100%)]"
        label={label}
        value={value}
        tone={tone}
        icon={icon ? <CircleDollarSign /> : undefined}
        delta={{ value: delta, goodWhen, label: comparison || undefined }}
        series={sparkline ? trend(delta) : undefined}
        loading={loading}
      />
    )
  },
  usage: (p) =>
    `import { StatCard } from './StatCard'\n\n` +
    jsx(
      'StatCard',
      {
        label: p.label,
        value: p.value,
        delta: { __raw: `{ value: ${p.delta}${p.goodWhen === 'down' ? ", goodWhen: 'down'" : ''}${p.comparison ? `, label: '${p.comparison}'` : ''} }` },
        series: p.sparkline ? { __raw: 'last30Days' } : undefined,
        tone: p.tone,
        icon: p.icon ? { __raw: '<CircleDollarSign />' } : undefined,
        loading: p.loading,
      },
      { defaults: { tone: 'primary' }, multiline: true },
    ),
  a11y: [
    'The change is spelled out for screen readers (“Up 12.4%”) — arrows and colour are visual only.',
    'Colour follows meaning: a falling churn rate is green, rising errors are red.',
    'The sparkline is decorative by default; pass `label` to Sparkline to describe the trend.',
    'While loading the card is aria-busy and keeps its size.',
  ],
})
