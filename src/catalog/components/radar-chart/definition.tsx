import type { DataStatus } from '../_shared/data-state'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { RadarChart, type RadarSeries } from './RadarChart'

type Dataset = 'skills' | 'phones'

/** Sample datasets — clearly demo numbers, not anyone's real evaluation. */
const datasets: Record<Dataset, { title: string; axes: string[]; series: RadarSeries[]; max: number; levels: number }> = {
  skills: {
    title: 'Dados de exemplo: avaliação de competências, de 0 a 10',
    axes: ['Comunicação', 'Liderança', 'Conhecimento técnico', 'Colaboração', 'Organização', 'Criatividade', 'Autonomia', 'Resolver problemas'],
    series: [
      { name: 'Ana Souza', tone: 'chart-1', values: [9, 7, 8.5, 9, 6, 8, 7.5, 8] },
      { name: 'Média da equipe', tone: 'chart-2', values: [7, 6, 7, 7.5, 7.5, 6, 6.5, 7] },
    ],
    max: 10,
    levels: 5,
  },
  phones: {
    title: 'Dados de exemplo: notas de dois celulares, de 0 a 100',
    axes: ['Bateria', 'Câmera', 'Tela', 'Desempenho', 'Preço', 'Armazenamento', 'Resistência', 'Design'],
    series: [
      { name: 'Modelo Aurora', tone: 'chart-3', values: [92, 78, 85, 74, 88, 70, 80, 76] },
      { name: 'Modelo Brisa', tone: 'chart-4', values: [70, 94, 90, 91, 58, 86, 72, 89] },
    ],
    max: 100,
    levels: 4,
  },
}

interface RadarDemoProps {
  dataset: Dataset
  series: 'one' | 'two'
  axes: number
  grid: 'polygon' | 'circle'
  levels: number
  showPoints: boolean
  showScale: boolean
  tableToggle: boolean
  status: DataStatus
}

export const radarChartDefinition = defineComponent<RadarDemoProps>({
  id: 'radar-chart',
  name: 'Gráfico de radar',
  term: 'Radar chart',
  description: 'Compara uma ou duas séries em vários critérios ao mesmo tempo, como uma avaliação de competências. Mostra os valores de cada eixo ao passar o mouse ou com o teclado, e alterna entre gráfico e tabela.',
  category: 'charts',
  tags: ['gráfico', 'radar', 'teia', 'comparação', 'competências', 'avaliação', 'svg', 'tabela', 'spider chart'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [
    { name: 'RadarChart.tsx', path: 'components/radar-chart/RadarChart.tsx' },
    { name: 'data-state.tsx', path: 'components/_shared/data-state.tsx' },
  ],
  reference: { label: 'W3C WAI: imagens complexas (gráficos)', url: 'https://www.w3.org/WAI/tutorials/images/complex/' },
  defaultProps: { dataset: 'skills', series: 'two', axes: 6, grid: 'polygon', levels: 5, showPoints: true, showScale: true, tableToggle: true, status: 'ready' },
  controls: {
    dataset: {
      type: 'segmented',
      label: 'Dados de exemplo',
      options: [
        { value: 'skills', label: 'Competências' },
        { value: 'phones', label: 'Celulares' },
      ],
    },
    series: { type: 'segmented', label: 'Séries', options: [{ value: 'one', label: 'Uma' }, { value: 'two', label: 'Duas' }] },
    axes: { type: 'number', label: 'Eixos', min: 5, max: 8, step: 1 },
    grid: {
      type: 'segmented',
      label: 'Grade',
      options: [
        { value: 'polygon', label: 'Polígono' },
        { value: 'circle', label: 'Círculos' },
      ],
    },
    levels: { type: 'number', label: 'Anéis da grade', min: 3, max: 6, step: 1 },
    showPoints: { type: 'boolean', label: 'Pontos nos vértices' },
    showScale: { type: 'boolean', label: 'Valores da escala' },
    tableToggle: { type: 'boolean', label: 'Alternar gráfico e tabela' },    status: { type: 'segmented', label: 'Estado dos dados', options: [{ value: 'ready', label: 'Com dados' }, { value: 'loading', label: 'Carregando' }, { value: 'empty', label: 'Vazio' }, { value: 'error', label: 'Erro' }], description: 'Mostra no lugar do gráfico um aviso do mesmo tamanho' },

  },
  variants: [
    { name: 'Duas séries', props: { series: 'two' } },
    { name: 'Uma série', props: { series: 'one', axes: 5 } },
    { name: 'Grade circular', props: { grid: 'circle', showScale: false } },
    { name: 'Oito eixos', props: { dataset: 'phones', axes: 8, levels: 4 } },
  ],
  layout: 'fill',
  Preview: ({ dataset, series, axes, grid, levels, showPoints, showScale, tableToggle, status }) => {
    const set = datasets[dataset]
    const count = Math.min(8, Math.max(5, axes))
    return (
      <div className="mx-auto w-full max-w-xl">
        <RadarChart
          key={`${dataset}-${count}-${series}`}
          title={set.title}
          axes={set.axes.slice(0, count)}
          series={set.series.slice(0, series === 'one' ? 1 : 2).map((s) => ({ ...s, values: s.values.slice(0, count) }))}
          max={set.max}
          levels={levels}
          grid={grid}
          showPoints={showPoints}
          showScale={showScale}
          tableToggle={tableToggle}
          status={status}
        />
      </div>
    )
  },
  usage: (p) =>
    `import { RadarChart } from './RadarChart'\n\n` +
    `const eixos = ['Comunicação', 'Liderança', 'Conhecimento técnico', 'Colaboração', 'Organização', 'Criatividade']\n` +
    `const series = [\n  { name: 'Ana Souza', values: [9, 7, 8.5, 9, 6, 8] },\n` +
    (p.series === 'two' ? `  { name: 'Média da equipe', values: [7, 6, 7, 7.5, 7.5, 6] },\n` : '') +
    `]\n\n` +
    jsx(
      'RadarChart',
      { title: 'Avaliação de competências', axes: raw('eixos'), series: raw('series'), max: 10, levels: p.levels, grid: p.grid, showPoints: p.showPoints, showScale: p.showScale, tableToggle: p.tableToggle },
      { defaults: { levels: 4, grid: 'polygon', showPoints: true, showScale: true, tableToggle: false }, multiline: true },
    ),
  a11y: [
    'O título dá nome ao gráfico, e uma tabela escondida na tela traz o valor de cada eixo em cada série para os leitores de tela.',
    'Os nomes dos eixos são botões: com Tab (e depois as setas) você passa de eixo em eixo, e cada um anuncia os valores de todas as séries visíveis.',
    'A legenda mostra e esconde cada série (aria-pressed). Uma série sempre fica visível, para o gráfico não ficar vazio.',
    'Com movimento reduzido, os polígonos aparecem prontos, sem crescer a partir do centro.',
  ],
})
