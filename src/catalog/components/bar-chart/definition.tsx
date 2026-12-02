import { defineComponent, options, toneOptions } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { BarChart, type ChartTone } from './BarChart'
import { LineChart } from '../line-chart/LineChart'
import type { DataStatus } from '../_shared/data-state'

/** Sample dataset — clearly a demo series, not user metrics. */
const builds = [
  { label: 'Seg', value: 42 },
  { label: 'Ter', value: 58 },
  { label: 'Qua', value: 51 },
  { label: 'Qui', value: 77 },
  { label: 'Sex', value: 64 },
  { label: 'Sáb', value: 18 },
  { label: 'Dom', value: 12 },
]

interface BarDemoProps {
  orientation: 'vertical' | 'horizontal'
  tone: ChartTone
  showGrid: boolean
  showValues: boolean
  height: number
  goal: number
  tableToggle: boolean
  status: DataStatus
}

export const barChartDefinition = defineComponent<BarDemoProps>({
  id: 'bar-chart',
  name: 'Gráfico de barras',
  term: 'Bar chart',
  description: 'Compara quantidades entre categorias com barras verticais ou horizontais. Mostra o valor ao passar o mouse, pode ter uma linha de meta e alterna entre gráfico e tabela.',
  category: 'charts',
  tags: ['gráfico', 'barras', 'colunas', 'svg', 'histograma', 'análise', 'sem dependências', 'meta', 'tabela'],
  addedAt: '2026-11-14T10:58:00Z',
  files: [
    { name: 'BarChart.tsx', path: 'components/bar-chart/BarChart.tsx' },
    { name: 'data-state.tsx', path: 'components/_shared/data-state.tsx' },
  ],
  reference: { label: 'W3C WAI: imagens complexas (gráficos)', url: 'https://www.w3.org/WAI/tutorials/images/complex/' },
  defaultProps: { orientation: 'vertical', tone: 'chart-1', showGrid: true, showValues: false, height: 240, goal: 0, tableToggle: true, status: 'ready' },
  controls: {
    orientation: { type: 'segmented', label: 'Orientação', options: options('vertical', 'horizontal') },
    tone: { type: 'color', label: 'Cor da série', options: toneOptions('chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5') },
    showGrid: { type: 'boolean', label: 'Linhas de grade' },
    showValues: { type: 'boolean', label: 'Mostrar valores' },
    height: { type: 'number', label: 'Altura', min: 160, max: 400, step: 20, unit: 'px' },
    goal: { type: 'number', label: 'Meta', min: 0, max: 100, step: 5, description: '0 esconde a linha de meta' },
    tableToggle: { type: 'boolean', label: 'Alternar gráfico e tabela' },
    status: { type: 'segmented', label: 'Estado dos dados', options: [{ value: 'ready', label: 'Com dados' }, { value: 'loading', label: 'Carregando' }, { value: 'empty', label: 'Vazio' }, { value: 'error', label: 'Erro' }], description: 'Mostra no lugar do gráfico um aviso do mesmo tamanho' },
  },
  variants: [
    { name: 'Colunas', props: { orientation: 'vertical' } },
    { name: 'Barras horizontais', props: { orientation: 'horizontal', showValues: true, tone: 'chart-2' } },
    { name: 'Com meta', props: { goal: 50, showValues: true } },
  ],
  layout: 'fill',
  Preview: ({ orientation, tone, showGrid, showValues, height, goal, tableToggle, status }) => (
    <BarChart
      key={`${orientation}-${tone}`}
      title="Dados de exemplo: pedidos por dia da semana"
      data={builds}
      orientation={orientation}
      tone={tone}
      showGrid={showGrid}
      showValues={showValues}
      height={height}
      goal={goal > 0 ? goal : undefined}
      goalLabel="Meta diária"
      tableToggle={tableToggle}
      status={status}
    />
  ),
  usage: (p) =>
    `import { BarChart } from './BarChart'\n\n` +
    jsx('BarChart', { title: 'Pedidos por dia da semana', data: raw('data'), orientation: p.orientation, tone: p.tone, showGrid: p.showGrid, showValues: p.showValues, height: p.height, goal: p.goal > 0 ? p.goal : undefined, tableToggle: p.tableToggle }, {
      defaults: { orientation: 'vertical', tone: 'chart-1', showGrid: true, height: 240, tableToggle: false },
    }),
  a11y: [
    'O título dá nome ao gráfico (SVG); uma tabela escondida na tela leva todos os valores para os leitores de tela.',
    'A troca entre gráfico e tabela usa dois botões com aria-pressed; a tabela mostra os mesmos dados para todos, com quanto falta para a meta em cada barra.',
  ],
})

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

