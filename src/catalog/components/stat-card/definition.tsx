import { HugeiconsIcon } from '@hugeicons/react'
import { Alert02Icon, DollarCircleIcon, UserMultipleIcon } from '@hugeicons/core-free-icons'
import { defineComponent, toneOptions } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { StatCard, type StatTone } from './StatCard'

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
  name: 'Cartão de indicador',
  term: 'Stat card',
  description: 'Mostra um número importante (KPI), quanto ele mudou em relação a um período anterior e uma pequena linha de tendência. A cor diz se a mudança é boa ou ruim, não só se o número subiu ou caiu.',
  category: 'cards',
  tags: ['indicador', 'métrica', 'painel', 'variação', 'tendência', 'kpi', 'sparkline'],
  addedAt: '2026-11-15T09:25:00Z',
  files: [{ name: 'StatCard.tsx', path: 'components/stat-card/StatCard.tsx' }],
  reference: { label: 'Nielsen Norman Group: painéis de indicadores', url: 'https://www.nngroup.com/articles/dashboards-preattentive/' },
  defaultProps: {
    label: 'Receita',
    value: 'R$ 48.320',
    delta: 12.4,
    goodWhen: 'up',
    comparison: 'vs. 30 dias anteriores',
    tone: 'primary',
    icon: true,
    sparkline: true,
    loading: false,
    grid: false,
  },
  controls: {
    label: { type: 'text', label: 'Rótulo' },
    value: { type: 'text', label: 'Valor' },
    delta: { type: 'number', label: 'Variação', min: -50, max: 50, step: 0.1, unit: '%' },
    goodWhen: {
      type: 'segmented',
      label: 'É bom quando',
      options: [
        { value: 'up', label: 'Sobe' },
        { value: 'down', label: 'Cai' },
      ],
      description: 'Cancelamentos e erros são bons quando caem',
    },
    comparison: { type: 'text', label: 'Comparado com' },
    tone: { type: 'color', label: 'Cor', options: toneOptions('primary', 'success', 'warning', 'error', 'info', 'neutral') },
    icon: { type: 'boolean', label: 'Ícone' },
    sparkline: { type: 'boolean', label: 'Linha de tendência' },
    loading: { type: 'boolean', label: 'Carregando' },
    grid: { type: 'boolean', label: 'Linha de painel', description: 'Quatro cartões numa grade que se adapta à largura' },
  },
  variants: [
    { name: 'Receita em alta', props: {} },
    { name: 'Cancelamentos em queda (bom)', props: { label: 'Cancelamentos', value: '2,1%', delta: -0.8, goodWhen: 'down', tone: 'success' } },
    { name: 'Erros em alta (ruim)', props: { label: 'Pagamentos recusados', value: '37', delta: 18, goodWhen: 'down', tone: 'error' } },
    { name: 'Linha de painel', props: { grid: true } },
    { name: 'Esqueleto ao carregar', props: { loading: true } },
  ],
  states: [
    { name: 'Padrão', props: {} },
    { name: 'Sem variação', props: { delta: 0 } },
    { name: 'Carregando', props: { loading: true } },
  ],
  layout: 'center',
  Preview: ({ label, value, delta, goodWhen, comparison, tone, icon, sparkline, loading, grid }) => {
    if (grid) {
      const cards = [
        { label: 'Receita', value: 'R$ 48.320', delta: 12.4, tone: 'primary' as const, icon: <HugeiconsIcon icon={DollarCircleIcon} aria-hidden /> },
        { label: 'Usuários ativos', value: '1.284', delta: 3.1, tone: 'info' as const, icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
        { label: 'Cancelamentos', value: '2,1%', delta: -0.8, goodWhen: 'down' as const, tone: 'success' as const },
        { label: 'Pagamentos recusados', value: '37', delta: 18, goodWhen: 'down' as const, tone: 'error' as const, icon: <HugeiconsIcon icon={Alert02Icon} aria-hidden /> },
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
                delta={{ value: c.delta, goodWhen: c.goodWhen, label: 'vs. mês anterior' }}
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
        icon={icon ? <HugeiconsIcon icon={DollarCircleIcon} aria-hidden /> : undefined}
        delta={{ value: delta, goodWhen, label: comparison || undefined }}
        series={sparkline ? trend(delta) : undefined}
        loading={loading}
      />
    )
  },
  usage: (p) =>
    (p.icon ? `import { HugeiconsIcon } from '@hugeicons/react'\nimport { DollarCircleIcon } from '@hugeicons/core-free-icons'\n` : '') +
    `import { StatCard } from './StatCard'\n\n` +
    jsx(
      'StatCard',
      {
        label: p.label,
        value: p.value,
        delta: { __raw: `{ value: ${p.delta}${p.goodWhen === 'down' ? ", goodWhen: 'down'" : ''}${p.comparison ? `, label: '${p.comparison}'` : ''} }` },
        series: p.sparkline ? { __raw: 'last30Days' } : undefined,
        tone: p.tone,
        icon: p.icon ? { __raw: '<HugeiconsIcon icon={DollarCircleIcon} aria-hidden />' } : undefined,
        loading: p.loading,
      },
      { defaults: { tone: 'primary' }, multiline: true },
    ),
  a11y: [
    'A variação é dita por extenso para leitores de tela (“Alta de 12,4%”); setas e cores são só visuais.',
    'A cor segue o significado: cancelamentos em queda ficam verdes; erros em alta, vermelhos.',
    'A linha de tendência é decorativa por padrão; passe `label` ao Sparkline para descrever a tendência.',
    'Enquanto carrega, o cartão fica aria-busy e mantém o tamanho.',
  ],
})
