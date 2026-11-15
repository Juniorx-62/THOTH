import { defineComponent, options, toneOptions } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { BarChart, type ChartTone } from './BarChart'
import { LineChart } from '../line-chart/LineChart'
import source from './BarChart.tsx?raw'
import lineSource from '../line-chart/LineChart.tsx?raw'

/** Sample dataset — clearly a demo series, not user metrics. */
const builds = [
  { label: 'Mon', value: 42 },
  { label: 'Tue', value: 58 },
  { label: 'Wed', value: 51 },
  { label: 'Thu', value: 77 },
  { label: 'Fri', value: 64 },
  { label: 'Sat', value: 18 },
  { label: 'Sun', value: 12 },
]

interface BarDemoProps {
  orientation: 'vertical' | 'horizontal'
  tone: ChartTone
  showGrid: boolean
  showValues: boolean
  height: number
  goal: number
  tableToggle: boolean
}

export const barChartDefinition = defineComponent<BarDemoProps>({
  id: 'bar-chart',
  name: 'Bar Chart',
  description: 'Responsive SVG bar chart with nice-number axis, hover readout, goal line, staggered entrance and a Chart / Table switch.',
  category: 'charts',
  tags: ['data viz', 'svg', 'histogram', 'analytics', 'no dependency', 'goal', 'table'],
  addedAt: '2026-11-14T10:58:00Z',
  files: [{ name: 'BarChart.tsx', source }],
  reference: { label: 'W3C WAI — Complex images (charts)', url: 'https://www.w3.org/WAI/tutorials/images/complex/' },
  defaultProps: { orientation: 'vertical', tone: 'chart-1', showGrid: true, showValues: false, height: 240, goal: 0, tableToggle: true },
  controls: {
    orientation: { type: 'segmented', label: 'Orientation', options: options('vertical', 'horizontal') },
    tone: { type: 'color', label: 'Series colour', options: toneOptions('chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5') },
    showGrid: { type: 'boolean', label: 'Grid lines' },
    showValues: { type: 'boolean', label: 'Value labels' },
    height: { type: 'number', label: 'Height', min: 160, max: 400, step: 20, unit: 'px' },
    goal: { type: 'number', label: 'Goal', min: 0, max: 100, step: 5, description: '0 hides the goal line' },
    tableToggle: { type: 'boolean', label: 'Chart / Table switch' },
  },
  variants: [
    { name: 'Columns', props: { orientation: 'vertical' } },
    { name: 'Horizontal bars', props: { orientation: 'horizontal', showValues: true, tone: 'chart-2' } },
    { name: 'With goal', props: { goal: 50, showValues: true } },
  ],
  layout: 'fill',
  Preview: ({ orientation, tone, showGrid, showValues, height, goal, tableToggle }) => (
    <BarChart
      key={`${orientation}-${tone}`}
      title="Sample data — builds per weekday"
      data={builds}
      orientation={orientation}
      tone={tone}
      showGrid={showGrid}
      showValues={showValues}
      height={height}
      goal={goal > 0 ? goal : undefined}
      goalLabel="Daily goal"
      tableToggle={tableToggle}
    />
  ),
  usage: (p) =>
    `import { BarChart } from './BarChart'\n\n` +
    jsx('BarChart', { title: 'Builds per weekday', data: raw('data'), orientation: p.orientation, tone: p.tone, showGrid: p.showGrid, showValues: p.showValues, height: p.height, goal: p.goal > 0 ? p.goal : undefined, tableToggle: p.tableToggle }, {
      defaults: { orientation: 'vertical', tone: 'chart-1', showGrid: true, height: 240, tableToggle: false },
    }),
  a11y: [
    'The SVG is labelled by the title; a visually hidden table carries every value for screen readers.',
    'The Chart / Table switch is two aria-pressed buttons; the table view shows the same data to everyone, with the distance to the goal per bar.',
  ],
})

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface LineDemoProps {
  area: boolean
  smooth: boolean
  showPoints: boolean
  series: 'one' | 'two'
  compare: boolean
  tableToggle: boolean
}

export const lineChartDefinition = defineComponent<LineDemoProps>({
  id: 'line-chart',
  name: 'Line & Area Chart',
  description: 'Multi-series SVG line chart with monotone smoothing (no overshoot), gradient area, previous-period comparison, crosshair tooltip and a Chart / Table switch.',
  category: 'charts',
  tags: ['data viz', 'svg', 'time series', 'trend', 'area', 'comparison', 'table'],
  addedAt: '2026-11-14T11:00:00Z',
  files: [{ name: 'LineChart.tsx', source: lineSource }],
  reference: { label: 'Fritsch & Carlson — Monotone piecewise cubic interpolation', url: 'https://doi.org/10.1137/0717021' },
  defaultProps: { area: true, smooth: true, showPoints: false, series: 'two', compare: false, tableToggle: true },
  controls: {
    series: { type: 'segmented', label: 'Series', options: options('one', 'two') },
    area: { type: 'boolean', label: 'Area fill' },
    smooth: { type: 'boolean', label: 'Monotone smoothing' },
    showPoints: { type: 'boolean', label: 'Points' },
    compare: { type: 'boolean', label: 'Previous period', description: 'Dashed line; the tooltip shows the change' },
    tableToggle: { type: 'boolean', label: 'Chart / Table switch' },
  },
  variants: [
    { name: 'Area, two series', props: { series: 'two', area: true } },
    { name: 'Vs previous period', props: { series: 'one', compare: true } },
    { name: 'Straight line', props: { series: 'one', area: false, smooth: false, showPoints: true } },
  ],
  layout: 'fill',
  Preview: ({ area, smooth, showPoints, series, compare, tableToggle }) => (
    <LineChart
      key={`${series}-${smooth}`}
      title="Sample data — monthly sessions"
      labels={months}
      area={area}
      smooth={smooth}
      showPoints={showPoints}
      tableToggle={tableToggle}
      compare={compare ? { name: 'Previous year', values: [280, 330, 360, 400, 450, 470, 520, 540, 560, 600, 650, 700] } : undefined}
      series={[
        { name: 'This year', tone: 'chart-1', values: [320, 410, 380, 520, 610, 580, 690, 720, 680, 810, 870, 940] },
        ...(series === 'two' ? [{ name: 'Last year', tone: 'chart-2' as const, values: [260, 300, 340, 330, 410, 450, 430, 500, 520, 560, 590, 640] }] : []),
      ]}
    />
  ),
  usage: (p) =>
    `import { LineChart } from './LineChart'\n\n` +
    jsx('LineChart', { title: 'Monthly sessions', labels: raw('months'), series: raw('series'), compare: p.compare ? raw("{ name: 'Previous year', values: lastYear }") : undefined, area: p.area, smooth: p.smooth, showPoints: p.showPoints, tableToggle: p.tableToggle }, { defaults: { area: true, smooth: true, showPoints: false, tableToggle: false } }),
  a11y: [
    'Same pattern as Bar Chart: titled SVG plus a hidden data table with every series.',
    'The comparison is a dashed line and a legend entry, not colour alone; the table view adds it as its own column.',
  ],
})
