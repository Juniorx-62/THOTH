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
}

export const barChartDefinition = defineComponent<BarDemoProps>({
  id: 'bar-chart',
  name: 'Bar Chart',
  description: 'Responsive SVG bar chart with nice-number axis, hover readout, staggered entrance and an accessible data table.',
  category: 'charts',
  tags: ['data viz', 'svg', 'histogram', 'analytics', 'no dependency'],
  addedAt: '2026-11-14T10:58:00Z',
  files: [{ name: 'BarChart.tsx', source }],
  reference: { label: 'W3C WAI — Complex images (charts)', url: 'https://www.w3.org/WAI/tutorials/images/complex/' },
  defaultProps: { orientation: 'vertical', tone: 'chart-1', showGrid: true, showValues: false, height: 240 },
  controls: {
    orientation: { type: 'segmented', label: 'Orientation', options: options('vertical', 'horizontal') },
    tone: { type: 'color', label: 'Series colour', options: toneOptions('chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5') },
    showGrid: { type: 'boolean', label: 'Grid lines' },
    showValues: { type: 'boolean', label: 'Value labels' },
    height: { type: 'number', label: 'Height', min: 160, max: 400, step: 20, unit: 'px' },
  },
  variants: [
    { name: 'Columns', props: { orientation: 'vertical' } },
    { name: 'Horizontal bars', props: { orientation: 'horizontal', showValues: true, tone: 'chart-2' } },
  ],
  layout: 'fill',
  Preview: ({ orientation, tone, showGrid, showValues, height }) => (
    <BarChart
      key={`${orientation}-${tone}`}
      title="Sample data — builds per weekday"
      data={builds}
      orientation={orientation}
      tone={tone}
      showGrid={showGrid}
      showValues={showValues}
      height={height}
    />
  ),
  usage: (p) =>
    `import { BarChart } from './BarChart'\n\n` +
    jsx('BarChart', { title: 'Builds per weekday', data: raw('data'), orientation: p.orientation, tone: p.tone, showGrid: p.showGrid, showValues: p.showValues, height: p.height }, {
      defaults: { orientation: 'vertical', tone: 'chart-1', showGrid: true, height: 240 },
    }),
  a11y: ['The SVG is labelled by the title; a visually hidden table carries every value for screen readers.'],
})

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

interface LineDemoProps {
  area: boolean
  smooth: boolean
  showPoints: boolean
  series: 'one' | 'two'
}

export const lineChartDefinition = defineComponent<LineDemoProps>({
  id: 'line-chart',
  name: 'Line & Area Chart',
  description: 'Multi-series SVG line chart with monotone smoothing (no overshoot), gradient area, crosshair tooltip and legend.',
  category: 'charts',
  tags: ['data viz', 'svg', 'time series', 'trend', 'area'],
  addedAt: '2026-11-14T11:00:00Z',
  files: [{ name: 'LineChart.tsx', source: lineSource }],
  reference: { label: 'Fritsch & Carlson — Monotone piecewise cubic interpolation', url: 'https://doi.org/10.1137/0717021' },
  defaultProps: { area: true, smooth: true, showPoints: false, series: 'two' },
  controls: {
    series: { type: 'segmented', label: 'Series', options: options('one', 'two') },
    area: { type: 'boolean', label: 'Area fill' },
    smooth: { type: 'boolean', label: 'Monotone smoothing' },
    showPoints: { type: 'boolean', label: 'Points' },
  },
  variants: [
    { name: 'Area, two series', props: { series: 'two', area: true } },
    { name: 'Straight line', props: { series: 'one', area: false, smooth: false, showPoints: true } },
  ],
  layout: 'fill',
  Preview: ({ area, smooth, showPoints, series }) => (
    <LineChart
      key={`${series}-${smooth}`}
      title="Sample data — monthly sessions"
      labels={months}
      area={area}
      smooth={smooth}
      showPoints={showPoints}
      series={[
        { name: 'This year', tone: 'chart-1', values: [320, 410, 380, 520, 610, 580, 690, 720, 680, 810, 870, 940] },
        ...(series === 'two' ? [{ name: 'Last year', tone: 'chart-2' as const, values: [260, 300, 340, 330, 410, 450, 430, 500, 520, 560, 590, 640] }] : []),
      ]}
    />
  ),
  usage: (p) =>
    `import { LineChart } from './LineChart'\n\n` +
    jsx('LineChart', { title: 'Monthly sessions', labels: raw('months'), series: raw('series'), area: p.area, smooth: p.smooth, showPoints: p.showPoints }, { defaults: { area: true, smooth: true, showPoints: false } }),
  a11y: ['Same pattern as Bar Chart: titled SVG plus a hidden data table with every series.'],
})