interface LineDemoProps {
  area: boolean
  smooth: boolean
  showPoints: boolean
  series: 'one' | 'two'
  compare: boolean
  tableToggle: boolean
  status: DataStatus
}

export const lineChartDefinition = defineComponent<LineDemoProps>({
  id: 'line-chart',
  name: 'Gráfico de linha',
  term: 'Line chart',
  description: 'Mostra a evolução de valores ao longo do tempo, com uma ou mais linhas e área preenchida opcional. Compara com o período anterior, mostra os valores ao passar o mouse e alterna entre gráfico e tabela.',
  category: 'charts',
  tags: ['gráfico', 'linha', 'svg', 'série temporal', 'tendência', 'área', 'comparação', 'tabela'],
  addedAt: '2026-11-14T11:00:00Z',
  files: [
    { name: 'LineChart.tsx', path: 'components/line-chart/LineChart.tsx' },
    { name: 'data-state.tsx', path: 'components/_shared/data-state.tsx' },
  ],
  reference: { label: 'Fritsch e Carlson: interpolação cúbica monótona por partes', url: 'https://doi.org/10.1137/0717021' },
  defaultProps: { area: true, smooth: true, showPoints: false, series: 'two', compare: false, tableToggle: true, status: 'ready' },
  controls: {
    series: { type: 'segmented', label: 'Séries', options: [{ value: 'one', label: 'Uma' }, { value: 'two', label: 'Duas' }] },
    area: { type: 'boolean', label: 'Preencher área' },
    smooth: { type: 'boolean', label: 'Curva suave', description: 'Suaviza sem passar dos valores reais' },
    showPoints: { type: 'boolean', label: 'Pontos' },
    compare: { type: 'boolean', label: 'Período anterior', description: 'Linha tracejada; a dica mostra a variação' },
    tableToggle: { type: 'boolean', label: 'Alternar gráfico e tabela' },
    status: { type: 'segmented', label: 'Estado dos dados', options: [{ value: 'ready', label: 'Com dados' }, { value: 'loading', label: 'Carregando' }, { value: 'empty', label: 'Vazio' }, { value: 'error', label: 'Erro' }], description: 'Mostra no lugar do gráfico um aviso do mesmo tamanho' },
  },
  variants: [
    { name: 'Área com duas séries', props: { series: 'two', area: true } },
    { name: 'Comparado ao período anterior', props: { series: 'one', compare: true } },
    { name: 'Linhas retas', props: { series: 'one', area: false, smooth: false, showPoints: true } },
  ],
  layout: 'fill',
  Preview: ({ area, smooth, showPoints, series, compare, tableToggle, status }) => (
    <LineChart
      key={`${series}-${smooth}`}
      title="Dados de exemplo: visitas por mês"
      labels={months}
      area={area}
      smooth={smooth}
      showPoints={showPoints}
      tableToggle={tableToggle}
      status={status}
      compare={compare ? { name: 'Site no ano passado', values: [280, 330, 360, 400, 450, 470, 520, 540, 560, 600, 650, 700] } : undefined}
      series={[
        { name: 'Site', tone: 'chart-1', values: [320, 410, 380, 520, 610, 580, 690, 720, 680, 810, 870, 940] },
        ...(series === 'two' ? [{ name: 'Aplicativo', tone: 'chart-2' as const, values: [260, 300, 340, 330, 410, 450, 430, 500, 520, 560, 590, 640] }] : []),
      ]}
    />
  ),
  usage: (p) =>
    `import { LineChart } from './LineChart'\n\n` +
    jsx('LineChart', { title: 'Visitas por mês', labels: raw('months'), series: raw('series'), compare: p.compare ? raw("{ name: 'Ano passado', values: lastYear }") : undefined, area: p.area, smooth: p.smooth, showPoints: p.showPoints, tableToggle: p.tableToggle }, { defaults: { area: true, smooth: true, showPoints: false, tableToggle: false } }),
  a11y: [
    'Mesmo padrão do Gráfico de barras: o título dá nome ao SVG e uma tabela escondida traz todas as séries.',
    'A comparação aparece como linha tracejada e na legenda, não só pela cor; na tabela, ela ganha uma coluna própria.',
  ],
})
