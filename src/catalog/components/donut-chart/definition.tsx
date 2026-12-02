import type { DataStatus } from '../_shared/data-state'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { DonutChart, type DonutDatum } from './DonutChart'

type Dataset = 'payments' | 'traffic' | 'storage'

/** Sample datasets — clearly demo numbers, not anyone's real metrics. */
const datasets: Record<Dataset, { title: string; totalLabel: string; data: DonutDatum[]; format: (v: number) => string }> = {
  payments: {
    title: 'Dados de exemplo: vendas de novembro por forma de pagamento',
    totalLabel: 'Total vendido',
    data: [
      { label: 'Pix', value: 18420 },
      { label: 'Cartão de crédito', value: 12960 },
      { label: 'Cartão de débito', value: 5310 },
      { label: 'Boleto', value: 2140 },
      { label: 'Outros', value: 870 },
    ],
    format: (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }),
  },
  traffic: {
    title: 'Dados de exemplo: visitas ao site por origem',
    totalLabel: 'Visitas',
    data: [
      { label: 'Busca orgânica', value: 12480 },
      { label: 'Redes sociais', value: 7310 },
      { label: 'Acesso direto', value: 4920 },
      { label: 'E-mail', value: 2280 },
    ],
    format: (v) => v.toLocaleString('pt-BR'),
  },
  storage: {
    title: 'Dados de exemplo: espaço usado no celular',
    totalLabel: 'Em uso',
    data: [
      { label: 'Fotos', value: 48.2 },
      { label: 'Vídeos', value: 31.5 },
      { label: 'Aplicativos', value: 18.4 },
      { label: 'Documentos', value: 9.6 },
      { label: 'Outros', value: 4.3 },
    ],
    format: (v) => `${v.toLocaleString('pt-BR', { maximumFractionDigits: 1 })} GB`,
  },
}

interface DonutDemoProps {
  dataset: Dataset
  variant: 'donut' | 'pie'
  thickness: number
  size: number
  legend: 'right' | 'bottom' | 'none'
  showPercent: boolean
  gap: boolean
  tableToggle: boolean
  status: DataStatus
}

export const donutChartDefinition = defineComponent<DonutDemoProps>({
  id: 'donut-chart',
  name: 'Gráfico de rosca',
  term: 'Donut chart',
  description: 'Mostra como um total se divide entre poucas partes, em rosca ou em pizza. Exibe o total no centro, destaca cada fatia com o valor e a porcentagem e alterna entre gráfico e tabela.',
  category: 'charts',
  tags: ['gráfico', 'rosca', 'pizza', 'proporção', 'porcentagem', 'legenda', 'svg', 'tabela', 'donut', 'pie chart'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [
    { name: 'DonutChart.tsx', path: 'components/donut-chart/DonutChart.tsx' },
    { name: 'data-state.tsx', path: 'components/_shared/data-state.tsx' },
  ],
  reference: { label: 'W3C WAI: imagens complexas (gráficos)', url: 'https://www.w3.org/WAI/tutorials/images/complex/' },
  defaultProps: { dataset: 'payments', variant: 'donut', thickness: 34, size: 240, legend: 'right', showPercent: true, gap: true, tableToggle: true, status: 'ready' },
  controls: {
    dataset: {
      type: 'segmented',
      label: 'Dados de exemplo',
      options: [
        { value: 'payments', label: 'Vendas' },
        { value: 'traffic', label: 'Visitas' },
        { value: 'storage', label: 'Armazenamento' },
      ],
    },
    variant: {
      type: 'segmented',
      label: 'Formato',
      options: [
        { value: 'donut', label: 'Rosca' },
        { value: 'pie', label: 'Pizza' },
      ],
    },
    thickness: { type: 'number', label: 'Espessura do anel', min: 15, max: 60, step: 1, unit: '%', description: 'Parte do raio ocupada pelo anel (só na rosca)' },
    size: { type: 'number', label: 'Tamanho máximo', min: 160, max: 320, step: 20, unit: 'px', description: 'Em telas estreitas, o gráfico diminui sozinho' },
    legend: {
      type: 'segmented',
      label: 'Legenda',
      options: [
        { value: 'right', label: 'Ao lado' },
        { value: 'bottom', label: 'Embaixo' },
        { value: 'none', label: 'Sem legenda' },
      ],
    },
    showPercent: { type: 'boolean', label: 'Porcentagens na legenda' },
    gap: { type: 'boolean', label: 'Espaço entre as fatias' },
    tableToggle: { type: 'boolean', label: 'Alternar gráfico e tabela' },    status: { type: 'segmented', label: 'Estado dos dados', options: [{ value: 'ready', label: 'Com dados' }, { value: 'loading', label: 'Carregando' }, { value: 'empty', label: 'Vazio' }, { value: 'error', label: 'Erro' }], description: 'Mostra no lugar do gráfico um aviso do mesmo tamanho' },

  },
  variants: [
    { name: 'Rosca com total', props: { variant: 'donut', dataset: 'payments' } },
    { name: 'Pizza', props: { variant: 'pie', dataset: 'traffic', legend: 'bottom' } },
    { name: 'Anel fino', props: { thickness: 18, dataset: 'storage' } },
    { name: 'Legenda embaixo', props: { legend: 'bottom', size: 200 } },
    { name: 'Sem legenda', props: { legend: 'none', size: 220 } },
  ],
  layout: 'fill',
  Preview: ({ dataset, variant, thickness, size, legend, showPercent, gap, tableToggle, status }) => {
    const set = datasets[dataset]
    return (
      <div className="mx-auto w-full max-w-2xl">
        <DonutChart
          key={`${dataset}-${variant}`}
          title={set.title}
          data={set.data}
          totalLabel={set.totalLabel}
          formatValue={set.format}
          variant={variant}
          thickness={thickness / 100}
          size={size}
          legend={legend}
          showPercent={showPercent}
          gap={gap ? 2 : 0}
          tableToggle={tableToggle}
          status={status}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { DonutChart } from './DonutChart'\n\n` +
    `const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })\n\n` +
    jsx(
      'DonutChart',
      {
        title: 'Vendas por forma de pagamento',
        data: raw('vendas'),
        formatValue: raw('brl'),
        totalLabel: 'Total vendido',
        variant: p.variant,
        thickness: p.variant === 'donut' ? p.thickness / 100 : undefined,
        size: p.size,
        legend: p.legend,
        showPercent: p.showPercent,
        gap: p.gap ? undefined : 0,
        tableToggle: p.tableToggle,
      },
      { defaults: { variant: 'donut', thickness: 0.34, size: 240, legend: 'right', showPercent: true, tableToggle: false }, multiline: true },
    ),
  a11y: [
    'O título dá nome ao gráfico, e uma tabela escondida na tela leva todos os valores, as porcentagens e o total para os leitores de tela.',
    'Cada item da legenda recebe foco com Tab; as setas passam de um item para o outro. O foco destaca a fatia e mostra o valor no centro. Sem legenda, as próprias fatias recebem o foco.',
    'As porcentagens são arredondadas para somar exatamente 100%. A cor nunca é a única pista: a legenda e a tabela trazem o nome de cada parte.',
    'Com movimento reduzido, o gráfico aparece pronto, sem a animação de entrada.',
  ],
})
